# AI-Powered Meeting Notes Summarizer

A full-stack web application that allows users to upload meeting transcripts, apply custom AI prompts for summarization using Google Gemini AI, edit the generated summaries, and share them via email.

## Project Structure

```
lumio_ass/
├── frontend/          # React application
├── backend/           # Express.js server
├── README.md          # This file
└── package.json       # Root package.json for scripts
```

## Technology Stack

### Backend

- **Express.js** - Web framework for Node.js
- **Google Gemini AI** - AI text summarization
- **Nodemailer** - Email sending service
- **Multer** - File upload handling
- **CORS** - Cross-origin resource sharing

### Frontend

- **React** - Frontend framework
- **Axios** - HTTP client for API calls
- **React Dropzone** - File upload with drag-and-drop
- **React Quill** - Rich text editor for summary editing

## Features

1. **File Upload & Input**

   - Upload .txt transcript files
   - Direct text input via textarea
   - Custom AI prompt input

2. **AI Summary Generation**

   - Google Gemini AI integration
   - Custom prompt processing
   - Loading states and error handling

3. **Summary Editing**

   - Rich text editor for summary modification
   - Save functionality for edited content
   - Visual indication of changes

4. **Email Sharing**
   - Multiple recipient support
   - Customizable subject lines
   - Email delivery confirmation

## Quick Start

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn package manager
- Google Gemini AI API key
- Email service credentials (Gmail/SMTP)

### Installation

1. Clone the repository:

   ```bash
   git clone <repository-url>
   cd lumio_ass
   ```

2. Install dependencies:

   ```bash
   npm run install-all
   ```

3. Set up environment variables:

   ```bash
   # Backend environment
   cp backend/.env.example backend/.env
   # Edit backend/.env with your API keys

   # Frontend environment (optional)
   cp frontend/.env.example frontend/.env
   ```

4. Start development servers:

   ```bash
   npm run dev
   ```

   Or start them separately:

   ```bash
   # Terminal 1 - Backend
   npm run dev-backend

   # Terminal 2 - Frontend
   npm run dev-frontend
   ```

### Environment Variables

#### Backend (`backend/.env`)

```env
# Server Configuration
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:3000

# Google Gemini AI Configuration
GEMINI_API_KEY=your_gemini_api_key_here

# Email Configuration (Gmail example)
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password_here
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
```

#### Frontend (`frontend/.env`)

```env
VITE_API_URL=http://localhost:5000/api
```

### Getting API Keys

#### Google Gemini AI API Key

