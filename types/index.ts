export interface EditedImage {
  id: string;
  originalImage: string;
  editedImage: string;
  prompt: string;
  timestamp: number;
  processingTime?: number;
}

export interface ChatMessage {
  _id: string;
  text: string;
  createdAt: Date;
  user: {
    _id: number;
    name: string;
    avatar?: string;
  };
  image?: string;
  system?: boolean;
}

export interface User {
  id: string;
  email: string;
  subscription: SubscriptionTier;
  editsUsed: number;
  editsLimit: number;
  subscriptionExpiry: Date;
}

export enum SubscriptionTier {
  FREE_TRIAL = 'free_trial',
  BASIC = 'basic',
  PRO = 'pro',
  CREATOR = 'creator'
}

export interface SubscriptionPlan {
  id: SubscriptionTier;
  name: string;
  price: number;
  editsLimit: number;
  features: string[];
  popular?: boolean;
}

export interface ImageProcessingState {
  isProcessing: boolean;
  progress: number;
  currentStep: string;
}

export interface AppState {
  user: User | null;
  currentImage: string | null;
  editHistory: EditedImage[];
  isLoading: boolean;
  imageProcessing: ImageProcessingState;
}