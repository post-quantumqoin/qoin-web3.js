"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validateEntropy = exports.getEntropyLength = void 0;
function getEntropyLength(words) {
    return (words / 3) * 4;
}
exports.getEntropyLength = getEntropyLength;
function validateEntropy(entropy) {
    if (entropy.length < 16 || entropy.length > 32 || (entropy.length % 4) !== 0) {
        throw new TypeError("entropy must contain 16, 20, 24, 28 or 32 bytes");
    }
}
exports.validateEntropy = validateEntropy;
//# sourceMappingURL=entropy.js.map