import { sha256 } from "../crypto/index.js";
import { getPqcAlgorithmInfo, isPqcAlgorithm } from "../crypto/pqc-algorithm.js";
import { getBytes, hexlify, toUtf8Bytes } from "../utils/index.js";
const Prefix = "qoin-pqc-private";
const Version = 1;
function checksum(payload) {
    return sha256(toUtf8Bytes(payload)).substring(2, 10);
}
export function validatePqcPrivateKey(value) {
    if (value.version !== Version) {
        throw new TypeError(`unsupported private-key version: ${value.version}`);
    }
    const expected = getPqcAlgorithmInfo(value.algorithm).privateKeyLength;
    if (value.privateKey.length !== expected) {
        throw new TypeError(`invalid ${value.algorithm} private key length`);
    }
}
export function encodePqcPrivateKey(value) {
    validatePqcPrivateKey(value);
    const payload = `${Prefix}:v${value.version}:${value.algorithm}:${hexlify(value.privateKey).substring(2)}`;
    return `${payload}:${checksum(payload)}`;
}
export function decodePqcPrivateKey(encoded) {
    const parts = encoded.split(":");
    if (parts.length !== 5 || parts[0] !== Prefix || !parts[1].match(/^v\d+$/)) {
        throw new TypeError("invalid Qoin PQC private-key encoding");
    }
    const payload = parts.slice(0, 4).join(":");
    if (checksum(payload) !== parts[4].toLowerCase()) {
        throw new TypeError("invalid Qoin PQC private-key checksum");
    }
    const algorithm = parts[2];
    if (!isPqcAlgorithm(algorithm)) {
        throw new TypeError(`unsupported PQC algorithm: ${algorithm}`);
    }
    const result = {
        version: Number(parts[1].substring(1)), algorithm, privateKey: getBytes(`0x${parts[3]}`)
    };
    validatePqcPrivateKey(result);
    return result;
}
//# sourceMappingURL=pqc-private-key-codec.js.map