1. Go to [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Create a new API key
3. Copy the key and add it to your `.env` file

#### Gmail App Password (for email functionality)

1. Enable 2-factor authentication on your Google account
2. Go to Google Account settings > Security > App passwords
3. Generate an app password for "Mail"
4. Use this password in the `EMAIL_PASS` field

📧 **For detailed email setup instructions, see [EMAIL_SETUP_GUIDE.md](EMAIL_SETUP_GUIDE.md)**

## API Endpoints

### Upload Endpoints

- `POST /api/upload` - Handle file uploads and text input
  - Accepts: `.txt` files or direct text input
  - Returns: Processed transcript with metadata

### Summarization Endpoints

- `POST /api/summarize` - Generate AI summary using Gemini
  - Body: `{ transcriptText, customPrompt?, promptType? }`
  - Returns: Generated summary with metadata
- `GET /api/summarize/prompts` - Get available prompt types
- `POST /api/summarize/validate` - Validate transcript before processing

### Email Endpoints

- `POST /api/send-email` - Send summary via email
  - Body: `{ recipients[], subject, summary, senderName?, additionalMessage? }`
  - Returns: Send status and results
- `POST /api/send-email/test` - Test email configuration

### Health Check

- `GET /api/health` - Check API status
- `GET /` - API information and available endpoints

## Development

### Local Development URLs

- Frontend: http://localhost:5174/ (Vite dev server)
- Backend: http://localhost:5000/ (Express server)

### Development Workflow

1. **Start both servers**:

   ```bash
   npm run dev
   ```

2. **Backend only**:

   ```bash
   cd backend && npm run dev
   ```

3. **Frontend only**:

   ```bash
   cd frontend && npm run dev
   ```

4. **Build for production**:
   ```bash
   npm run build-frontend
   ```

### Project Structure Details

```
lumio_ass/
├── backend/                 # Express.js API server
│   ├── routes/             # API route handlers
│   │   ├── upload.js       # File upload handling
│   │   ├── summarize.js    # AI summarization
│   │   └── email.js        # Email sending
│   ├── server.js           # Main server file
│   ├── package.json        # Backend dependencies
│   └── .env               # Backend environment variables
├── frontend/               # React application
│   ├── src/
│   │   ├── components/     # React components
│   │   │   ├── FileUpload.jsx
│   │   │   ├── PromptSelector.jsx
│   │   │   ├── SummaryEditor.jsx
│   │   │   └── EmailShare.jsx
│   │   ├── services/       # API communication
│   │   │   └── api.js
│   │   ├── utils/          # Helper functions
│   │   │   └── helpers.js
│   │   ├── App.jsx         # Main application component
│   │   └── main.jsx        # Application entry point
│   ├── package.json        # Frontend dependencies
│   └── .env               # Frontend environment variables
├── package.json            # Root package.json with scripts
└── README.md              # This file
```

## Usage Guide

### 1. Upload Transcript

- **File Upload**: Drag and drop a `.txt` file or click to select
- **Direct Input**: Paste transcript text directly into the text area
- **Validation**: Minimum 10 characters, maximum 10MB file size

### 2. Choose Summarization Style

- **Quick Prompts**: Pre-defined prompts for different use cases
  - Executive Summary: Bullet points for executives
  - Technical Summary: For developers and technical teams
  - Action Items: Extract only action items and decisions
  - General: Comprehensive summary
- **Custom Prompt**: Write your own summarization instructions

### 3. Generate Summary

- Click "Generate Summary" to process with AI
- Loading indicator shows progress
- Error handling for API issues

### 4. Edit Summary

- **View Mode**: Read-only display with formatting
- **Edit Mode**: Rich text editor with formatting tools
- **Save Changes**: Track and save modifications
- **Copy/Download**: Export summary as text file

### 5. Share via Email

- **Recipients**: Add multiple email addresses
- **Subject**: Customize email subject line
- **Personal Message**: Add optional message
- **Send**: Deliver formatted email with summary

## Troubleshooting

### Common Issues

1. **API Offline Error**

   - Check if backend server is running on port 5000
   - Verify environment variables are set correctly
   - Check network connectivity

2. **Gemini AI Errors**

   - Verify `GEMINI_API_KEY` is valid
   - Check API quota limits
   - Ensure content meets AI safety guidelines

3. **Email Sending Fails**

   - Verify email credentials in `.env`
   - Check Gmail app password setup
   - Confirm SMTP settings

4. **File Upload Issues**
   - Only `.txt` files are supported
   - Maximum file size is 10MB
   - Check file encoding (UTF-8 recommended)

### Development Issues

1. **Port Conflicts**

   - Frontend: Change port in `vite.config.js`
   - Backend: Change `PORT` in `.env`

2. **CORS Errors**

   - Update `FRONTEND_URL` in backend `.env`
   - Check CORS configuration in `server.js`

3. **Build Errors**
   - Clear node_modules and reinstall
   - Check for version conflicts
   - Verify all dependencies are installed

## Deployment

### Backend Deployment (Node.js hosting)

1. **Environment Setup**:

   ```bash
   NODE_ENV=production
   PORT=5000
   GEMINI_API_KEY=your_production_key
   EMAIL_USER=your_production_email
   EMAIL_PASS=your_production_password
   FRONTEND_URL=https://your-frontend-domain.com
   ```

2. **Deploy to platforms like**:
   - Heroku
   - Railway
   - Render
   - DigitalOcean App Platform

### Frontend Deployment (Static hosting)

1. **Build the application**:

   ```bash
   cd frontend && npm run build
   ```

2. **Deploy to platforms like**:

   - Vercel
   - Netlify
   - GitHub Pages
   - AWS S3 + CloudFront

3. **Update API URL**:
   ```env
   VITE_API_URL=https://your-backend-domain.com/api
   ```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details
