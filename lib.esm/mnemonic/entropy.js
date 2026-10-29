export function getEntropyLength(words) {
    return (words / 3) * 4;
}
export function validateEntropy(entropy) {
    if (entropy.length < 16 || entropy.length > 32 || (entropy.length % 4) !== 0) {
        throw new TypeError("entropy must contain 16, 20, 24, 28 or 32 bytes");
    }
}
//# sourceMappingURL=entropy.js.map