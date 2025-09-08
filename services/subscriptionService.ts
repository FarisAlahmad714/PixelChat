import Purchases, { CustomerInfo, PurchaserInfo } from 'react-native-purchases';
import { SubscriptionTier, User } from '../types';

// RevenueCat API Keys - Replace with your actual keys
const REVENUE_CAT_API_KEY_IOS = 'your_ios_api_key_here';
const REVENUE_CAT_API_KEY_ANDROID = 'your_android_api_key_here';

export class SubscriptionService {
  private static instance: SubscriptionService;
  
  private constructor() {}

  static getInstance(): SubscriptionService {
    if (!SubscriptionService.instance) {
      SubscriptionService.instance = new SubscriptionService();
    }
    return SubscriptionService.instance;
  }

  async initialize(): Promise<void> {
    try {
      // Configure RevenueCat
      await Purchases.configure({
        apiKey: REVENUE_CAT_API_KEY_IOS, // Use appropriate key based on platform
      });

      console.log('✅ RevenueCat initialized successfully');
    } catch (error) {
      console.error('❌ RevenueCat initialization error:', error);
    }
  }

  async setUserID(userID: string): Promise<void> {
    try {
      await Purchases.logIn(userID);
      console.log('✅ User logged in to RevenueCat:', userID);
    } catch (error) {
      console.error('❌ RevenueCat login error:', error);
    }
  }

  async getCustomerInfo(): Promise<CustomerInfo | null> {
    try {
      const customerInfo = await Purchases.getCustomerInfo();
      return customerInfo;
    } catch (error) {
      console.error('❌ Error getting customer info:', error);
      return null;
    }
  }

  async getSubscriptionStatus(): Promise<{
    tier: SubscriptionTier;
    isActive: boolean;
    editsRemaining: number;
  }> {
    try {
      const customerInfo = await this.getCustomerInfo();
      
      if (!customerInfo) {
        return {
          tier: SubscriptionTier.FREE_TRIAL,
          isActive: false,
          editsRemaining: 3
        };
      }

      // Check active subscriptions
      const activeSubscriptions = customerInfo.activeSubscriptions;
      
      if (activeSubscriptions.includes('pixelchat_creator_monthly')) {
        return {
          tier: SubscriptionTier.CREATOR,
          isActive: true,
          editsRemaining: -1 // Unlimited
        };
      } else if (activeSubscriptions.includes('pixelchat_pro_monthly')) {
        return {
          tier: SubscriptionTier.PRO,
          isActive: true,
          editsRemaining: 200 // Calculate remaining based on usage
        };
      } else if (activeSubscriptions.includes('pixelchat_basic_monthly')) {
        return {
          tier: SubscriptionTier.BASIC,
          isActive: true,
          editsRemaining: 50 // Calculate remaining based on usage
        };
      }

      // Free trial or no active subscription
      return {
        tier: SubscriptionTier.FREE_TRIAL,
        isActive: false,
        editsRemaining: 3 // Calculate remaining trial edits
      };

    } catch (error) {
      console.error('❌ Error getting subscription status:', error);
      return {
        tier: SubscriptionTier.FREE_TRIAL,
        isActive: false,
        editsRemaining: 3
      };
    }
  }

  async getAvailablePackages() {
    try {
      const offerings = await Purchases.getOfferings();
      
      if (offerings.current !== null) {
        return offerings.current.availablePackages;
      }
      
      return [];
    } catch (error) {
      console.error('❌ Error getting packages:', error);
      return [];
    }
  }

  async purchasePackage(packageId: string): Promise<{
    success: boolean;
    customerInfo?: CustomerInfo;
    error?: string;
  }> {
    try {
      const packages = await this.getAvailablePackages();
      const targetPackage = packages.find(pkg => pkg.identifier === packageId);
      
      if (!targetPackage) {
        return {
          success: false,
          error: 'Package not found'
        };
      }

      const { customerInfo } = await Purchases.purchasePackage(targetPackage);
      
      return {
        success: true,
        customerInfo
      };
    } catch (error: any) {
      console.error('❌ Purchase error:', error);
      return {
        success: false,
        error: error.message || 'Purchase failed'
      };
    }
  }

  async restorePurchases(): Promise<{
    success: boolean;
    customerInfo?: CustomerInfo;
  }> {
    try {
      const customerInfo = await Purchases.restorePurchases();
      return {
        success: true,
        customerInfo
      };
    } catch (error) {
      console.error('❌ Restore purchases error:', error);
      return {
        success: false
      };
    }
  }

  async canUserEdit(): Promise<{
    canEdit: boolean;
    reason?: string;
    upgradeRequired?: boolean;
  }> {
    const status = await this.getSubscriptionStatus();
    
    if (status.editsRemaining === -1) {
      // Unlimited plan
      return { canEdit: true };
    }
    
    if (status.editsRemaining > 0) {
      return { canEdit: true };
    }
    
    if (status.tier === SubscriptionTier.FREE_TRIAL) {
      return {
        canEdit: false,
        reason: 'Free trial edits exhausted',
        upgradeRequired: true
      };
    }
    
    return {
      canEdit: false,
      reason: 'Monthly edit limit reached',
      upgradeRequired: true
    };
  }

  async consumeEdit(): Promise<void> {
    // Increment usage counter in your backend
    // This would typically sync with your user database
    console.log('Edit consumed - updating usage counter');
  }
}

export const subscriptionService = SubscriptionService.getInstance();