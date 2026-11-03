import { Purchases, LOG_LEVEL } from '@revenuecat/purchases-capacitor';
import { Capacitor } from '@capacitor/core';
// import { StorageService } from './StorageService';

// Fallback interface for the mock UI to prevent TypeScript errors in other files
export interface Product {
    id: string;
    title: string;
    price: string;
    description: string;
}

export interface PurchaseResult {
    success: boolean;
    productId?: string;
    error?: string;
}

const REVENUECAT_API_KEY_ANDROID = "goog_XGKgcijdFxtQgJFsYKIsTPDNUSc";
const REVENUECAT_API_KEY_IOS = "appl_VUzaFjFOIpwGsOOyNpNHTBObmOG";

class IAPServiceClass {
    private isInitialized = false;

    // We'll map the StoreProduct from RevenueCat to our local Product interface
    private availableProducts: Product[] = [];

    async initialize() {
        if (this.isInitialized) return;

        if (Capacitor.isNativePlatform()) {
            try {
                // Enable debug logging for now to help troubleshoot
                await Purchases.setLogLevel({ level: LOG_LEVEL.DEBUG });

                // Initialize RevenueCat with the API Key per platform
                const platform = Capacitor.getPlatform();
                if (platform === 'android') {
                    await Purchases.configure({ apiKey: REVENUECAT_API_KEY_ANDROID });
                } else if (platform === 'ios') {
                    await Purchases.configure({ apiKey: REVENUECAT_API_KEY_IOS });
                }

                this.isInitialized = true;
                console.log('[IAPService] RevenueCat Initialized Successfully');
            } catch (error) {
                console.error('[IAPService] Failed to initialize RevenueCat:', error);
            }
        } else {
            console.log('[IAPService] Running on web, mock IAP only');
            this.isInitialized = true;
        }
    }

    async getProducts(): Promise<Product[]> {
        await this.initialize();

        if (Capacitor.isNativePlatform()) {
            try {
                // Fetch Offerings from RevenueCat
                const offerings = await Purchases.getOfferings();

                const products: Product[] = [];

                // If there's a current offering configured in RC Dashboard, parse its packages
                if (offerings.current && offerings.current.availablePackages.length !== 0) {
                    for (const pkg of offerings.current.availablePackages) {
                        products.push({
                            id: pkg.product.identifier,
                            title: pkg.product.title.replace(/\(.*\)/, '').trim(), // Remove the "(App Name)" often suffixed by Google
                            price: pkg.product.priceString,
                            description: pkg.product.description
                        });
                    }
                }

                this.availableProducts = products;
                console.log('[IAPService] Fetched products from RevenueCat:', products);

                // If it's empty, something isn't set up right in the dashboard
                if (products.length === 0) {
                    console.warn('[IAPService] No products found in RevenueCat Offerings!');
                }

                return products;
            } catch (error) {
                console.error('[IAPService] Error fetching products:', error);
                return this.getMockProducts(); // Fallback to mock if network fails
            }
        } else {
            // Web fallback
            return this.getMockProducts();
        }
    }

    async purchase(productId: string): Promise<PurchaseResult> {
        console.log(`[IAPService] 💳 Attempting to purchase ${productId}`);
        await this.initialize();

        if (Capacitor.isNativePlatform()) {
            try {
                // 1. Try to find the product in RevenueCat Offerings first
                const offerings = await Purchases.getOfferings();
                let packageToBuy = null;

                if (offerings.current) {
                    packageToBuy = offerings.current.availablePackages.find(p => p.product.identifier === productId);
                }

                if (packageToBuy) {
                    console.log(`[IAPService] Purchasing via Package: ${packageToBuy.identifier}`);
                    await Purchases.purchasePackage({ aPackage: packageToBuy });
                    return { success: true, productId };
                }

                // 2. Fallback: If not in offerings, try fetching the product directly from Google Play
                console.log(`[IAPService] Product not in offerings. Fetching directly from store: ${productId}`);
                const { products } = await Purchases.getProducts({ productIdentifiers: [productId] });

                if (products && products.length > 0) {
                    console.log(`[IAPService] Found product directly. Initiating purchase...`);
                    await Purchases.purchaseStoreProduct({ product: products[0] });
                    return { success: true, productId };
                }

                throw new Error(`Ürün Google Play'de bulunamadı (${productId}). Play Console'dan ürünleri eklediğinize emin olun.`);

            } catch (error: any) {
                console.error('[IAPService] Purchase failed or cancelled:', error);

                // Detailed error for developers
                let errorMessage = error?.message || 'İşlem başarısız veya iptal edildi.';
                const errMsg = (error?.message || '').toLowerCase();
                const errCode = error?.code || '';

                if (errCode === 'PURCHASE_CANCELLED' || errMsg.includes('cancelled') || errMsg.includes('cancel')) {
                    errorMessage = 'Satın alma iptal edildi.';
                } else if (errCode === 'PRODUCT_NOT_AVAILABLE_FOR_PURCHASE') {
                    errorMessage = 'Bu ürün şu an satın alınamaz. Lütfen daha sonra tekrar deneyin.';
                } else if (errMsg.includes('configuration') || errCode === 'CONFIGURATION_ERROR' || errCode === 'StoreProblemError') {
                    errorMessage = 'Mağaza bağlantısı kurulamadı. Lütfen internet bağlantınızı kontrol edip tekrar deneyin. Sorun devam ederse uygulamayı yeniden başlatın.';
                } else if (errMsg.includes('network') || errMsg.includes('internet') || errMsg.includes('connection')) {
                    errorMessage = 'İnternet bağlantısı bulunamadı. Lütfen bağlantınızı kontrol edip tekrar deneyin.';
                }

                return {
                    success: false,
                    productId,
                    error: errorMessage
                };
            }
        } else {
            // Web/Test mock behavior
            console.log(`[IAPService] Simulating purchase of ${productId} on Web/Mock`);
            await new Promise(resolve => setTimeout(resolve, 1000));
            return {
                success: true,
                productId
            };
        }
    }

    async restorePurchases(): Promise<string[]> {
        console.log('[IAPService] Restoring purchases from RevenueCat');
        await this.initialize();

        if (Capacitor.isNativePlatform()) {
            try {
                const { customerInfo } = await Purchases.restorePurchases();

                // Look at active entitlements (which represents things like "remove_ads_3_months")
                const activeEntitlements = Object.keys(customerInfo.entitlements.active);
                console.log('[IAPService] Restored Active Entitlements:', activeEntitlements);

                return activeEntitlements;
            } catch (error) {
                console.error('[IAPService] Failed to restore purchases:', error);
                return [];
            }
        }

        // Mock fallback
        await new Promise(resolve => setTimeout(resolve, 500));
        return [];
    }

    // Fallback static data for testing on Web browser
    private getMockProducts(): Product[] {
        return [
            {
                id: 'remove_ads_3_months',
                title: 'Reklamları Kaldır (3 Aylık)',
                price: '₺249,99',
                description: '3 ay boyunca tüm reklamları kaldır + 500 Coin hediye'
            },
            {
                id: 'coin_pack_small',
                title: '500 Coin',
                price: '₺199,99',
                description: '500 coin satın al'
            },
            {
                id: 'coin_pack_medium',
                title: '1500 Coin',
                price: '₺249,99',
                description: '1500 coin satın al (20% bonus!)'
            },
            {
                id: 'coin_pack_large',
                title: '5000 Coin',
                price: '₺299,99',
                description: '5000 coin satın al (50% bonus!)'
            }
        ];
    }
}

export const IAPService = new IAPServiceClass();
