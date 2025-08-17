# Development Guide

## Technology Stack & Architecture

### Backend (Express.js)
- **Framework**: Express.js 4.x
- **AI Integration**: Google Gemini AI API
- **Email Service**: Nodemailer with Gmail SMTP
- **File Upload**: Multer middleware
- **Security**: Helmet, CORS, Rate limiting
- **Environment**: dotenv for configuration

### Frontend (React + Vite)
- **Framework**: React 19.x with Vite
- **Styling**: Tailwind CSS
- **UI Components**: Custom components with Lucide React icons
- **File Upload**: React Dropzone
- **Rich Text Editor**: React Quill
- **HTTP Client**: Axios
- **State Management**: React hooks (useState, useEffect)

### Development Approach

#### 1. API-First Design
- RESTful API endpoints with clear separation of concerns
- Comprehensive error handling and validation
- Structured JSON responses with consistent format
- Rate limiting and security middleware

#### 2. Component-Based Architecture
- Modular React components with single responsibility
- Reusable utility functions and API services
- Clean separation between UI and business logic
- Props-based component communication

#### 3. Error Handling Strategy
- Backend: Centralized error middleware with specific error types
- Frontend: Try-catch blocks with user-friendly error messages
- API: Structured error responses with error codes and messages
- UI: Loading states and error boundaries

#### 4. State Management
- Local component state for UI interactions
- API service layer for data fetching and caching
- Error and loading states managed consistently
- Form validation with real-time feedback

## Development Process

### 1. Backend Development
1. **Server Setup**: Express.js with middleware configuration
2. **Route Implementation**: Modular route handlers in separate files
3. **API Integration**: Google Gemini AI and Nodemailer setup
4. **Error Handling**: Comprehensive error middleware
5. **Testing**: Manual testing with API endpoints

### 2. Frontend Development
1. **Component Creation**: Individual components with specific functionality
2. **API Integration**: Axios service layer for backend communication
3. **UI/UX Implementation**: Tailwind CSS for responsive design
4. **State Management**: React hooks for component state
5. **Testing**: Manual testing with user interactions

### 3. Integration Testing
1. **End-to-End Workflow**: Complete user journey testing
2. **API Communication**: Frontend-backend integration
3. **Error Scenarios**: Testing error handling and edge cases
4. **Performance**: Loading states and user feedback

## Setup Instructions

### Prerequisites
- Node.js v18+ (recommended: v20)
- npm v9+ or yarn v1.22+
- Git for version control
- Code editor (VS Code recommended)

### Initial Setup
```bash
# Clone repository
git clone <repository-url>
cd lumio_ass

# Install root dependencies
npm install

# Install all dependencies
npm run install-all

# Copy environment files
cp backend/.env.example backend/.env
cp frontend/.env.example frontend/.env
```

### Environment Configuration

#### Backend Environment Variables
```env
# Server Configuration
PORT=5000
NODE_ENV=development
FRONTEND_URL=http://localhost:5174

# Google Gemini AI
GEMINI_API_KEY=your_gemini_api_key

# Email Configuration
EMAIL_USER=your_email@gmail.com
EMAIL_PASS=your_app_password
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
```

#### Frontend Environment Variables
```env
VITE_API_URL=http://localhost:5000/api
```

### Development Workflow

#### Starting Development Servers
```bash
# Start both servers concurrently
npm run dev

# Or start individually
npm run dev-backend    # Backend on port 5000
npm run dev-frontend   # Frontend on port 5174
```

#### Making Changes
1. **Backend Changes**: Server auto-restarts with nodemon
2. **Frontend Changes**: Hot module replacement with Vite
3. **Environment Changes**: Restart servers manually

## API Documentation

### Authentication
- No authentication required for development
- Rate limiting: 100 requests per 15 minutes per IP

