"use strict";
/**
 *  When interacting with Ethereum, it is necessary to use a private
 *  key authenticate actions by signing a payload.
 *
 *  Wallets are the simplest way to expose the concept of an
 *  //Externally Owner Account// (EOA) as it wraps a private key
 *  and supports high-level methods to sign common types of interaction
 *  and send transactions.
 *
 *  The class most developers will want to use is [[Wallet]], which
 *  can load a private key directly or from any common wallet format.
 *
 *  The [[HDNodeWallet]] can be used when it is necessary to access
 *  low-level details of how an HD wallets are derived, exported
 *  or imported.
 *
 *  @_section: api/wallet:Wallets  [about-wallets]
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.QoinWalletError = exports.PrivateKeyExportUnsupportedError = exports.PqcKeystoreDecryptionError = exports.InvalidPqcKeystoreError = exports.isPqcKeystoreJson = exports.encryptPqcKeystore = exports.decryptPqcKeystore = exports.validatePqcPrivateKey = exports.encodePqcPrivateKey = exports.decodePqcPrivateKey = exports.validateMnemonicEntropy = exports.getMnemonicEntropyLength = exports.importPrivateKeyWallet = exports.restoreHDWallet = exports.createRandomHDWallet = exports.restorePqcHDWallets = exports.createRandomPqcHDWallets = exports.createRandomMultiPqcHDWallet = exports.MultiPqcHDWallet = exports.PqcHDWallet = exports.signPqcTransaction = exports.PqcWalletSigner = exports.PqcWallet = exports.Wallet = exports.Mnemonic = exports.encryptKeystoreJsonSync = exports.encryptKeystoreJson = exports.decryptKeystoreJson = exports.decryptKeystoreJsonSync = exports.isKeystoreJson = exports.decryptCrowdsaleJson = exports.isCrowdsaleJson = exports.HDNodeVoidWallet = exports.HDNodeWallet = exports.getIndexedAccountPath = exports.getAccountPath = exports.defaultPath = exports.BaseWallet = void 0;
var base_wallet_js_1 = require("./base-wallet.js");
Object.defineProperty(exports, "BaseWallet", { enumerable: true, get: function () { return base_wallet_js_1.BaseWallet; } });
var hdwallet_js_1 = require("./hdwallet.js");
Object.defineProperty(exports, "defaultPath", { enumerable: true, get: function () { return hdwallet_js_1.defaultPath; } });
Object.defineProperty(exports, "getAccountPath", { enumerable: true, get: function () { return hdwallet_js_1.getAccountPath; } });
Object.defineProperty(exports, "getIndexedAccountPath", { enumerable: true, get: function () { return hdwallet_js_1.getIndexedAccountPath; } });
Object.defineProperty(exports, "HDNodeWallet", { enumerable: true, get: function () { return hdwallet_js_1.HDNodeWallet; } });
Object.defineProperty(exports, "HDNodeVoidWallet", { enumerable: true, get: function () { return hdwallet_js_1.HDNodeVoidWallet; } });
var json_crowdsale_js_1 = require("./json-crowdsale.js");
Object.defineProperty(exports, "isCrowdsaleJson", { enumerable: true, get: function () { return json_crowdsale_js_1.isCrowdsaleJson; } });
Object.defineProperty(exports, "decryptCrowdsaleJson", { enumerable: true, get: function () { return json_crowdsale_js_1.decryptCrowdsaleJson; } });
var json_keystore_js_1 = require("./json-keystore.js");
Object.defineProperty(exports, "isKeystoreJson", { enumerable: true, get: function () { return json_keystore_js_1.isKeystoreJson; } });
Object.defineProperty(exports, "decryptKeystoreJsonSync", { enumerable: true, get: function () { return json_keystore_js_1.decryptKeystoreJsonSync; } });
Object.defineProperty(exports, "decryptKeystoreJson", { enumerable: true, get: function () { return json_keystore_js_1.decryptKeystoreJson; } });
Object.defineProperty(exports, "encryptKeystoreJson", { enumerable: true, get: function () { return json_keystore_js_1.encryptKeystoreJson; } });
Object.defineProperty(exports, "encryptKeystoreJsonSync", { enumerable: true, get: function () { return json_keystore_js_1.encryptKeystoreJsonSync; } });
var mnemonic_js_1 = require("./mnemonic.js");
Object.defineProperty(exports, "Mnemonic", { enumerable: true, get: function () { return mnemonic_js_1.Mnemonic; } });
var wallet_js_1 = require("./wallet.js");
Object.defineProperty(exports, "Wallet", { enumerable: true, get: function () { return wallet_js_1.Wallet; } });
var pqc_wallet_js_1 = require("./pqc-wallet.js");
Object.defineProperty(exports, "PqcWallet", { enumerable: true, get: function () { return pqc_wallet_js_1.PqcWallet; } });
var pqc_wallet_signer_js_1 = require("./pqc-wallet-signer.js");
Object.defineProperty(exports, "PqcWalletSigner", { enumerable: true, get: function () { return pqc_wallet_signer_js_1.PqcWalletSigner; } });
var pqc_transaction_signing_js_1 = require("./pqc-transaction-signing.js");
Object.defineProperty(exports, "signPqcTransaction", { enumerable: true, get: function () { return pqc_transaction_signing_js_1.signPqcTransaction; } });
var pqc_hd_wallet_js_1 = require("./pqc-hd-wallet.js");
Object.defineProperty(exports, "PqcHDWallet", { enumerable: true, get: function () { return pqc_hd_wallet_js_1.PqcHDWallet; } });
var multi_pqc_hd_wallet_js_1 = require("./multi-pqc-hd-wallet.js");
Object.defineProperty(exports, "MultiPqcHDWallet", { enumerable: true, get: function () { return multi_pqc_hd_wallet_js_1.MultiPqcHDWallet; } });
Object.defineProperty(exports, "createRandomMultiPqcHDWallet", { enumerable: true, get: function () { return multi_pqc_hd_wallet_js_1.createRandomMultiPqcHDWallet; } });
Object.defineProperty(exports, "createRandomPqcHDWallets", { enumerable: true, get: function () { return multi_pqc_hd_wallet_js_1.createRandomPqcHDWallets; } });
Object.defineProperty(exports, "restorePqcHDWallets", { enumerable: true, get: function () { return multi_pqc_hd_wallet_js_1.restorePqcHDWallets; } });
var create_hd_wallet_js_1 = require("./create-hd-wallet.js");
Object.defineProperty(exports, "createRandomHDWallet", { enumerable: true, get: function () { return create_hd_wallet_js_1.createRandomHDWallet; } });
Object.defineProperty(exports, "restoreHDWallet", { enumerable: true, get: function () { return create_hd_wallet_js_1.restoreHDWallet; } });
var import_private_key_wallet_js_1 = require("./import-private-key-wallet.js");
Object.defineProperty(exports, "importPrivateKeyWallet", { enumerable: true, get: function () { return import_private_key_wallet_js_1.importPrivateKeyWallet; } });
var mnemonic_entropy_js_1 = require("./mnemonic-entropy.js");
Object.defineProperty(exports, "getMnemonicEntropyLength", { enumerable: true, get: function () { return mnemonic_entropy_js_1.getMnemonicEntropyLength; } });
Object.defineProperty(exports, "validateMnemonicEntropy", { enumerable: true, get: function () { return mnemonic_entropy_js_1.validateMnemonicEntropy; } });
var pqc_private_key_codec_js_1 = require("./pqc-private-key-codec.js");
Object.defineProperty(exports, "decodePqcPrivateKey", { enumerable: true, get: function () { return pqc_private_key_codec_js_1.decodePqcPrivateKey; } });
Object.defineProperty(exports, "encodePqcPrivateKey", { enumerable: true, get: function () { return pqc_private_key_codec_js_1.encodePqcPrivateKey; } });
Object.defineProperty(exports, "validatePqcPrivateKey", { enumerable: true, get: function () { return pqc_private_key_codec_js_1.validatePqcPrivateKey; } });
var pqc_json_keystore_js_1 = require("./pqc-json-keystore.js");
Object.defineProperty(exports, "decryptPqcKeystore", { enumerable: true, get: function () { return pqc_json_keystore_js_1.decryptPqcKeystore; } });
Object.defineProperty(exports, "encryptPqcKeystore", { enumerable: true, get: function () { return pqc_json_keystore_js_1.encryptPqcKeystore; } });
Object.defineProperty(exports, "isPqcKeystoreJson", { enumerable: true, get: function () { return pqc_json_keystore_js_1.isPqcKeystoreJson; } });
var pqc_json_keystore_errors_js_1 = require("./pqc-json-keystore-errors.js");
Object.defineProperty(exports, "InvalidPqcKeystoreError", { enumerable: true, get: function () { return pqc_json_keystore_errors_js_1.InvalidPqcKeystoreError; } });
Object.defineProperty(exports, "PqcKeystoreDecryptionError", { enumerable: true, get: function () { return pqc_json_keystore_errors_js_1.PqcKeystoreDecryptionError; } });
var wallet_errors_js_1 = require("./wallet-errors.js");
Object.defineProperty(exports, "PrivateKeyExportUnsupportedError", { enumerable: true, get: function () { return wallet_errors_js_1.PrivateKeyExportUnsupportedError; } });
Object.defineProperty(exports, "QoinWalletError", { enumerable: true, get: function () { return wallet_errors_js_1.QoinWalletError; } });
//# sourceMappingURL=index.js.map