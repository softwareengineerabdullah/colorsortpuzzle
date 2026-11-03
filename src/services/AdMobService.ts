import {
    AdMob,
    BannerAdSize,
    BannerAdPosition,
    RewardAdPluginEvents,
    AdMobRewardItem,
    AdMobInitializationOptions,
    InterstitialAdPluginEvents
} from '@capacitor-community/admob';
import { Capacitor } from '@capacitor/core';

// Platform-aware PRODUCTION IDs
const isIOS = Capacitor.getPlatform() === 'ios';

const ADMOB_BANNER_ID = isIOS
    ? 'ca-app-pub-8510509699688125/4969824133'
    : 'ca-app-pub-8510509699688125/9289389276';
const ADMOB_INTERSTITIAL_ID = isIOS
    ? 'ca-app-pub-8510509699688125/6615880041'
    : 'ca-app-pub-8510509699688125/1690100856';
const ADMOB_REWARD_ID = isIOS
    ? 'ca-app-pub-8510509699688125/5512749613'
    : 'ca-app-pub-8510509699688125/8404942192';

// Retry and timeout constants
const MAX_PREPARE_RETRIES = 3;
const PREPARE_RETRY_DELAY = 5000; // 5 seconds between retries
const REWARD_AD_TIMEOUT = 30000; // 30 seconds max wait for reward ad

export class AdMobService {
    private static isInitialized = false;
    private static lastInterstitialTime = 0;
    private static readonly INTERSTITIAL_COOLDOWN = 60000 * 3; // 3 minutes

    // Track preparation state
    private static isInterstitialReady = false;
    private static isRewardReady = false;
    private static interstitialRetries = 0;
    private static rewardRetries = 0;

    static async initialize() {
        if (this.isInitialized) return;

        try {
            if (!this.isNativePlatform()) {
                console.log('[AdMob] Web environment — using simulation mode');
                this.isInitialized = true;
                return;
            }

            // ✅ iOS: Request App Tracking Transparency (ATT) BEFORE initializing AdMob
            // Required by Apple Guideline 2.1 - without this, Apple rejects the app
            if (Capacitor.getPlatform() === 'ios') {
                try {
                    // CRITICAL FIX: Add a small delay robustly wait for the app to become fully active.
                    // If requestTrackingAuthorization is called too early during app launch,
                    // iOS will silently ignore it and the popup will never show up.
                    await new Promise(resolve => setTimeout(resolve, 1500));

                    const { status } = await AdMob.trackingAuthorizationStatus();
                    console.log('[AdMob] ATT status:', status);

                    if (status === 'notDetermined') {
                        // Show the ATT permission dialog to the user (returns void)
                        await AdMob.requestTrackingAuthorization();
                        console.log('[AdMob] ATT dialog shown');
                    }
                } catch (attError) {
                    // ATT not available (iOS < 14) — continue without it
                    console.warn('[AdMob] ATT request failed (likely iOS < 14):', attError);
                }
            }

            const options: AdMobInitializationOptions = {
                testingDevices: ['2077ef9a63d2b398840261c8221a0c9b'],
                initializeForTesting: false,
            };

            await AdMob.initialize(options);
            this.isInitialized = true;
            console.log('[AdMob] ✅ Initialized');

            // Set up global listeners for load failures
            this.setupListeners();

            // Preload Ads
            this.prepareInterstitial();
            this.prepareRewardVideo();

        } catch (e) {
            console.error('[AdMob] ❌ Init Error:', e);
            // Retry init after delay
            setTimeout(() => {
                this.isInitialized = false;
                this.initialize();
            }, 10000);
        }
    }

    private static isNativePlatform() {
        return Capacitor.isNativePlatform();
    }

    private static setupListeners() {
        // Interstitial load failure → auto retry
        AdMob.addListener(InterstitialAdPluginEvents.FailedToLoad, (error) => {
            console.warn('[AdMob] Interstitial failed to load:', error);
            this.isInterstitialReady = false;
            this.retryPrepareInterstitial();
        });

        AdMob.addListener(InterstitialAdPluginEvents.Loaded, () => {
            console.log('[AdMob] ✅ Interstitial loaded');
            this.isInterstitialReady = true;
            this.interstitialRetries = 0;
        });

        // Reward load failure → auto retry
        AdMob.addListener(RewardAdPluginEvents.FailedToLoad, (error) => {
            console.warn('[AdMob] Reward ad failed to load:', error);
            this.isRewardReady = false;
            this.retryPrepareReward();
        });

        AdMob.addListener(RewardAdPluginEvents.Loaded, () => {
            console.log('[AdMob] ✅ Reward ad loaded');
            this.isRewardReady = true;
            this.rewardRetries = 0;
        });
    }

