const express = require('express');
const { GoogleGenerativeAI } = require('@google/generative-ai');
const router = express.Router();

// Initialize Google Gemini AI
const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

// Default prompts for different use cases
const DEFAULT_PROMPTS = {
  executive: "Summarize this meeting transcript in bullet points for executives, focusing on key decisions, action items, and strategic outcomes.",
  technical: "Create a technical summary of this meeting transcript for developers, highlighting technical decisions, implementation details, and next steps.",
  action_items: "Extract and list only the action items, decisions, and next steps from this meeting transcript.",
  general: "Provide a comprehensive summary of this meeting transcript, including main topics discussed, key points, and outcomes."
};

// POST /api/summarize - Generate AI summary
router.post('/', async (req, res) => {
  try {
    const { transcriptText, customPrompt, promptType } = req.body;

    // Validation
    if (!transcriptText || !transcriptText.trim()) {
      return res.status(400).json({
        error: 'Missing transcript',
        message: 'Transcript text is required'
      });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({
        error: 'Configuration error',
        message: 'Gemini API key is not configured'
      });
    }

    // Determine the prompt to use
    let prompt;
    if (customPrompt && customPrompt.trim()) {
      prompt = customPrompt.trim();
    } else if (promptType && DEFAULT_PROMPTS[promptType]) {
      prompt = DEFAULT_PROMPTS[promptType];
    } else {
      prompt = DEFAULT_PROMPTS.general;
    }

    // Prepare the full prompt
    const fullPrompt = `${prompt}\n\nMeeting Transcript:\n${transcriptText}`;

    // Get the generative model
    const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash-8b" });

    // Generate content
    const result = await model.generateContent(fullPrompt);
    const response = await result.response;
    const summary = response.text();

    if (!summary || summary.trim().length === 0) {
      return res.status(500).json({
        error: 'Generation failed',
        message: 'AI failed to generate a summary'
      });
    }

    // Return the summary
    res.json({
      success: true,
      message: 'Summary generated successfully',
      data: {
        summary: summary.trim(),
        promptUsed: prompt,
        promptType: promptType || 'custom',
        originalLength: transcriptText.length,
        summaryLength: summary.trim().length,
        compressionRatio: Math.round((1 - summary.trim().length / transcriptText.length) * 100),
        generatedAt: new Date().toISOString()
      }
    });

  } catch (error) {
    console.error('Summarization error:', error);
    
    // Handle specific Gemini API errors
    if (error.message.includes('API_KEY_INVALID')) {
      return res.status(401).json({
        error: 'Invalid API key',
        message: 'The Gemini API key is invalid'
      });
    }
    
    if (error.message.includes('QUOTA_EXCEEDED')) {
      return res.status(429).json({
        error: 'Quota exceeded',
        message: 'API quota has been exceeded. Please try again later.'
      });
    }
    
    if (error.message.includes('CONTENT_FILTER')) {
      return res.status(400).json({
        error: 'Content filtered',
        message: 'The content was filtered by the AI safety system'
      });
    }

    res.status(500).json({
      error: 'Summarization failed',
      message: process.env.NODE_ENV === 'production' 
        ? 'Failed to generate summary' 
        : error.message
    });
  }
});

// GET /api/summarize/prompts - Get available prompt types
router.get('/prompts', (req, res) => {
  res.json({
    success: true,
    data: {
      defaultPrompts: Object.keys(DEFAULT_PROMPTS).map(key => ({
        type: key,
        description: DEFAULT_PROMPTS[key],
        displayName: key.replace('_', ' ').replace(/\b\w/g, l => l.toUpperCase())
      }))
    }
  });
});

// POST /api/summarize/validate - Validate transcript before summarization
router.post('/validate', (req, res) => {
  try {
    const { transcriptText } = req.body;

    if (!transcriptText || !transcriptText.trim()) {
      return res.status(400).json({
        error: 'Missing transcript',
        message: 'Transcript text is required'
      });
    }

    const text = transcriptText.trim();
    const wordCount = text.split(/\s+/).length;
    const charCount = text.length;

    // Basic validation rules
    const validation = {
      isValid: true,
      warnings: [],
      errors: []
    };

    if (charCount < 50) {
      validation.errors.push('Transcript is too short (minimum 50 characters)');
      validation.isValid = false;
    }

    if (charCount > 100000) {
      validation.warnings.push('Transcript is very long and may take time to process');
    }

    if (wordCount < 10) {
      validation.errors.push('Transcript must contain at least 10 words');
      validation.isValid = false;
    }

    res.json({
      success: true,
      data: {
        validation,
        stats: {
          wordCount,
          charCount,
          estimatedTokens: Math.ceil(wordCount * 1.3), // Rough estimate
          estimatedProcessingTime: Math.ceil(wordCount / 100) // seconds
        }
      }
    });

  } catch (error) {
    console.error('Validation error:', error);
    res.status(500).json({
      error: 'Validation failed',
      message: error.message
    });
  }
});

module.exports = router;
