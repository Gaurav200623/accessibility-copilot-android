import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.accessibilitycopilot.app',
  appName: 'Accessibility Copilot',
  webDir: 'dist',
  backgroundColor: '#09090B',
  server: {
    // The WebView serves the bundled app from https://localhost (required for camera/mic access).
    androidScheme: 'https',
  },
  android: {
    allowMixedContent: false,
  },
};

export default config;
