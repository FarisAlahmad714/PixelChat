import AsyncStorage from '@react-native-async-storage/async-storage';

// Tier configurations
export const TIERS = {
  FREE: {
    name: 'Free',
    dailyLimit: 3,
    monthlyLimit: null, // Use daily limit
    price: 0,
    costPerEdit: 0.039
  },
  PREMIUM: {
    name: 'Premium', 
    dailyLimit: null,
    monthlyLimit: 50,
    price: 9.99,
    costPerEdit: 0.039
  },
  PRO: {
    name: 'Pro',
    dailyLimit: null, 
    monthlyLimit: 200,
    price: 19.99,
    costPerEdit: 0.039
  }
};

export class UsageTracker {
  static async getCurrentTier() {
    try {
      const tier = await AsyncStorage.getItem('user_tier');
      return tier || 'FREE';
    } catch (error) {
      console.error('Error getting tier:', error);
      return 'FREE';
    }
  }

  static async setTier(tierName) {
    try {
      await AsyncStorage.setItem('user_tier', tierName);
    } catch (error) {
      console.error('Error setting tier:', error);
    }
  }

  static async getUsageStats() {
    try {
      const stats = await AsyncStorage.getItem('usage_stats');
      const defaultStats = {
        totalEdits: 0,
        dailyEdits: 0,
        monthlyEdits: 0,
        lastEditDate: null,
        lastResetDate: new Date().toISOString(),
        mostUsedPresets: {},
        totalCost: 0,
        sessionsCreated: 0
      };
      
      return stats ? { ...defaultStats, ...JSON.parse(stats) } : defaultStats;
    } catch (error) {
      console.error('Error getting usage stats:', error);
      return null;
    }
  }

  static async recordEdit(editType = 'photo_edit', actualCost = null) {
    try {
      const stats = await this.getUsageStats();
      const now = new Date();
      const today = now.toDateString();
      const currentMonth = `${now.getFullYear()}-${now.getMonth()}`;
      
      // Reset daily counter if new day
      if (stats.lastEditDate && new Date(stats.lastEditDate).toDateString() !== today) {
        stats.dailyEdits = 0;
      }
      
      // Reset monthly counter if new month  
      const lastMonth = stats.lastResetDate ? 
        `${new Date(stats.lastResetDate).getFullYear()}-${new Date(stats.lastResetDate).getMonth()}` : null;
      
      if (lastMonth !== currentMonth) {
        stats.monthlyEdits = 0;
        stats.lastResetDate = now.toISOString();
      }

      // Update counters
      stats.totalEdits += 1;
      stats.dailyEdits += 1;
      stats.monthlyEdits += 1;
      stats.lastEditDate = now.toISOString();
      
      // Use actual cost if provided, otherwise use default
      const cost = actualCost !== null ? actualCost : TIERS.FREE.costPerEdit;
      stats.totalCost += cost;

      // Track edit types
      if (!stats.editTypes) stats.editTypes = {};
      if (!stats.editTypes[editType]) {
        stats.editTypes[editType] = 0;
      }
      stats.editTypes[editType] += 1;

      // For backwards compatibility with photo editing presets
      if (editType === 'photo_edit') {
        const presetUsed = actualCost; // In old usage, second param was preset
        if (typeof presetUsed === 'string') {
          stats.mostUsedPresets[presetUsed] = (stats.mostUsedPresets[presetUsed] || 0) + 1;
        }
      }

      await AsyncStorage.setItem('usage_stats', JSON.stringify(stats));
      return stats;
    } catch (error) {
      console.error('Error recording edit:', error);
      return null;
    }
  }

  static async recordSession() {
    try {
      const stats = await this.getUsageStats();
      stats.sessionsCreated += 1;
      await AsyncStorage.setItem('usage_stats', JSON.stringify(stats));
      return stats;
    } catch (error) {
      console.error('Error recording session:', error);
      return null;
    }
  }

  static async canEdit() {
    try {
      const tier = await this.getCurrentTier();
      const tierConfig = TIERS[tier];
      const stats = await this.getUsageStats();

      if (tierConfig.dailyLimit) {
        return stats.dailyEdits < tierConfig.dailyLimit;
      }
      
      if (tierConfig.monthlyLimit) {
        return stats.monthlyEdits < tierConfig.monthlyLimit;
      }
      
      return true; // Unlimited
    } catch (error) {
      console.error('Error checking edit permission:', error);
      return false;
    }
  }

  static async getUsageMessage() {
    try {
      const tier = await this.getCurrentTier();
      const tierConfig = TIERS[tier];
      const stats = await this.getUsageStats();

      if (tierConfig.dailyLimit) {
        const remaining = tierConfig.dailyLimit - stats.dailyEdits;
        return `${remaining}/${tierConfig.dailyLimit} edits remaining today`;
      }
      
      if (tierConfig.monthlyLimit) {
        const remaining = tierConfig.monthlyLimit - stats.monthlyEdits;
        return `${remaining}/${tierConfig.monthlyLimit} edits remaining this month`;
      }
      
      return 'Unlimited edits';
    } catch (error) {
      console.error('Error getting usage message:', error);
      return 'Usage unavailable';
    }
  }

  static async resetUsage() {
    try {
      await AsyncStorage.removeItem('usage_stats');
      return true;
    } catch (error) {
      console.error('Error resetting usage:', error);
      return false;
    }
  }
}