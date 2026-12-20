export function getMnemonicEntropyLength(words) {
    switch (words) {
        case 12: return 16;
        case 24: return 32;
    }
}
export function validateMnemonicEntropy(entropy) {
    if (entropy.length !== 16 && entropy.length !== 32) {
        throw new TypeError("mnemonic entropy must contain 16 or 32 bytes");
    }
}
//# sourceMappingURL=mnemonic-entropy.js.map