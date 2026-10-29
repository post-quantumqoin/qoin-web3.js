"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizeMnemonicPhrase = exports.normalizeNfkd = void 0;
function normalizeNfkd(value) {
    if (typeof (value.normalize) !== "function") {
        throw new Error("NFKD normalization is unavailable");
    }
    return value.normalize("NFKD");
}
exports.normalizeNfkd = normalizeNfkd;
function normalizeMnemonicPhrase(value) {
    return normalizeNfkd(value).trim().toLowerCase().split(/\s+/g).join(" ");
}
exports.normalizeMnemonicPhrase = normalizeMnemonicPhrase;
//# sourceMappingURL=normalize.js.map