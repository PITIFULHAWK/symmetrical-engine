import axios from 'axios';

// Create axios instance with base configuration
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
  timeout: 30000, // 30 seconds timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor for logging
api.interceptors.request.use(
  (config) => {
    console.log(`Making ${config.method?.toUpperCase()} request to ${config.url}`);
    return config;
  },
  (error) => {
    console.error('Request error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    console.error('API Error:', error.response?.data || error.message);
    
    // Handle specific error cases
    if (error.response?.status === 401) {
      console.error('Authentication failed');
    } else if (error.response?.status === 429) {
      console.error('Rate limit exceeded');
    } else if (error.response?.status >= 500) {
      console.error('Server error');
    }
    
    return Promise.reject(error);
  }
);

// API service functions
export const apiService = {
  // Health check
  healthCheck: async () => {
    try {
      const response = await api.get('/health');
      return response.data;
    } catch (error) {
      throw new Error(`Health check failed: ${error.message}`);
    }
  },

  // Upload transcript (file or text)
  uploadTranscript: async (data) => {
    try {
      const formData = new FormData();
      
      if (data.file) {
        formData.append('transcript', data.file);
      }
      
      if (data.transcriptText) {
        formData.append('transcriptText', data.transcriptText);
      }

      const response = await api.post('/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || 
        `Upload failed: ${error.message}`
      );
    }
  },

  // Generate summary using AI
  generateSummary: async (data) => {
    try {
      const response = await api.post('/summarize', {
        transcriptText: data.transcriptText,
        customPrompt: data.customPrompt,
        promptType: data.promptType,
      });
      
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || 
        `Summary generation failed: ${error.message}`
      );
    }
  },

  // Get available prompt types
  getPromptTypes: async () => {
    try {
      const response = await api.get('/summarize/prompts');
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || 
        `Failed to fetch prompt types: ${error.message}`
      );
    }
  },

  // Validate transcript before summarization
  validateTranscript: async (transcriptText) => {
    try {
      const response = await api.post('/summarize/validate', {
        transcriptText,
      });
      
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || 
        `Validation failed: ${error.message}`
      );
    }
  },

  // Send summary via email
  sendEmail: async (data) => {
    try {
      const response = await api.post('/send-email', {
        recipients: data.recipients,
        subject: data.subject,
        summary: data.summary,
        senderName: data.senderName,
        additionalMessage: data.additionalMessage,
      });
      
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || 
        `Email sending failed: ${error.message}`
      );
    }
  },

  // Test email configuration
  testEmailConfig: async () => {
    try {
      const response = await api.post('/send-email/test');
      return response.data;
    } catch (error) {
      throw new Error(
        error.response?.data?.message || 
        `Email test failed: ${error.message}`
      );
    }
  },
};

export default api;
