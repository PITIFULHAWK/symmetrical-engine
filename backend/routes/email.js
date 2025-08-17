const express = require("express");
const nodemailer = require("nodemailer");
const router = express.Router();

// Email validation regex
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Create email transporter
const createTransporter = () => {
  const config = {
    host: process.env.EMAIL_HOST || "smtp.gmail.com",
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: process.env.EMAIL_SECURE === "true" || false,
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  };

  return nodemailer.createTransport(config);
};

// Validate email configuration
const validateEmailConfig = () => {
  if (!process.env.EMAIL_USER || !process.env.EMAIL_PASS) {
    throw new Error(
      "Email configuration is missing. Please set EMAIL_USER and EMAIL_PASS environment variables."
    );
  }
};

// POST /api/send-email - Send summary via email
router.post("/", async (req, res) => {
  try {
    const { recipients, subject, summary, senderName, additionalMessage } =
      req.body;

    // Validation
    if (!recipients || !Array.isArray(recipients) || recipients.length === 0) {
      return res.status(400).json({
        error: "Invalid recipients",
        message: "At least one recipient email is required",
      });
    }

    if (!subject || !subject.trim()) {
      return res.status(400).json({
        error: "Missing subject",
        message: "Email subject is required",
      });
    }

    if (!summary || !summary.trim()) {
      return res.status(400).json({
        error: "Missing summary",
        message: "Summary content is required",
      });
    }

    // Validate email addresses
    const invalidEmails = recipients.filter(
      (email) => !EMAIL_REGEX.test(email)
    );
    if (invalidEmails.length > 0) {
      return res.status(400).json({
        error: "Invalid email addresses",
        message: `Invalid email addresses: ${invalidEmails.join(", ")}`,
      });
    }

    // Check email configuration
    validateEmailConfig();

    // Create transporter
    const transporter = createTransporter();

    // Verify transporter configuration
    await transporter.verify();

    // Prepare email content
    const emailHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Meeting Summary</title>
        <style>
          body { font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 800px; margin: 0 auto; padding: 20px; }
          .header { background-color: #f8f9fa; padding: 20px; border-radius: 8px; margin-bottom: 20px; }
          .summary { background-color: #ffffff; padding: 20px; border: 1px solid #e9ecef; border-radius: 8px; }
          .footer { margin-top: 20px; padding: 15px; background-color: #f8f9fa; border-radius: 8px; font-size: 0.9em; color: #6c757d; }
          h1 { color: #2c3e50; margin-bottom: 10px; }
          h2 { color: #34495e; border-bottom: 2px solid #3498db; padding-bottom: 5px; }
          .meta-info { font-size: 0.9em; color: #7f8c8d; margin-bottom: 15px; }
        </style>
      </head>
      <body>
        <div class="header">
          <h1>📝 Meeting Summary</h1>
          <div class="meta-info">
            Generated on: ${new Date().toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
              hour: "2-digit",
              minute: "2-digit",
            })}
            ${senderName ? `<br>Shared by: ${senderName}` : ""}
          </div>
        </div>

        ${
          additionalMessage
            ? `
        <div style="margin-bottom: 20px; padding: 15px; background-color: #e8f4fd; border-left: 4px solid #3498db; border-radius: 4px;">
          <strong>Message:</strong> ${additionalMessage}
        </div>
        `
            : ""
        }

        <div class="summary">
          <h2>Summary</h2>
          <div style="white-space: pre-wrap;">${summary}</div>
        </div>

        <div class="footer">
          <p>This summary was generated using AI-powered meeting notes summarizer.</p>
          <p><em>Please review the content for accuracy before making any decisions based on this summary.</em></p>
        </div>
      </body>
      </html>
    `;

    // Prepare plain text version
    const emailText = `
MEETING SUMMARY
Generated on: ${new Date().toLocaleString()}
${senderName ? `Shared by: ${senderName}` : ""}

${additionalMessage ? `Message: ${additionalMessage}\n\n` : ""}

SUMMARY:
${summary}

---
This summary was generated using AI-powered meeting notes summarizer.
Please review the content for accuracy before making any decisions based on this summary.
    `;

    // Send email to each recipient
    const emailPromises = recipients.map(async (recipient) => {
      const mailOptions = {
        from: `"Meeting Notes Summarizer" <${process.env.EMAIL_USER}>`,
        to: recipient,
        subject: subject.trim(),
        text: emailText,
        html: emailHtml,
      };

      return transporter.sendMail(mailOptions);
    });

    // Wait for all emails to be sent
    const results = await Promise.allSettled(emailPromises);

    // Check results
    const successful = results.filter(
      (result) => result.status === "fulfilled"
    );
    const failed = results.filter((result) => result.status === "rejected");

    if (failed.length > 0) {
      console.error(
        "Some emails failed to send:",
        failed.map((f) => f.reason)
      );
    }

    res.json({
      success: true,
      message: `Email sent successfully to ${successful.length} recipient(s)`,
      data: {
        totalRecipients: recipients.length,
        successful: successful.length,
        failed: failed.length,
        sentAt: new Date().toISOString(),
        failedRecipients:
          failed.length > 0
            ? failed.map((f, index) => ({
                email: recipients[index],
                error: f.reason.message,
              }))
            : [],
      },
    });
  } catch (error) {
    console.error("Email sending error:", error);

    // Handle specific nodemailer errors
    if (error.code === "EAUTH") {
      return res.status(401).json({
        error: "Authentication failed",
        message:
          "Email authentication failed. Please check your email credentials.",
      });
    }

    if (error.code === "ECONNECTION") {
      return res.status(503).json({
        error: "Connection failed",
        message: "Failed to connect to email server. Please try again later.",
      });
    }

    res.status(500).json({
      error: "Email sending failed",
      message:
        process.env.NODE_ENV === "production"
          ? "Failed to send email"
          : error.message,
    });
  }
});

// POST /api/send-email/test - Test email configuration
router.post("/test", async (req, res) => {
  try {
    validateEmailConfig();

    const transporter = createTransporter();
    await transporter.verify();

    res.json({
      success: true,
      message: "Email configuration is valid",
      data: {
        host: process.env.EMAIL_HOST || "smtp.gmail.com",
        port: process.env.EMAIL_PORT || 587,
        user: process.env.EMAIL_USER,
        secure: process.env.EMAIL_SECURE === "true",
      },
    });
  } catch (error) {
    console.error("Email test error:", error);
    res.status(500).json({
      error: "Email configuration test failed",
      message: error.message,
    });
  }
});

module.exports = router;