    private static retryPrepareInterstitial() {
        if (this.interstitialRetries >= MAX_PREPARE_RETRIES) {
            console.warn('[AdMob] Max interstitial retries reached');
            this.interstitialRetries = 0;
            // Try again after a longer delay
            setTimeout(() => this.prepareInterstitial(), 30000);
            return;
        }
        this.interstitialRetries++;
        console.log(`[AdMob] Retrying interstitial prepare (${this.interstitialRetries}/${MAX_PREPARE_RETRIES})...`);
        setTimeout(() => this.prepareInterstitial(), PREPARE_RETRY_DELAY);
    }

    private static retryPrepareReward() {
        if (this.rewardRetries >= MAX_PREPARE_RETRIES) {
            console.warn('[AdMob] Max reward retries reached');
            this.rewardRetries = 0;
            setTimeout(() => this.prepareRewardVideo(), 30000);
            return;
        }
        this.rewardRetries++;
        console.log(`[AdMob] Retrying reward prepare (${this.rewardRetries}/${MAX_PREPARE_RETRIES})...`);
        setTimeout(() => this.prepareRewardVideo(), PREPARE_RETRY_DELAY);
    }

    // --- BANNER ADS ---
    static async showBanner() {
        if (!this.isNativePlatform()) return;

        try {
            await AdMob.showBanner({
                adId: ADMOB_BANNER_ID,
                adSize: BannerAdSize.BANNER,
                position: BannerAdPosition.BOTTOM_CENTER,
                margin: 0,
                isTesting: false
            });
            console.log('[AdMob] Banner shown');
        } catch (e) {
            console.error('[AdMob] Banner error:', e);
        }
    }

    static async hideBanner() {
        if (!this.isNativePlatform()) return;
        try {
            await AdMob.hideBanner();
        } catch (_e) { /* silent */ }
    }

    static async resumeBanner() {
        if (!this.isNativePlatform()) return;
        try {
            await AdMob.resumeBanner();
        } catch (_e) { /* silent */ }
    }

    // --- INTERSTITIAL ADS ---
    static async prepareInterstitial() {
        if (!this.isNativePlatform()) return;
        try {
            await AdMob.prepareInterstitial({
                adId: ADMOB_INTERSTITIAL_ID,
                isTesting: false
            });
        } catch (e) {
            console.error('[AdMob] Prepare interstitial error:', e);
            // FailedToLoad listener will handle retry
        }
    }

    static async showInterstitial() {
        if (!this.isNativePlatform()) {
            console.log('[AdMob] Web — interstitial skipped');
            return;
        }

        const now = Date.now();
        if (now - this.lastInterstitialTime < this.INTERSTITIAL_COOLDOWN) {
            const remaining = Math.ceil((this.INTERSTITIAL_COOLDOWN - (now - this.lastInterstitialTime)) / 1000);
            console.log(`[AdMob] Interstitial cooldown: ${remaining}s remaining`);
            return;
        }

        // If not ready, try to prepare on the fly and wait briefly
        if (!this.isInterstitialReady) {
            console.log('[AdMob] Interstitial not ready, preparing on-the-fly...');
            try {
                await AdMob.prepareInterstitial({
                    adId: ADMOB_INTERSTITIAL_ID,
                    isTesting: false
                });
                // Wait a moment for the loaded event to fire
                await new Promise(r => setTimeout(r, 1500));
            } catch (e) {
                console.warn('[AdMob] On-the-fly prepare failed:', e);
            }
        }

        try {
            await AdMob.showInterstitial();
            this.lastInterstitialTime = now;
            console.log('[AdMob] ✅ Interstitial shown');
        } catch (e) {
            console.error('[AdMob] Show interstitial error:', e);
        }
        // Always prepare next one
        this.isInterstitialReady = false;
        this.prepareInterstitial();
    }

