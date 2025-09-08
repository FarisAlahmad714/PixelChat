# Content Filtering Setup Guide

## 🔧 Google Cloud Vision API Setup

To enable real nudity and inappropriate content detection, you need to set up Google Cloud Vision API:

### Step 1: Create Google Cloud Project
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing one
3. Enable billing for the project (required for Vision API)

### Step 2: Enable Vision API
1. Go to **APIs & Services** > **Library**
2. Search for "Vision API"
3. Click on **Cloud Vision API**
4. Click **Enable**

### Step 3: Create API Key
1. Go to **APIs & Services** > **Credentials**
2. Click **Create Credentials** > **API Key**
3. Copy the generated API key
4. **Restrict the key** (recommended):
   - Click on the key name
   - Under "API restrictions", select "Restrict key"
   - Choose "Cloud Vision API"
   - Under "Application restrictions", choose "HTTP referrers" or "IP addresses" for security

### Step 4: Update Your App
1. Open `config/apiKeys.js`
2. Replace `YOUR_GOOGLE_CLOUD_VISION_API_KEY_HERE` with your actual API key:
   ```javascript
   GOOGLE_VISION: 'AIzaSy...your-actual-key-here',
   ```

## 💰 Pricing

- **Free Tier**: 1,000 API calls per month
- **Paid**: $1.50 per 1,000 images after free tier
- For a growing app, budget ~$50-200/month depending on usage

## 🛡️ What It Detects

The system will automatically block:

- **Adult Content**: Nudity, sexually explicit material
- **Violence**: Graphic violence, weapons, blood
- **Racy Content**: Suggestive content (configurable threshold)

## ⚙️ Configuration

You can adjust detection sensitivity in `config/apiKeys.js`:

```javascript
CONTENT_SETTINGS: {
  // Strictness levels: 'POSSIBLE', 'LIKELY', 'VERY_LIKELY'
  BLOCK_ADULT_CONTENT: ['LIKELY', 'VERY_LIKELY'],    // Block likely + very likely
  BLOCK_VIOLENT_CONTENT: ['LIKELY', 'VERY_LIKELY'],  // Block likely + very likely  
  BLOCK_RACY_CONTENT: ['VERY_LIKELY'],               // Only block very racy
  
  // Disable for testing
  ENABLE_CONTENT_FILTERING: true,
}
```

## 🚨 Fallback Behavior

If Vision API fails (network issues, quota exceeded, etc.):
- Falls back to basic file type/size checks
- Allows image processing (with logging for manual review)
- Users aren't blocked due to technical issues

## 📱 User Experience

When inappropriate content is detected:
- Clear, specific error message shown
- No retry button (policy enforcement)
- Guides user to select appropriate content
- Maintains privacy (content not sent to AI)

## 🔐 Security Notes

- API key should be restricted to your domains/IPs
- Consider using environment variables for production
- Monitor usage in Google Cloud Console
- Set up billing alerts to avoid unexpected charges

## 🧪 Testing

To test without real API calls:
1. Set `ENABLE_CONTENT_FILTERING: false` in config
2. Upload test images
3. Re-enable when ready for production

Your app now has enterprise-grade content filtering! 🛡️