### Request/Response Format
```json
// Success Response
{
  "success": true,
  "message": "Operation completed successfully",
  "data": { /* response data */ }
}

// Error Response
{
  "error": "Error Type",
  "message": "Human-readable error message"
}
```

### Endpoints

#### Upload Transcript
```http
POST /api/upload
Content-Type: multipart/form-data

# File upload
transcript: <file.txt>

# OR text input
transcriptText: "Meeting transcript content..."
```

#### Generate Summary
```http
POST /api/summarize
Content-Type: application/json

{
  "transcriptText": "Meeting transcript...",
  "customPrompt": "Custom instructions...", // optional
  "promptType": "executive" // optional: executive, technical, action_items, general
}
```

#### Send Email
```http
POST /api/send-email
Content-Type: application/json

{
  "recipients": ["email1@example.com", "email2@example.com"],
  "subject": "Meeting Summary",
  "summary": "Generated summary content...",
  "senderName": "John Doe", // optional
  "additionalMessage": "Please review..." // optional
}
```

## Component Architecture

### FileUpload Component
- **Purpose**: Handle file uploads and text input
- **Features**: Drag-and-drop, file validation, text area
- **Props**: `onFileSelect`, `onTextChange`, `transcriptText`, `disabled`

### PromptSelector Component
- **Purpose**: Select AI summarization prompts
- **Features**: Predefined prompts, custom prompt input
- **Props**: `customPrompt`, `onCustomPromptChange`, `promptType`, `onPromptTypeChange`

### SummaryEditor Component
- **Purpose**: Display and edit generated summaries
- **Features**: Rich text editing, copy/download, save changes
- **Props**: `summary`, `onSummaryChange`, `originalSummary`, `summaryData`

### EmailShare Component
- **Purpose**: Share summaries via email
- **Features**: Multiple recipients, custom subject, additional message
- **Props**: `summary`, `isOpen`, `onClose`

## Utility Functions

### API Service (`services/api.js`)
- Centralized API communication
- Request/response interceptors
- Error handling and logging
- Timeout configuration

### Helper Functions (`utils/helpers.js`)
- Email validation
- File size formatting
- Text manipulation
- Local storage management
- Clipboard operations

## Styling Guidelines

### Tailwind CSS Classes
- **Layout**: `flex`, `grid`, `space-x-*`, `space-y-*`
- **Colors**: `text-gray-*`, `bg-blue-*`, `border-gray-*`
- **Typography**: `text-sm`, `font-medium`, `leading-*`
- **Spacing**: `p-*`, `m-*`, `px-*`, `py-*`
- **Responsive**: `sm:*`, `md:*`, `lg:*`, `xl:*`

### Custom CSS Classes
- **Prose**: `.prose` for formatted text display
- **Animations**: `.animate-fadeIn` for smooth transitions
- **Scrollbars**: `.custom-scrollbar` for styled scrollbars

## Testing Strategy

### Manual Testing Checklist
- [ ] File upload with valid .txt files
- [ ] Text input with various content lengths
- [ ] Prompt selection and custom prompts
- [ ] Summary generation with different prompts
- [ ] Summary editing and saving
- [ ] Email sharing with multiple recipients
- [ ] Error handling for invalid inputs
- [ ] API offline scenarios
- [ ] Network error handling

### Performance Considerations
- File size limits (10MB)
- API timeout handling (30 seconds)
- Loading states for user feedback
- Debounced input validation
- Efficient re-rendering with React

## Deployment Considerations

### Backend Deployment
- Environment variables configuration
- CORS settings for production domain
- Rate limiting for production traffic
- Error logging and monitoring
- Health check endpoints

### Frontend Deployment
- Build optimization with Vite
- Environment variable configuration
- Static asset optimization
- CDN configuration for better performance
- Error boundary implementation

### Security Considerations
- API key protection (server-side only)
- Input validation and sanitization
- File upload restrictions
- Rate limiting implementation
- CORS configuration
- Helmet security headers
