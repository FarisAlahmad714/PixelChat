import * as ImagePicker from 'react-native-image-picker';
import * as MediaLibrary from 'expo-media-library';
import * as FileSystem from 'expo-file-system';

export interface ImagePickerResult {
  uri: string;
  base64: string;
  mimeType: string;
  fileName: string;
}

export class ImageUtils {
  static async pickImageFromLibrary(): Promise<ImagePickerResult | null> {
    try {
      const result = await ImagePicker.launchImageLibrary({
        mediaType: 'photo',
        includeBase64: true,
        quality: 0.8,
        maxWidth: 2048,
        maxHeight: 2048,
      });

      if (result.assets && result.assets[0]) {
        const asset = result.assets[0];
        return {
          uri: asset.uri!,
          base64: asset.base64!,
          mimeType: asset.type || 'image/jpeg',
          fileName: asset.fileName || 'image.jpg'
        };
      }

      return null;
    } catch (error) {
      console.error('Error picking image:', error);
      return null;
    }
  }

  static async takePhoto(): Promise<ImagePickerResult | null> {
    try {
      const result = await ImagePicker.launchCamera({
        mediaType: 'photo',
        includeBase64: true,
        quality: 0.8,
        maxWidth: 2048,
        maxHeight: 2048,
      });

      if (result.assets && result.assets[0]) {
        const asset = result.assets[0];
        return {
          uri: asset.uri!,
          base64: asset.base64!,
          mimeType: asset.type || 'image/jpeg',
          fileName: asset.fileName || `photo_${Date.now()}.jpg`
        };
      }

      return null;
    } catch (error) {
      console.error('Error taking photo:', error);
      return null;
    }
  }

  static async saveImageToGallery(base64Image: string, fileName: string): Promise<boolean> {
    try {
      const { status } = await MediaLibrary.requestPermissionsAsync();
      if (status !== 'granted') {
        console.log('Permission to access media library denied');
        return false;
      }

      // Convert base64 to file
      const fileUri = `${FileSystem.documentDirectory}${fileName}`;
      await FileSystem.writeAsStringAsync(fileUri, base64Image, {
        encoding: FileSystem.EncodingType.Base64,
      });

      // Save to media library
      const asset = await MediaLibrary.createAssetAsync(fileUri);
      
      // Create album for PixelChat if it doesn't exist
      let album = await MediaLibrary.getAlbumAsync('PixelChat');
      if (!album) {
        album = await MediaLibrary.createAlbumAsync('PixelChat', asset, false);
      } else {
        await MediaLibrary.addAssetsToAlbumAsync([asset], album, false);
      }

      console.log('✅ Image saved to gallery');
      return true;
    } catch (error) {
      console.error('❌ Error saving image to gallery:', error);
      return false;
    }
  }

  static async resizeImage(base64: string, maxWidth: number = 1024, maxHeight: number = 1024): Promise<string> {
    try {
      // This is a simplified version - in a real app, you'd use a proper image resizing library
      // like react-native-image-resizer or expo-image-manipulator
      return base64; // Placeholder
    } catch (error) {
      console.error('Error resizing image:', error);
      return base64;
    }
  }

  static getImageDimensions(base64: string): Promise<{width: number, height: number}> {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => {
        resolve({ width: img.width, height: img.height });
      };
      img.onerror = reject;
      img.src = `data:image/jpeg;base64,${base64}`;
    });
  }

  static async compressImage(base64: string, quality: number = 0.8): Promise<string> {
    try {
      // Placeholder for image compression logic
      // In a real implementation, you'd use expo-image-manipulator
      return base64;
    } catch (error) {
      console.error('Error compressing image:', error);
      return base64;
    }
  }
}

export default ImageUtils;