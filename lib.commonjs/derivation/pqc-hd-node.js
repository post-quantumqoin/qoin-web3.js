"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.derivePqcNodeFromPath = exports.derivePqcChildNode = exports.derivePqcMasterNode = void 0;
const index_js_1 = require("../crypto/index.js");
const pqc_algorithm_js_1 = require("../crypto/pqc-algorithm.js");
const index_js_2 = require("../utils/index.js");
const zeroize_js_1 = require("../utils/zeroize.js");
const derivation_path_js_1 = require("./derivation-path.js");
const derivation_version_js_1 = require("./derivation-version.js");
const HardenedOffset = 0x80000000;
const MaxNormalIndex = 0x7fffffff;
const NodeSeedLength = 32;
const ChainCodeLength = 32;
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
function checkContext(algorithm, networkId, version) {
    (0, pqc_algorithm_js_1.getPqcAlgorithmInfo)(algorithm);
    uint32(networkId);
    if (version !== derivation_version_js_1.QOIN_PQC_DERIVATION_VERSION) {
        throw new TypeError(`unsupported PQC HD node derivation version: ${version}`);
    }
}
function getContext(algorithm, networkId, version) {
    return concatBytes([
        (0, index_js_2.toUtf8Bytes)(derivation_version_js_1.QOIN_PQC_DERIVATION_DOMAIN), new Uint8Array([0]),
        uint32(version), uint32((0, pqc_algorithm_js_1.getPqcAlgorithmInfo)(algorithm).id), uint32(networkId)
    ]);
}
function getFingerprint(node) {
    return (0, index_js_1.sha256)(concatBytes([node.seed, node.chainCode])).substring(0, 10);
}
function derivePqcMasterNode(options) {
    if (options.masterSeed.length < 32) {
        throw new TypeError("master seed must contain at least 32 bytes");
    }
    const version = options.version == null ? derivation_version_js_1.QOIN_PQC_DERIVATION_VERSION : options.version;
    checkContext(options.algorithm, options.networkId, version);
    const output = (0, index_js_2.getBytes)((0, index_js_1.computeHmac)("sha512", (0, index_js_2.toUtf8Bytes)(derivation_version_js_1.QOIN_PQC_DERIVATION_DOMAIN), concatBytes([
        new Uint8Array([0]), getContext(options.algorithm, options.networkId, version),
        options.masterSeed
    ])));
    try {
        return {
            seed: output.slice(0, NodeSeedLength),
            chainCode: output.slice(NodeSeedLength, NodeSeedLength + ChainCodeLength),
            depth: 0,
            index: 0,
            parentFingerprint: "0x00000000"
        };
    }
    finally {
        (0, zeroize_js_1.zeroize)(output);
    }
}
exports.derivePqcMasterNode = derivePqcMasterNode;
function derivePqcChildNode(options) {
    const version = options.version == null ? derivation_version_js_1.QOIN_PQC_DERIVATION_VERSION : options.version;
    checkContext(options.algorithm, options.networkId, version);
    if (!Number.isSafeInteger(options.index) || options.index < 0 || options.index > MaxNormalIndex) {
        throw new TypeError("PQC child index must be between 0 and 0x7fffffff");
    }
    if (options.parent.seed.length !== NodeSeedLength || options.parent.chainCode.length !== ChainCodeLength) {
        throw new TypeError("invalid PQC parent node");
    }
    if (!Number.isSafeInteger(options.parent.depth) || options.parent.depth < 0 || options.parent.depth >= 0xff) {
        throw new TypeError("PQC HD node depth exceeds 255");
    }
    const hardenedIndex = options.index + HardenedOffset;
    const output = (0, index_js_2.getBytes)((0, index_js_1.computeHmac)("sha512", options.parent.chainCode, concatBytes([
        new Uint8Array([1]), getContext(options.algorithm, options.networkId, version),
        options.parent.seed, uint32(hardenedIndex)
    ])));
    try {
        return {
            seed: output.slice(0, NodeSeedLength),
            chainCode: output.slice(NodeSeedLength, NodeSeedLength + ChainCodeLength),
            depth: options.parent.depth + 1,
            index: hardenedIndex,
            parentFingerprint: getFingerprint(options.parent)
        };
    }
    finally {
        (0, zeroize_js_1.zeroize)(output);
    }
}
exports.derivePqcChildNode = derivePqcChildNode;
function derivePqcNodeFromPath(options) {
    const path = (0, derivation_path_js_1.parsePqcPath)(options.path);
    let node = derivePqcMasterNode(options);
    for (const index of path.indexes) {
        const parent = node;
        try {
            node = derivePqcChildNode({
                parent, index, algorithm: options.algorithm,
                networkId: options.networkId, version: options.version
            });
        }
        finally {
            (0, zeroize_js_1.zeroize)(parent.seed);
            (0, zeroize_js_1.zeroize)(parent.chainCode);
        }
    }
    return node;
}
exports.derivePqcNodeFromPath = derivePqcNodeFromPath;
//# sourceMappingURL=pqc-hd-node.js.map