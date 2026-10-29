"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.encodeSignedPqcTransaction = exports.getPqcTransactionSigningBytes = exports.encodeUnsignedPqcTransaction = void 0;
const index_js_1 = require("../address/index.js");
const pqc_signature_codec_js_1 = require("../crypto/pqc-signature-codec.js");
const pqc_signature_types_js_1 = require("../crypto/pqc-signature-types.js");
const index_js_2 = require("../utils/index.js");
function requireValue(value, name) {
    if (value == null) {
        throw new TypeError(`missing populated transaction field: ${name}`);
    }
    return value;
}
function encodeQuantity(value, name) {
    const result = (0, index_js_2.getBigInt)(value, name);
    if (result < 0n) {
        throw new TypeError(`${name} cannot be negative`);
    }
    return result === 0n ? "0x" : (0, index_js_2.stripZerosLeft)((0, index_js_2.toBeHex)(result));
}
function getUnsignedFields(tx, context) {
    if (tx.type != null && tx.type !== 2) {
        throw new TypeError("Qoin PQC transaction only supports type 2");
    }
    if (tx.gasPrice != null) {
        throw new TypeError("gasPrice is not supported; use EIP-1559 fee fields");
    }
    if (tx.accessList != null && (!Array.isArray(tx.accessList) || tx.accessList.length !== 0)) {
        throw new TypeError("Qoin currently requires an empty accessList");
    }
    if (tx.authorizationList != null || tx.blobs != null || tx.blobVersionedHashes != null || tx.maxFeePerBlobGas != null) {
        throw new TypeError("EIP-4844 and EIP-7702 fields are not supported by Qoin PQC transactions");
    }
    const chainId = (0, index_js_2.getBigInt)(requireValue(tx.chainId, "chainId"), "chainId");
    if (chainId !== context.chainId) {
        throw new TypeError(`transaction chainId ${chainId} does not match account chainId ${context.chainId}`);
    }
    if (tx.from != null) {
        if (typeof (tx.from) !== "string") {
            throw new TypeError("transaction from must already be resolved");
        }
        if ((0, index_js_1.getAddress)(tx.from) !== (0, index_js_1.getAddress)(context.address)) {
            throw new TypeError("transaction from address mismatch");
        }
    }
    let to = "0x";
    if (tx.to != null) {
        if (typeof (tx.to) !== "string") {
            throw new TypeError("transaction to must already be resolved");
        }
        to = (0, index_js_1.getAddress)(tx.to);
    }
    const maxPriorityFeePerGas = (0, index_js_2.getBigInt)(requireValue(tx.maxPriorityFeePerGas, "maxPriorityFeePerGas"));
    const maxFeePerGas = (0, index_js_2.getBigInt)(requireValue(tx.maxFeePerGas, "maxFeePerGas"));
    if (maxPriorityFeePerGas > maxFeePerGas) {
        throw new TypeError("maxPriorityFeePerGas exceeds maxFeePerGas");
    }
    return [
        encodeQuantity(chainId, "chainId"),
        encodeQuantity(requireValue(tx.nonce, "nonce"), "nonce"),
        encodeQuantity(maxPriorityFeePerGas, "maxPriorityFeePerGas"),
        encodeQuantity(maxFeePerGas, "maxFeePerGas"),
        encodeQuantity(requireValue(tx.gasLimit, "gasLimit"), "gasLimit"),
        to,
        encodeQuantity(tx.value ?? 0n, "value"),
        (0, index_js_2.hexlify)((0, index_js_2.getBytes)(tx.data ?? "0x")),
        []
    ];
}
/** Encodes the exact unsigned bytes signed by qoin-shor delegated accounts. */
function encodeUnsignedPqcTransaction(tx, context) {
    return (0, index_js_2.concat)(["0x02", (0, index_js_2.encodeRlp)(getUnsignedFields(tx, context))]);
}
exports.encodeUnsignedPqcTransaction = encodeUnsignedPqcTransaction;
function getPqcTransactionSigningBytes(tx, context) {
    return (0, index_js_2.getBytes)(encodeUnsignedPqcTransaction(tx, context));
}
exports.getPqcTransactionSigningBytes = getPqcTransactionSigningBytes;
/** Combines populated transaction fields with an already-created PQC signature envelope. */
function encodeSignedPqcTransaction(tx, signature, context) {
    if (signature.type !== pqc_signature_types_js_1.SignatureType.Delegated) {
        throw new TypeError("delegated transaction requires SigTypeDelegated");
    }
    const unsignedFields = getUnsignedFields(tx, context);
    const signatureCbor = (0, pqc_signature_codec_js_1.serializePqcSignatureEnvelope)(signature);
    return (0, index_js_2.concat)(["0x02", (0, index_js_2.encodeRlp)([...unsignedFields, (0, index_js_2.hexlify)(signatureCbor)])]);
}
exports.encodeSignedPqcTransaction = encodeSignedPqcTransaction;
//# sourceMappingURL=pqc-transaction.js.map