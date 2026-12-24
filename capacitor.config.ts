import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.quickkart.app',
  appName: 'QuickKart',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;
