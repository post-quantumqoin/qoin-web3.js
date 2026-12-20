import { computeHmac, sha256 } from "../crypto/index.js";
import { getPqcAlgorithmInfo } from "../crypto/pqc-algorithm.js";
import { getBytes, toUtf8Bytes } from "../utils/index.js";
import { zeroize } from "../utils/zeroize.js";
import { parsePqcPath } from "./derivation-path.js";
import { QOIN_PQC_DERIVATION_DOMAIN, QOIN_PQC_DERIVATION_VERSION } from "./derivation-version.js";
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
    getPqcAlgorithmInfo(algorithm);
    uint32(networkId);
    if (version !== QOIN_PQC_DERIVATION_VERSION) {
        throw new TypeError(`unsupported PQC HD node derivation version: ${version}`);
    }
}
function getContext(algorithm, networkId, version) {
    return concatBytes([
        toUtf8Bytes(QOIN_PQC_DERIVATION_DOMAIN), new Uint8Array([0]),
        uint32(version), uint32(getPqcAlgorithmInfo(algorithm).id), uint32(networkId)
    ]);
}
function getFingerprint(node) {
    return sha256(concatBytes([node.seed, node.chainCode])).substring(0, 10);
}
export function derivePqcMasterNode(options) {
    if (options.masterSeed.length < 32) {
        throw new TypeError("master seed must contain at least 32 bytes");
    }
    const version = options.version == null ? QOIN_PQC_DERIVATION_VERSION : options.version;
    checkContext(options.algorithm, options.networkId, version);
    const output = getBytes(computeHmac("sha512", toUtf8Bytes(QOIN_PQC_DERIVATION_DOMAIN), concatBytes([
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
        zeroize(output);
    }
}
export function derivePqcChildNode(options) {
    const version = options.version == null ? QOIN_PQC_DERIVATION_VERSION : options.version;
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
    const output = getBytes(computeHmac("sha512", options.parent.chainCode, concatBytes([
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
        zeroize(output);
    }
}
export function derivePqcNodeFromPath(options) {
    const path = parsePqcPath(options.path);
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
            zeroize(parent.seed);
            zeroize(parent.chainCode);
        }
    }
    return node;
}
//# sourceMappingURL=pqc-hd-node.js.map