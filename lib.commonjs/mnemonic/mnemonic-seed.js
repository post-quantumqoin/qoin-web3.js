"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.mnemonicToSeed = void 0;
const index_js_1 = require("../utils/index.js");
const mnemonic_js_1 = require("../wallet/mnemonic.js");
function mnemonicToSeed(phrase, passphrase) {
    return (0, index_js_1.getBytes)(mnemonic_js_1.Mnemonic.fromPhrase(phrase, passphrase || "").computeSeed());
}
exports.mnemonicToSeed = mnemonicToSeed;
//# sourceMappingURL=mnemonic-seed.js.map