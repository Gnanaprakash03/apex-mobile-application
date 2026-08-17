const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// Add wav and wasm to the list of asset extensions to prevent bundler errors
config.resolver.assetExts.push('wav', 'wasm');

module.exports = config;
