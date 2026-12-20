export function normalizeNfkd(value) {
    if (typeof (value.normalize) !== "function") {
        throw new Error("NFKD normalization is unavailable");
    }
    return value.normalize("NFKD");
}
export function normalizeMnemonicPhrase(value) {
    return normalizeNfkd(value).trim().toLowerCase().split(/\s+/g).join(" ");
}
//# sourceMappingURL=normalize.js.map