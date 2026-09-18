"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.decodePqcPrivateKey = exports.encodePqcPrivateKey = exports.validatePqcPrivateKey = void 0;
const index_js_1 = require("../crypto/index.js");
const pqc_algorithm_js_1 = require("../crypto/pqc-algorithm.js");
const index_js_2 = require("../utils/index.js");
const Prefix = "qoin-pqc-private";
const Version = 1;
function checksum(payload) {
    return (0, index_js_1.sha256)((0, index_js_2.toUtf8Bytes)(payload)).substring(2, 10);
}
function validatePqcPrivateKey(value) {
    if (value.version !== Version) {
        throw new TypeError(`unsupported private-key version: ${value.version}`);
    }
    const expected = (0, pqc_algorithm_js_1.getPqcAlgorithmInfo)(value.algorithm).privateKeyLength;
    if (value.privateKey.length !== expected) {
        throw new TypeError(`invalid ${value.algorithm} private key length`);
    }
}
exports.validatePqcPrivateKey = validatePqcPrivateKey;
function encodePqcPrivateKey(value) {
    validatePqcPrivateKey(value);
    const payload = `${Prefix}:v${value.version}:${value.algorithm}:${(0, index_js_2.hexlify)(value.privateKey).substring(2)}`;
    return `${payload}:${checksum(payload)}`;
}
exports.encodePqcPrivateKey = encodePqcPrivateKey;
function decodePqcPrivateKey(encoded) {
    const parts = encoded.split(":");
    if (parts.length !== 5 || parts[0] !== Prefix || !parts[1].match(/^v\d+$/)) {
        throw new TypeError("invalid Qoin PQC private-key encoding");
    }
    const payload = parts.slice(0, 4).join(":");
    if (checksum(payload) !== parts[4].toLowerCase()) {
        throw new TypeError("invalid Qoin PQC private-key checksum");
    }
    const algorithm = parts[2];
    if (!(0, pqc_algorithm_js_1.isPqcAlgorithm)(algorithm)) {
        throw new TypeError(`unsupported PQC algorithm: ${algorithm}`);
    }
    const result = {
        version: Number(parts[1].substring(1)), algorithm, privateKey: (0, index_js_2.getBytes)(`0x${parts[3]}`)
    };
    validatePqcPrivateKey(result);
    return result;
}
exports.decodePqcPrivateKey = decodePqcPrivateKey;
//# sourceMappingURL=pqc-private-key-codec.js.map