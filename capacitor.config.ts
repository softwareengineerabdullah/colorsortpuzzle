import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.tolak.colorsort.puzzle',
  appName: 'Color Sort Puzzle',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    iosScheme: 'https',
  },
  android: {
    backgroundColor: '#1a1a2e',
  },
  ios: {
    backgroundColor: '#1a1a2e',
    contentInset: 'never',
    scheme: 'App',
    preferredContentMode: 'mobile',
  },
  plugins: {
    AdMob: {
      androidAppId: 'ca-app-pub-8510509699688125~1234567890',
      iosAppId: 'ca-app-pub-8510509699688125~1555125054',
    },
    SplashScreen: {
      launchShowDuration: 2000,
      backgroundColor: "#1a1a2e",
      showSpinner: false,
      androidScaleType: "CENTER_CROP",
      splashFullScreen: true,
      splashImmersive: true,
    },
    LocalNotifications: {
      smallIcon: "ic_launcher",
      iconColor: "#6C63FF",
    },
  },
};

export default config;

