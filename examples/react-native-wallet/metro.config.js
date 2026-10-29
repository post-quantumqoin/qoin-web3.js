const path = require("path");
const { getDefaultConfig } = require("@react-native/metro-config");

const qoinWeb3Root = path.resolve(__dirname, "../..");
const pqcryptoRoot = path.resolve(__dirname, "../../../react-native-pqcrypto");
const jsAddressRoot = path.resolve(__dirname, "../../../js-address");
const config = getDefaultConfig(__dirname);

config.watchFolders = [qoinWeb3Root, pqcryptoRoot, jsAddressRoot];
config.resolver.disableHierarchicalLookup = true;
config.resolver.nodeModulesPaths = [
  path.resolve(__dirname, "node_modules"),
  path.resolve(qoinWeb3Root, "node_modules"),
  path.resolve(jsAddressRoot, "node_modules")
];
config.resolver.extraNodeModules = {
  "@post-quantumqoin/js-address": path.resolve(
    __dirname,
    "node_modules/@post-quantumqoin/js-address"
  )
};

config.resolver.unstable_enablePackageExports = true;

module.exports = config;
