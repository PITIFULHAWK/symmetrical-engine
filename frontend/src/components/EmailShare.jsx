import React, { useState } from "react";
import {
  Mail,
  Send,
  Plus,
  X,
  User,
  MessageSquare,
  CheckCircle,
  AlertCircle,
  Loader,
} from "lucide-react";
import { validateEmails } from "../utils/helpers";
import { apiService } from "../services/api";

const EmailShare = ({ summary, onClose, isOpen }) => {
  const [formData, setFormData] = useState({
    recipients: [""],
    subject: "Meeting Summary",
    senderName: "",
    additionalMessage: "",
  });
  const [errors, setErrors] = useState({});
  const [sending, setSending] = useState(false);
  const [sendStatus, setSendStatus] = useState(null); // 'success', 'error'
  const [sendResult, setSendResult] = useState(null);

  if (!isOpen) return null;

  const addRecipient = () => {
    setFormData((prev) => ({
      ...prev,
      recipients: [...prev.recipients, ""],
    }));
  };

  const removeRecipient = (index) => {
    if (formData.recipients.length > 1) {
      setFormData((prev) => ({
        ...prev,
        recipients: prev.recipients.filter((_, i) => i !== index),
      }));
    }
  };

  const updateRecipient = (index, value) => {
    setFormData((prev) => ({
      ...prev,
      recipients: prev.recipients.map((email, i) =>
        i === index ? value : email
      ),
    }));
  };

  const validateForm = () => {
    const newErrors = {};

    // Validate recipients
    const nonEmptyRecipients = formData.recipients.filter((email) =>
      email.trim()
    );
    if (nonEmptyRecipients.length === 0) {
      newErrors.recipients = "At least one recipient is required";
    } else {
      const { invalidEmails } = validateEmails(nonEmptyRecipients);
      if (invalidEmails.length > 0) {
        newErrors.recipients = `Invalid email addresses: ${invalidEmails.join(
          ", "
        )}`;
      }
    }

    // Validate subject
    if (!formData.subject.trim()) {
      newErrors.subject = "Subject is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setSending(true);
    setSendStatus(null);
    setSendResult(null);

    try {
      const { validEmails } = validateEmails(
        formData.recipients.filter((email) => email.trim())
      );

      const result = await apiService.sendEmail({
        recipients: validEmails,
        subject: formData.subject.trim(),
        summary: summary,
        senderName: formData.senderName.trim() || undefined,
        additionalMessage: formData.additionalMessage.trim() || undefined,
      });

      setSendStatus("success");
      setSendResult(result.data);

      // Reset form after successful send
      setTimeout(() => {
        setFormData({
          recipients: [""],
          subject: "Meeting Summary",
          senderName: "",
          additionalMessage: "",
        });
        setSendStatus(null);
        setSendResult(null);
      }, 3000);
    } catch (error) {
      setSendStatus("error");
      setSendResult({ error: error.message });
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="border-b border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Mail className="h-6 w-6 text-blue-600" />
              <h2 className="text-xl font-semibold text-gray-900">
                Share Summary via Email
              </h2>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded-full transition-colors"
            >
              <X className="h-5 w-5 text-gray-500" />
            </button>
          </div>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Recipients */}
          <div className="space-y-3">
            <label className="block text-sm font-medium text-gray-700">
              Recipients *
            </label>
            {formData.recipients.map((email, index) => (
              <div key={index} className="flex items-center space-x-2">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => updateRecipient(index, e.target.value)}
                  placeholder="Enter email address"
                  className="flex-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-gray-900 bg-white placeholder-gray-500"
                  style={{ color: "#111827", backgroundColor: "#ffffff" }}
                />
                {formData.recipients.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeRecipient(index)}
                    className="p-2 text-gray-400 hover:text-red-500 transition-colors"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
            <button
              type="button"
              onClick={addRecipient}
              className="flex items-center space-x-1 text-blue-600 hover:text-blue-700 text-sm"
            >
              <Plus className="h-4 w-4" />
              <span>Add another recipient</span>
            </button>
            {errors.recipients && (
              <p className="text-red-600 text-sm">{errors.recipients}</p>
            )}
          </div>

          {/* Subject */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              Subject *
            </label>
            <input
              type="text"
              value={formData.subject}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, subject: e.target.value }))
              }
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-gray-900 bg-white placeholder-gray-500"
              style={{ color: "#111827", backgroundColor: "#ffffff" }}
            />
            {errors.subject && (
              <p className="text-red-600 text-sm">{errors.subject}</p>
            )}
          </div>

          {/* Sender Name */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              <User className="inline h-4 w-4 mr-1" />
              Your Name (optional)
            </label>
            <input
              type="text"
              value={formData.senderName}
              onChange={(e) =>
                setFormData((prev) => ({ ...prev, senderName: e.target.value }))
              }
              placeholder="Enter your name"
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 text-gray-900 bg-white placeholder-gray-500"
              style={{ color: "#111827", backgroundColor: "#ffffff" }}
            />
          </div>

          {/* Additional Message */}
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700">
              <MessageSquare className="inline h-4 w-4 mr-1" />
              Additional Message (optional)
            </label>
            <textarea
              value={formData.additionalMessage}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  additionalMessage: e.target.value,
                }))
              }
              placeholder="Add a personal message to include with the summary"
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 resize-vertical text-gray-900 bg-white placeholder-gray-500"
              style={{ color: "#111827", backgroundColor: "#ffffff" }}
            />
          </div>

          {/* Status Messages */}
          {sendStatus === "success" && sendResult && (
            <div className="bg-green-50 border border-green-200 rounded-lg p-4">
              <div className="flex items-center space-x-2 text-green-700">
                <CheckCircle className="h-5 w-5" />
                <span className="font-medium">Email sent successfully!</span>
              </div>
              <p className="text-green-600 text-sm mt-1">
                Sent to {sendResult.successful} recipient(s)
                {sendResult.failed > 0 && ` (${sendResult.failed} failed)`}
              </p>
            </div>
          )}

          {sendStatus === "error" && sendResult && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center space-x-2 text-red-700">
                <AlertCircle className="h-5 w-5" />
                <span className="font-medium">Failed to send email</span>
              </div>
              <p className="text-red-600 text-sm mt-1">{sendResult.error}</p>
            </div>
          )}

          {/* Actions */}
          <div className="flex items-center justify-end space-x-3 pt-4 border-t border-gray-200">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-gray-700 bg-gray-100 hover:bg-gray-200 rounded-md transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={sending || !summary}
              className="flex items-center space-x-2 px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {sending ? (
                <Loader className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
              <span>{sending ? "Sending..." : "Send Email"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EmailShare;
