const express = require('express');
const multer = require('multer');
const path = require('path');
const router = express.Router();

// Configure multer for file uploads
const storage = multer.memoryStorage();

const fileFilter = (req, file, cb) => {
  // Accept only text files
  if (file.mimetype === 'text/plain' || 
      file.originalname.toLowerCase().endsWith('.txt')) {
    cb(null, true);
  } else {
    cb(new Error('Only .txt files are allowed'), false);
  }
};

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: fileFilter
});

// POST /api/upload - Handle file upload
router.post('/', upload.single('transcript'), (req, res) => {
  try {
    let transcriptText = '';
    
    // Check if file was uploaded
    if (req.file) {
      transcriptText = req.file.buffer.toString('utf-8');
    } 
    // Check if text was provided directly
    else if (req.body.transcriptText) {
      transcriptText = req.body.transcriptText;
    } 
    else {
      return res.status(400).json({
        error: 'No input provided',
        message: 'Please provide either a file upload or transcript text'
      });
    }

    // Validate transcript content
    if (!transcriptText.trim()) {
      return res.status(400).json({
        error: 'Empty content',
        message: 'The transcript content is empty'
      });
    }

    // Check minimum length (optional)
    if (transcriptText.trim().length < 10) {
      return res.status(400).json({
        error: 'Content too short',
        message: 'Transcript content must be at least 10 characters long'
      });
    }

    // Return the processed transcript
    res.json({
      success: true,
      message: 'Transcript processed successfully',
      data: {
        transcriptText: transcriptText.trim(),
        wordCount: transcriptText.trim().split(/\s+/).length,
        characterCount: transcriptText.length,
        source: req.file ? 'file' : 'text_input',
        filename: req.file ? req.file.originalname : null
      }
    });

  } catch (error) {
    console.error('Upload error:', error);
    res.status(500).json({
      error: 'Upload failed',
      message: error.message
    });
  }
});

// Handle multer errors
router.use((error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(413).json({
        error: 'File too large',
        message: 'File size must be less than 10MB'
      });
    }
    if (error.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        error: 'Unexpected file',
        message: 'Only one file is allowed'
      });
    }
  }
  
  if (error.message === 'Only .txt files are allowed') {
    return res.status(400).json({
      error: 'Invalid file type',
      message: 'Only .txt files are allowed'
    });
  }
  
  next(error);
});

module.exports = router;
