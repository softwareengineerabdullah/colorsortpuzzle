// Ad Service - Placeholder for AdMob integration
// This will be replaced with actual Capacitor AdMob plugin calls

export interface AdCallbacks {
    onAdLoaded?: () => void;
    onAdFailed?: (error: string) => void;
    onAdClosed?: () => void;
    onRewardEarned?: () => void;
}

class AdServiceClass {
    private adsRemoved: boolean = false;

    setAdsRemoved(removed: boolean) {
        this.adsRemoved = removed;
    }

    // Show interstitial ad (after level complete)
    async showInterstitial(callbacks?: AdCallbacks): Promise<boolean> {
        if (this.adsRemoved) {
            console.log('[AdService] Ads removed, skipping interstitial');
            return false;
        }

        console.log('[AdService] 📺 Showing interstitial ad (placeholder)');
        // Simulate ad display
        await new Promise(resolve => setTimeout(resolve, 500));
        callbacks?.onAdClosed?.();
        return true;
    }

    // Show rewarded ad (for extra undo, hints, etc)
    async showRewarded(callbacks?: AdCallbacks): Promise<boolean> {
        console.log('[AdService] 🎁 Showing rewarded ad (placeholder)');
        // Simulate ad display and reward
        await new Promise(resolve => setTimeout(resolve, 1000));
        callbacks?.onRewardEarned?.();
        callbacks?.onAdClosed?.();
        return true;
    }

    // Show banner ad
    showBanner(): void {
        if (this.adsRemoved) {
            console.log('[AdService] Ads removed, skipping banner');
            return;
        }
        console.log('[AdService] 📢 Showing banner ad (placeholder)');
    }

    hideBanner(): void {
        console.log('[AdService] Hiding banner ad');
    }
}

export const AdService = new AdServiceClass();