    // --- REWARDED ADS ---
    static async prepareRewardVideo() {
        if (!this.isNativePlatform()) return;
        try {
            await AdMob.prepareRewardVideoAd({
                adId: ADMOB_REWARD_ID,
                isTesting: false
            });
        } catch (e) {
            console.error('[AdMob] Prepare reward error:', e);
            // FailedToLoad listener will handle retry
        }
    }

    static async showRewardVideo(): Promise<boolean> {
        // --- WEB SIMULATION ---
        if (!this.isNativePlatform()) {
            return new Promise(resolve => {
                const confirm = window.confirm(
                    "📱 [TEST MODU] Reklam Simülasyonu\n\n" +
                    "Telefonda burada gerçek bir reklam videosu çıkacak.\n\n" +
                    "Tamam = Ödül al | İptal = Kapat"
                );
                if (confirm) {
                    setTimeout(() => resolve(true), 500);
                } else {
                    resolve(false);
                }
            });
        }

        // --- NATIVE REWARD AD ---
        return new Promise(async (resolve) => {
            let rewardEarned = false;
            let resolved = false;

            const safeResolve = (value: boolean) => {
                if (resolved) return;
                resolved = true;
                resolve(value);
            };

            // Timeout — if ad doesn't close in 30s, fail gracefully
            const timeout = setTimeout(() => {
                console.warn('[AdMob] Reward ad timed out');
                safeResolve(false);
                // Clean up listeners
                try { rewardListener.remove(); } catch { }
                try { closeListener.remove(); } catch { }
                try { failListener.remove(); } catch { }
                // Re-prepare for next time
                this.isRewardReady = false;
                this.prepareRewardVideo();
            }, REWARD_AD_TIMEOUT);

            // Listener: Reward Earned
            const rewardListener = await AdMob.addListener(
                RewardAdPluginEvents.Rewarded,
                (reward: AdMobRewardItem) => {
                    console.log('[AdMob] ✅ Reward earned:', reward);
                    rewardEarned = true;
                }
            );

            // Listener: Ad Dismissed (closed)
            const closeListener = await AdMob.addListener(
                RewardAdPluginEvents.Dismissed,
                () => {
                    console.log('[AdMob] Reward ad closed, rewardEarned:', rewardEarned);
                    clearTimeout(timeout);
                    
                    // CRITICAL FIX: Some ad networks fire Dismissed BEFORE Rewarded.
                    // Wait a short delay to let the Rewarded event arrive first.
                    setTimeout(() => {
                        console.log('[AdMob] Final reward check after delay:', rewardEarned);
                        rewardListener.remove();
                        closeListener.remove();
                        try { failListener.remove(); } catch { }
                        // Prepare next ad
                        this.isRewardReady = false;
                        this.prepareRewardVideo();
                        safeResolve(rewardEarned);
                    }, 500);
                }
            );

            // Listener: Show Failed
            const failListener = await AdMob.addListener(
                RewardAdPluginEvents.FailedToShow,
                (error) => {
                    console.error('[AdMob] Reward ad failed to show:', error);
                    clearTimeout(timeout);
                    rewardListener.remove();
                    closeListener.remove();
                    failListener.remove();
                    this.isRewardReady = false;
                    this.prepareRewardVideo();
                    safeResolve(false);
                }
            );

            // If reward ad is not ready, try to prepare on-the-fly
            if (!this.isRewardReady) {
                console.log('[AdMob] Reward ad not ready, preparing on-the-fly...');
                try {
                    await AdMob.prepareRewardVideoAd({
                        adId: ADMOB_REWARD_ID,
                        isTesting: false
                    });
                    // Wait for the ad to load
                    await new Promise(r => setTimeout(r, 2000));
                } catch (prepErr) {
                    console.warn('[AdMob] On-the-fly reward prepare failed:', prepErr);
                }
            }

            try {
                await AdMob.showRewardVideoAd();
            } catch (e) {
                console.error('[AdMob] Show reward error:', e);
                clearTimeout(timeout);
                rewardListener.remove();
                closeListener.remove();
                try { failListener.remove(); } catch { }
                this.isRewardReady = false;
                this.prepareRewardVideo();
                safeResolve(false);
            }
        });
    }
}
