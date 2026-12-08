import type { CapacitorConfig } from "@capacitor/cli";

// The Android app bundles the static build in .output/public (see `npm run build:android`).
const config: CapacitorConfig = {
  // The package id is permanent once the app is on Google Play; confirm it before the first release.
  appId: "com.novaspark.ethiocivilprep",
  appName: "EthioCivil Prep",
  webDir: ".output/public",
  android: {
    allowMixedContent: false,
  },
};

export default config;
