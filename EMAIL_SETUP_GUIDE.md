# Email Setup Guide for Nodemailer

## Overview

This guide explains how to set up email functionality using Nodemailer with Gmail. You don't need to sign up for any additional platforms - just use your existing Gmail account.

## Gmail Setup (Recommended)

### Step 1: Enable 2-Factor Authentication

1. Go to your [Google Account settings](https://myaccount.google.com/)
2. Click on "Security" in the left sidebar
3. Under "Signing in to Google", click on "2-Step Verification"
4. Follow the prompts to enable 2-factor authentication
5. **This is required** - Gmail won't allow app passwords without 2FA

### Step 2: Generate App Password

1. After enabling 2FA, go back to Security settings
2. Under "Signing in to Google", click on "App passwords"
3. You might need to sign in again
4. Select "Mail" from the dropdown
5. Select "Other (Custom name)" and enter "Meeting Notes App"
6. Click "Generate"
7. **Copy the 16-character password** - you'll need this for your `.env` file

### Step 3: Configure Environment Variables

Add these to your `backend/.env` file:

```env
# Email Configuration for Gmail
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_16_character_app_password
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
```

**Example:**
```env
EMAIL_USER=john.doe@gmail.com
EMAIL_PASS=abcd efgh ijkl mnop
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false
```

## Alternative Email Providers

### Outlook/Hotmail

```env
EMAIL_USER=your_email@outlook.com
EMAIL_PASS=your_password
EMAIL_HOST=smtp-mail.outlook.com
EMAIL_PORT=587
EMAIL_SECURE=false
```

### Yahoo Mail

```env
EMAIL_USER=your_email@yahoo.com
EMAIL_PASS=your_app_password
EMAIL_HOST=smtp.mail.yahoo.com
EMAIL_PORT=587
EMAIL_SECURE=false
```

### Custom SMTP Server

```env
EMAIL_USER=your_email@yourdomain.com
EMAIL_PASS=your_password
EMAIL_HOST=mail.yourdomain.com
EMAIL_PORT=587
EMAIL_SECURE=false
```

## Testing Email Configuration

### Method 1: Using the API Endpoint

1. Start your backend server:
   ```bash
   cd backend && npm run dev
   ```

2. Test the email configuration:
   ```bash
   curl -X POST http://localhost:5000/api/send-email/test
   ```

3. You should see a response like:
   ```json
   {
     "success": true,
     "message": "Email configuration is valid",
     "data": {
       "host": "smtp.gmail.com",
       "port": 587,
       "user": "your_email@gmail.com",
       "secure": false
     }
   }
   ```

### Method 2: Using the Frontend

1. Start both servers:
   ```bash
   npm run dev
   ```

2. Open the application in your browser
3. Upload a transcript and generate a summary
4. Click "Share via Email"
5. Add your email as a recipient
6. Try sending the email

## Troubleshooting

### Common Issues

#### 1. "Invalid login" or "Authentication failed"

**Cause:** Wrong email or app password
**Solution:**
- Double-check your email address in `EMAIL_USER`
- Regenerate the app password and update `EMAIL_PASS`
- Make sure 2FA is enabled on your Google account

#### 2. "Connection timeout" or "ECONNECTION"

**Cause:** Network or firewall issues
**Solution:**
- Check your internet connection
- Try different ports: 465 (with `EMAIL_SECURE=true`) or 587
- Check if your firewall blocks SMTP connections

#### 3. "App password not working"

**Cause:** App password setup issues
**Solution:**
- Make sure 2-factor authentication is enabled
- Generate a new app password
- Use the exact 16-character password (spaces are okay)
- Don't use your regular Gmail password

#### 4. "Less secure app access"

**Cause:** Trying to use regular password instead of app password
**Solution:**
- Always use app passwords for applications
- Never enable "less secure app access" (deprecated by Google)

### Environment Variable Checklist

Make sure your `backend/.env` file has:

```env
# ✅ Required for email functionality
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_16_character_app_password

# ✅ Gmail SMTP settings
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_SECURE=false

# ✅ Other required variables
GEMINI_API_KEY=your_gemini_api_key
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5174
```

### Testing Commands

```bash
# Test email configuration
curl -X POST http://localhost:5000/api/send-email/test

# Send a test email
curl -X POST http://localhost:5000/api/send-email \
  -H "Content-Type: application/json" \
  -d '{
    "recipients": ["your_email@gmail.com"],
    "subject": "Test Email",
    "summary": "This is a test email from the Meeting Notes Summarizer.",
    "senderName": "Test User"
  }'
```

## Security Best Practices

### 1. Environment Variables
- Never commit `.env` files to version control
- Use different credentials for development and production
- Rotate app passwords regularly

### 2. App Passwords
- Generate unique app passwords for each application
- Revoke unused app passwords
- Monitor your Google account for suspicious activity

### 3. Production Considerations
- Use environment variables in your deployment platform
- Consider using dedicated email services for high volume
- Implement rate limiting for email sending

## Alternative Email Services

For production applications with high email volume, consider:

### SendGrid
```env
EMAIL_HOST=smtp.sendgrid.net
EMAIL_PORT=587
EMAIL_USER=apikey
EMAIL_PASS=your_sendgrid_api_key
```

### Mailgun
```env
EMAIL_HOST=smtp.mailgun.org
EMAIL_PORT=587
EMAIL_USER=your_mailgun_username
EMAIL_PASS=your_mailgun_password
```

### Amazon SES
```env
EMAIL_HOST=email-smtp.us-east-1.amazonaws.com
EMAIL_PORT=587
EMAIL_USER=your_ses_access_key
EMAIL_PASS=your_ses_secret_key
```

## Quick Setup Summary

1. **Enable 2FA** on your Gmail account
2. **Generate app password** in Google Account settings
3. **Add to .env file**:
   ```env
   EMAIL_USER=your_email@gmail.com
   EMAIL_PASS=your_app_password
   EMAIL_HOST=smtp.gmail.com
   EMAIL_PORT=587
   ```
4. **Test** using the API endpoint or frontend
5. **Start sending emails** through the application

That's it! No additional platform signup required - just your Gmail account with proper configuration.
