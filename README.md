# PixelChat - AI Photo Editor & Image Generator

Transform photos with AI conversation and create stunning images from text descriptions.

## Features

- 🎨 **AI Photo Editing** - Chat with AI to edit your photos naturally
- ✨ **Image Generation** - Create images from text using GPT-5 and latest AI models
- 🛡️ **Kid-Friendly** - Strict content filtering for safe, family-friendly use
- 🎭 **Popular Art Styles** - Studio Ghibli, Cyberpunk, Anime, Watercolor, and more
- 📱 **Mobile First** - Built with React Native and Expo
- 💾 **History** - Save and revisit your creative conversations

## Setup

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure API Keys
1. Copy `config/apiKeys.example.js` to `config/apiKeys.js`
2. Get your API keys:
   - **Google Gemini**: [Google AI Studio](https://makersuite.google.com/app/apikey)
   - **Google Vision**: [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
   - **OpenAI**: [OpenAI Platform](https://platform.openai.com/api-keys)
3. Add keys to `.env` file:
   ```
   EXPO_PUBLIC_GOOGLE_GEMINI=your_gemini_key_here
   EXPO_PUBLIC_GOOGLE_VISION=your_vision_key_here
   EXPO_PUBLIC_OPENAI=your_openai_key_here
   ```

### 3. Run the App
```bash
npx expo start
```

## Tech Stack

- **React Native** with Expo SDK 53
- **GPT-5** for intelligent image generation and prompt enhancement
- **Google Gemini 2.5** for photo editing
- **Google Vision API** for content moderation
- **AsyncStorage** for local data persistence

## Security

- API keys are stored in environment variables
- Content filtering prevents inappropriate content
- Kid-friendly design with strict safety measures

## Contributing

This is a commercial project by Mithril Labs LLC.

## Legal

- Privacy Policy: `/privacy-policy`
- Terms of Service: `/terms-of-service`
- Content Policy: `/content-policy`

---
Powered by Mithril Labs LLC