"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.derivePqcAccountSeed = void 0;
const index_js_1 = require("../crypto/index.js");
const pqc_algorithm_js_1 = require("../crypto/pqc-algorithm.js");
const index_js_2 = require("../utils/index.js");
const zeroize_js_1 = require("../utils/zeroize.js");
const derivation_version_js_1 = require("./derivation-version.js");
const pqc_hd_node_js_1 = require("./pqc-hd-node.js");
const AccountSeedExpansionLabel = "QOIN-PQC-ACCOUNT-KEY-SEED";
const HmacSha512Length = 64;
function concatBytes(values) {
    const length = values.reduce((total, value) => total + value.length, 0);
    const result = new Uint8Array(length);
    let offset = 0;
    for (const value of values) {
        result.set(value, offset);
        offset += value.length;
    }
    return result;
}
function uint32(value) {
    if (!Number.isSafeInteger(value) || value < 0 || value > 0xffffffff) {
        throw new TypeError("value exceeds uint32");
    }
    return new Uint8Array([value >>> 24, value >>> 16, value >>> 8, value]);
}
function expandAccountSeed(options) {
    if (options.seedLength > HmacSha512Length) {
        throw new TypeError(`PQC algorithm seed length exceeds ${HmacSha512Length} bytes`);
    }
    const algorithm = (0, pqc_algorithm_js_1.getPqcAlgorithmInfo)(options.algorithm);
    const context = concatBytes([
        (0, index_js_2.toUtf8Bytes)(AccountSeedExpansionLabel), new Uint8Array([0]),
        (0, index_js_2.toUtf8Bytes)(derivation_version_js_1.QOIN_PQC_DERIVATION_DOMAIN), new Uint8Array([0]),
        uint32(options.version), uint32(algorithm.id), uint32(options.networkId),
        options.nodeSeed
    ]);
    const expanded = (0, index_js_2.getBytes)((0, index_js_1.computeHmac)("sha512", options.chainCode, context));
    try {
        return expanded.slice(0, options.seedLength);
    }
    finally {
        (0, zeroize_js_1.zeroize)(context);
        (0, zeroize_js_1.zeroize)(expanded);
    }
}
function derivePqcAccountSeed(options) {
    if (options.masterSeed.length < 32) {
        throw new TypeError("master seed must contain at least 32 bytes");
    }
    const version = options.version == null ? derivation_version_js_1.QOIN_PQC_DERIVATION_VERSION : options.version;
    if (version !== derivation_version_js_1.QOIN_PQC_DERIVATION_VERSION) {
        throw new TypeError(`unsupported PQC derivation version: ${version}`);
    }
    const node = (0, pqc_hd_node_js_1.derivePqcNodeFromPath)({ ...options, version });
    try {
        const seedLength = (0, pqc_algorithm_js_1.getPqcAlgorithmInfo)(options.algorithm).seedLength;
        // Keep existing 32-byte algorithm outputs byte-for-byte compatible.
        if (seedLength <= node.seed.length) {
            return node.seed.slice(0, seedLength);
        }
        // Falcon requires a 48-byte deterministic input. Expand the 32-byte HD
        // node seed with its chain code and a fully domain-separated context;
        // never pad, repeat bytes or append fresh randomness.
        return expandAccountSeed({
            nodeSeed: node.seed, chainCode: node.chainCode,
            algorithm: options.algorithm, networkId: options.networkId,
            version, seedLength
        });
    }
    finally {
        (0, zeroize_js_1.zeroize)(node.seed);
        (0, zeroize_js_1.zeroize)(node.chainCode);
    }
}
exports.derivePqcAccountSeed = derivePqcAccountSeed;
//# sourceMappingURL=pqc-key-derivation.js.map