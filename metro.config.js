const { getDefaultConfig } = require("expo/metro-config");
const { withNativewind } = require("nativewind/metro");

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Nativewind's native rem defaults to 14. Use the browser's 16 so that spacing
// classes (p-4 = 16) mean the same thing on every platform.
module.exports = withNativewind(config, { inlineRem: 16 });
