// API Configuration Template
// INSTRUCTIONS: 
// 1. Copy this file to apiKeys.js
// 2. Replace "YOUR_API_KEY_HERE" with your actual API keys
// 3. Never commit apiKeys.js to GitHub (it's in .gitignore)

export const API_KEYS = {
  // Google Gemini API key for photo editing
  // Get from: https://makersuite.google.com/app/apikey
  GOOGLE_GEMINI: process.env.EXPO_PUBLIC_GOOGLE_GEMINI || 'YOUR_GEMINI_API_KEY_HERE',
  
  // Google Cloud Vision API key for content moderation
  // Get from: https://console.cloud.google.com/apis/credentials
  GOOGLE_VISION: process.env.EXPO_PUBLIC_GOOGLE_VISION || 'YOUR_VISION_API_KEY_HERE',
  
  // OpenAI API key for GPT-5 and image generation
  // Get from: https://platform.openai.com/api-keys
  OPENAI: process.env.EXPO_PUBLIC_OPENAI || 'YOUR_OPENAI_API_KEY_HERE',
};

// API Endpoints
export const API_ENDPOINTS = {
  VISION_API: `https://vision.googleapis.com/v1/images:annotate?key=${API_KEYS.GOOGLE_VISION}`,
  OPENAI_API: 'https://api.openai.com/v1',
};

// Content Moderation Settings
export const CONTENT_SETTINGS = {
  // Maximum file size for content detection (in MB)
  MAX_FILE_SIZE_MB: 20,
  
  // Strictness levels: 'POSSIBLE', 'LIKELY', 'VERY_LIKELY' 
  // STRICT settings for kid-friendly app
  BLOCK_ADULT_CONTENT: ['POSSIBLE', 'LIKELY', 'VERY_LIKELY'], // Block everything
  BLOCK_VIOLENT_CONTENT: ['POSSIBLE', 'LIKELY', 'VERY_LIKELY'], // Block everything
  BLOCK_RACY_CONTENT: ['LIKELY', 'VERY_LIKELY'], // Slightly less strict for racy content
  
  // Enable/disable content filtering (for testing)
  ENABLE_CONTENT_FILTERING: true,
};