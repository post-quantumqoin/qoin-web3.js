"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.importPrivateKeyWallet = void 0;
const pqc_wallet_js_1 = require("./pqc-wallet.js");
const wallet_js_1 = require("./wallet.js");
async function importPrivateKeyWallet(options) {
    if (options.keyType === "ecc") {
        return new wallet_js_1.Wallet(options.privateKey, options.provider);
    }
    return await pqc_wallet_js_1.PqcWallet.fromPrivateKey(options.privateKey, options);
}
exports.importPrivateKeyWallet = importPrivateKeyWallet;
//# sourceMappingURL=import-private-key-wallet.js.map