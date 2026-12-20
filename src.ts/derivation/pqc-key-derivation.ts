import { computeHmac } from "../crypto/index.js";
import { getPqcAlgorithmInfo } from "../crypto/pqc-algorithm.js";
import { getBytes, toUtf8Bytes } from "../utils/index.js";
import { zeroize } from "../utils/zeroize.js";
import { QOIN_PQC_DERIVATION_DOMAIN, QOIN_PQC_DERIVATION_VERSION } from "./derivation-version.js";
import { derivePqcNodeFromPath } from "./pqc-hd-node.js";

import type { PqcAlgorithm } from "../crypto/pqc-algorithm.js";

export interface PqcKeyDerivationOptions {
    readonly masterSeed: Uint8Array;
    readonly algorithm: PqcAlgorithm;
    readonly networkId: number;
    readonly path: string;
    readonly version?: number;
}

const AccountSeedExpansionLabel = "QOIN-PQC-ACCOUNT-KEY-SEED";
const HmacSha512Length = 64;

function concatBytes(values: ReadonlyArray<Uint8Array>): Uint8Array {
    const length = values.reduce((total, value) => total + value.length, 0);
    const result = new Uint8Array(length);
    let offset = 0;
    for (const value of values) {
        result.set(value, offset);
        offset += value.length;
    }
    return result;
}

function uint32(value: number): Uint8Array {
    if (!Number.isSafeInteger(value) || value < 0 || value > 0xffffffff) {
        throw new TypeError("value exceeds uint32");
    }
    return new Uint8Array([ value >>> 24, value >>> 16, value >>> 8, value ]);
}

function expandAccountSeed(options: {
    readonly nodeSeed: Uint8Array;
    readonly chainCode: Uint8Array;
    readonly algorithm: PqcAlgorithm;
    readonly networkId: number;
    readonly version: number;
    readonly seedLength: number;
}): Uint8Array {
    if (options.seedLength > HmacSha512Length) {
        throw new TypeError(`PQC algorithm seed length exceeds ${ HmacSha512Length } bytes`);
    }

    const algorithm = getPqcAlgorithmInfo(options.algorithm);
    const context = concatBytes([
        toUtf8Bytes(AccountSeedExpansionLabel), new Uint8Array([ 0 ]),
        toUtf8Bytes(QOIN_PQC_DERIVATION_DOMAIN), new Uint8Array([ 0 ]),
        uint32(options.version), uint32(algorithm.id), uint32(options.networkId),
        options.nodeSeed
    ]);
    const expanded = getBytes(computeHmac("sha512", options.chainCode, context));
    try {
        return expanded.slice(0, options.seedLength);
    } finally {
        zeroize(context);
        zeroize(expanded);
    }
}

export function derivePqcAccountSeed(options: PqcKeyDerivationOptions): Uint8Array {
    if (options.masterSeed.length < 32) { throw new TypeError("master seed must contain at least 32 bytes"); }
    const version = options.version == null ? QOIN_PQC_DERIVATION_VERSION : options.version;
    if (version !== QOIN_PQC_DERIVATION_VERSION) {
        throw new TypeError(`unsupported PQC derivation version: ${ version }`);
    }

    const node = derivePqcNodeFromPath({ ...options, version });
    try {
        const seedLength = getPqcAlgorithmInfo(options.algorithm).seedLength;
        // Keep existing 32-byte algorithm outputs byte-for-byte compatible.
        if (seedLength <= node.seed.length) { return node.seed.slice(0, seedLength); }

        // Falcon requires a 48-byte deterministic input. Expand the 32-byte HD
        // node seed with its chain code and a fully domain-separated context;
        // never pad, repeat bytes or append fresh randomness.
        return expandAccountSeed({
            nodeSeed: node.seed, chainCode: node.chainCode,
            algorithm: options.algorithm, networkId: options.networkId,
            version, seedLength
        });
    } finally {
        zeroize(node.seed);
        zeroize(node.chainCode);
    }
}
