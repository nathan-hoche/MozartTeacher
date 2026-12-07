import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "com.nathanhoche.mozartteacher",
  appName: "Mozart Teacher",
  webDir: "out",
  server: {
    // getUserMedia requires a secure context inside the Android WebView.
    androidScheme: "https",
  },
  android: {
    allowMixedContent: false,
  },
};

export default config;
