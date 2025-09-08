// For kid-friendly app, we need STRICT pre-upload filtering
import { API_KEYS, API_ENDPOINTS, CONTENT_SETTINGS } from '../config/apiKeys.js';

export class ContentFilter {
  static VISION_API_KEY = API_KEYS.GOOGLE_VISION;
  static VISION_API_URL = `https://vision.googleapis.com/v1/images:annotate?key=${this.VISION_API_KEY}`;

  static async detectInappropriateContent(imageUri) {
    try {
      // Check if content filtering is enabled
      if (!CONTENT_SETTINGS.ENABLE_CONTENT_FILTERING) {
        return { isAppropriate: true, confidence: 0, reason: 'Content filtering disabled' };
      }
      
      // For kid-friendly app, use Google Vision API for strict pre-filtering
      return await this.detectWithGoogleVision(imageUri);
    } catch (error) {
      console.error('Content filtering error:', error);
      // On error, do basic check as fallback
      return await this.basicContentCheck(imageUri);
    }
  }

  static async detectWithGoogleVision(imageUri) {
    try {
      // Convert image to base64 for Vision API
      const response = await fetch(imageUri);
      const blob = await response.blob();
      
      // Check file size first
      const sizeInMB = blob.size / (1024 * 1024);
      if (sizeInMB > 20) {
        return {
          isAppropriate: false,
          reason: 'Image file is too large (max 20MB)',
          confidence: 1.0
        };
      }

      const base64 = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          const result = reader.result.split(',')[1];
          resolve(result);
        };
        reader.onerror = reject;
        reader.readAsDataURL(blob);
      });

      // Call Google Vision API for safety detection
      const visionResponse = await fetch(this.VISION_API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          requests: [{
            image: {
              content: base64
            },
            features: [{
              type: 'SAFE_SEARCH_DETECTION',
              maxResults: 1
            }]
          }]
        })
      });

      if (!visionResponse.ok) {
        console.error('Vision API error:', visionResponse.status);
        // Fall back to basic check if Vision API fails
        return await this.basicContentCheck(imageUri);
      }

      const visionData = await visionResponse.json();
      const safeSearch = visionData.responses[0]?.safeSearchAnnotation;

      if (!safeSearch) {
        // If no response, allow but with low confidence
        return await this.basicContentCheck(imageUri);
      }

      // Use configurable strictness settings for kid-friendly app
      const isAdultContent = CONTENT_SETTINGS.BLOCK_ADULT_CONTENT.includes(safeSearch.adult);
      const isViolent = CONTENT_SETTINGS.BLOCK_VIOLENT_CONTENT.includes(safeSearch.violence);
      const isRacy = CONTENT_SETTINGS.BLOCK_RACY_CONTENT.includes(safeSearch.racy);

      const inappropriate = isAdultContent || isViolent || isRacy;

      let reason = '';
      if (isAdultContent) reason = 'Adult/explicit content detected';
      else if (isViolent) reason = 'Violent content detected';
      else if (isRacy) reason = 'Inappropriate content detected';

      return {
        isAppropriate: !inappropriate,
        reason: reason,
        confidence: 0.95,
        details: {
          adult: safeSearch.adult,
          violence: safeSearch.violence,
          racy: safeSearch.racy
        }
      };

    } catch (error) {
      console.error('Vision API error:', error);
      // Fall back to basic check if Vision API fails
      return await this.basicContentCheck(imageUri);
    }
  }
  
  static async basicContentCheck(imageUri) {
    try {
      // Basic fallback check when Vision API is unavailable
      const response = await fetch(imageUri);
      const blob = await response.blob();
      
      // Basic size check
      const sizeInMB = blob.size / (1024 * 1024);
      if (sizeInMB > 50) {
        return {
          isAppropriate: false,
          reason: 'File too large (max 50MB)',
          confidence: 0.9
        };
      }
      
      // Basic type check
      if (!blob.type.startsWith('image/')) {
        return {
          isAppropriate: false,
          reason: 'Invalid file type - images only',
          confidence: 1.0
        };
      }
      
      // If basic checks pass, allow (but with low confidence)
      return {
        isAppropriate: true,
        confidence: 0.3 // Low confidence since we can't do real content detection
      };
      
    } catch (error) {
      console.error('Basic content check error:', error);
      return { 
        isAppropriate: true, 
        confidence: 0,
        reason: 'Unable to verify content'
      };
    }
  }
  
  static getBlockedContentMessage(reason = '') {
    const baseMessage = "🚫 This image cannot be processed due to our content policy.";
    
    if (reason.includes('Adult') || reason.includes('explicit')) {
      return `${baseMessage}\n\nReason: Adult or explicit content detected.\n\nPlease select a family-friendly photo to continue.`;
    } else if (reason.includes('Violent')) {
      return `${baseMessage}\n\nReason: Violent content detected.\n\nPlease choose a non-violent image for editing.`;
    } else if (reason.includes('too large')) {
      return `${baseMessage}\n\nReason: Image file is too large.\n\nPlease use an image smaller than 20MB.`;
    } else if (reason.includes('Invalid file type')) {
      return `${baseMessage}\n\nReason: Invalid file format.\n\nPlease select a valid image file (JPG, PNG, etc.).`;
    } else {
      return `${baseMessage}\n\nPlease select a different photo that complies with our community guidelines.`;
    }
  }
  
  static getContentGuidelines() {
    return [
      "No nudity or sexually explicit content",
      "No violence or graphic imagery", 
      "No illegal activities",
      "No copyrighted material without permission",
      "No content intended to harm or harass others"
    ];
  }
}

// For production, you'd integrate with a proper content moderation service:
/*
Example with Google Cloud Vision API:

static async detectWithGoogleVision(imageUri) {
  const vision = require('@google-cloud/vision');
  const client = new vision.ImageAnnotatorClient();
  
  const [result] = await client.safeSearchDetection(imageUri);
  const detections = result.safeSearchAnnotation;
  
  const inappropriate = 
    detections.adult === 'LIKELY' || detections.adult === 'VERY_LIKELY' ||
    detections.violence === 'LIKELY' || detections.violence === 'VERY_LIKELY';
    
  return {
    isAppropriate: !inappropriate,
    details: detections,
    confidence: 0.95
  };
}
*/