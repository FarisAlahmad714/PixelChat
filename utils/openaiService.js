// OpenAI GPT-5 and Image Generation Service
import { API_KEYS, API_ENDPOINTS } from '../config/apiKeys.js';

export class OpenAIService {
  static API_KEY = API_KEYS.OPENAI;
  static BASE_URL = API_ENDPOINTS.OPENAI_API;

  // Generate image using latest OpenAI model (gpt-image-1 or GPT-4o with images)
  static async generateImage(prompt, options = {}) {
    try {
      const {
        model = 'gpt-image-1', // Latest image generation model
        quality = 'standard', // standard or hd
        size = '1024x1024', // 1024x1024, 1024x1792, 1792x1024
        style = 'natural' // natural or vivid
      } = options;

      console.log('Generating image with prompt:', prompt);

      const response = await fetch(`${this.BASE_URL}/images/generations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.API_KEY}`
        },
        body: JSON.stringify({
          model,
          prompt,
          quality,
          size,
          style,
          n: 1 // Generate 1 image
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('OpenAI Image API Error:', response.status, errorData);
        throw new Error(`Image generation failed: ${errorData.error?.message || 'Unknown error'}`);
      }

      const data = await response.json();
      
      if (!data.data || !data.data[0] || !data.data[0].url) {
        throw new Error('No image URL returned from OpenAI');
      }

      return {
        success: true,
        imageUrl: data.data[0].url,
        prompt: prompt,
        model: model,
        quality: quality,
        size: size
      };

    } catch (error) {
      console.error('OpenAI image generation error:', error);
      return {
        success: false,
        error: error.message,
        prompt: prompt
      };
    }
  }

  // Use GPT-5 for intelligent prompt enhancement
  static async enhancePrompt(userPrompt) {
    try {
      console.log('Enhancing prompt with GPT-5:', userPrompt);

      const response = await fetch(`${this.BASE_URL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.API_KEY}`
        },
        body: JSON.stringify({
          model: 'gpt-5',
          messages: [{
            role: 'system',
            content: 'You are an expert at creating detailed, creative image generation prompts. Enhance the user\'s simple request into a detailed, artistic prompt that will create beautiful images. Keep it family-friendly and appropriate for all ages. Focus on visual details, lighting, composition, and artistic style.'
          }, {
            role: 'user', 
            content: `Enhance this image prompt: "${userPrompt}"`
          }],
          max_tokens: 150,
          temperature: 0.8
        })
      });

      if (!response.ok) {
        console.error('GPT-5 prompt enhancement failed:', response.status);
        return userPrompt; // Fall back to original prompt
      }

      const data = await response.json();
      const enhancedPrompt = data.choices[0]?.message?.content?.trim();
      
      if (enhancedPrompt) {
        console.log('Enhanced prompt:', enhancedPrompt);
        return enhancedPrompt;
      }

      return userPrompt;

    } catch (error) {
      console.error('Prompt enhancement error:', error);
      return userPrompt; // Fall back to original prompt
    }
  }

  // Chat with GPT-5 for conversational image refinement
  static async chatWithGPT5(messages, options = {}) {
    try {
      const {
        model = 'gpt-5',
        maxTokens = 500,
        temperature = 0.7
      } = options;

      console.log('Chatting with GPT-5, messages:', messages.length);

      const response = await fetch(`${this.BASE_URL}/chat/completions`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.API_KEY}`
        },
        body: JSON.stringify({
          model,
          messages,
          max_tokens: maxTokens,
          temperature
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('GPT-5 Chat API Error:', response.status, errorData);
        throw new Error(`Chat failed: ${errorData.error?.message || 'Unknown error'}`);
      }

      const data = await response.json();
      
      if (!data.choices || !data.choices[0] || !data.choices[0].message) {
        throw new Error('No response returned from GPT-5');
      }

      return {
        success: true,
        message: data.choices[0].message.content.trim(),
        model: model,
        tokensUsed: data.usage?.total_tokens || 0
      };

    } catch (error) {
      console.error('GPT-5 chat error:', error);
      return {
        success: false,
        error: error.message
      };
    }
  }

  // Check if prompt is appropriate for kids (content filtering)
  static async moderatePrompt(prompt) {
    try {
      console.log('Moderating prompt:', prompt);

      const response = await fetch(`${this.BASE_URL}/moderations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${this.API_KEY}`
        },
        body: JSON.stringify({
          input: prompt
        })
      });

      if (!response.ok) {
        console.error('Moderation API failed:', response.status);
        return { flagged: false }; // Allow if moderation fails
      }

      const data = await response.json();
      const result = data.results[0];

      return {
        flagged: result.flagged,
        categories: result.categories,
        reason: result.flagged ? 'Content policy violation detected' : null
      };

    } catch (error) {
      console.error('Prompt moderation error:', error);
      return { flagged: false }; // Allow if moderation fails
    }
  }

  // Get blocked content message for inappropriate prompts
  static getBlockedPromptMessage(reason = '') {
    const baseMessage = "🚫 This prompt cannot be processed due to our content policy.";
    
    if (reason.includes('violence')) {
      return `${baseMessage}\n\nReason: Violent content detected.\n\nPlease try a family-friendly creative prompt instead.`;
    } else if (reason.includes('sexual') || reason.includes('adult')) {
      return `${baseMessage}\n\nReason: Inappropriate content detected.\n\nPlease use family-friendly descriptions for your creative ideas.`;
    } else {
      return `${baseMessage}\n\nPlease try a different creative prompt that follows our community guidelines.`;
    }
  }

  // Estimate cost for image generation
  static estimateCost(quality = 'standard', size = '1024x1024') {
    // Current OpenAI pricing (as of 2024/2025)
    const pricing = {
      'gpt-image-1': {
        'standard': {
          '1024x1024': 0.02,
          '1024x1792': 0.03,
          '1792x1024': 0.03
        },
        'hd': {
          '1024x1024': 0.07,
          '1024x1792': 0.10,
          '1792x1024': 0.10
        }
      }
    };

    return pricing['gpt-image-1'][quality][size] || 0.02;
  }
}