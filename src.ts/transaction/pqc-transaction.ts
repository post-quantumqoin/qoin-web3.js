import { getAddress } from "../address/index.js";
import { serializePqcSignatureEnvelope } from "../crypto/pqc-signature-codec.js";
import { SignatureType } from "../crypto/pqc-signature-types.js";
import {
    concat, encodeRlp, getBigInt, getBytes, hexlify, stripZerosLeft, toBeHex
} from "../utils/index.js";

import type { TransactionRequest } from "../providers/provider.js";
import type { SignatureEnvelope } from "../crypto/pqc-signature-types.js";
import type { BigNumberish } from "../utils/index.js";

export interface PqcTransactionContext {
    readonly address: string;
    readonly chainId: bigint;
}

function requireValue<T>(value: null | undefined | T, name: string): T {
    if (value == null) { throw new TypeError(`missing populated transaction field: ${ name }`); }
    return value;
}

function encodeQuantity(value: BigNumberish, name: string): string {
    const result = getBigInt(value, name);
    if (result < 0n) { throw new TypeError(`${ name } cannot be negative`); }
    return result === 0n ? "0x": stripZerosLeft(toBeHex(result));
}

function getUnsignedFields(tx: TransactionRequest, context: PqcTransactionContext): Array<any> {
    if (tx.type != null && tx.type !== 2) { throw new TypeError("Qoin PQC transaction only supports type 2"); }
    if (tx.gasPrice != null) { throw new TypeError("gasPrice is not supported; use EIP-1559 fee fields"); }
    if (tx.accessList != null && (!Array.isArray(tx.accessList) || tx.accessList.length !== 0)) {
        throw new TypeError("Qoin currently requires an empty accessList");
    }
    if (tx.authorizationList != null || tx.blobs != null || tx.blobVersionedHashes != null || tx.maxFeePerBlobGas != null) {
        throw new TypeError("EIP-4844 and EIP-7702 fields are not supported by Qoin PQC transactions");
    }

    const chainId = getBigInt(requireValue(tx.chainId, "chainId"), "chainId");
    if (chainId !== context.chainId) {
        throw new TypeError(`transaction chainId ${ chainId } does not match account chainId ${ context.chainId }`);
    }

    if (tx.from != null) {
        if (typeof(tx.from) !== "string") { throw new TypeError("transaction from must already be resolved"); }
        if (getAddress(tx.from) !== getAddress(context.address)) { throw new TypeError("transaction from address mismatch"); }
    }

    let to = "0x";
    if (tx.to != null) {
        if (typeof(tx.to) !== "string") { throw new TypeError("transaction to must already be resolved"); }
        to = getAddress(tx.to);
    }

    const maxPriorityFeePerGas = getBigInt(requireValue(tx.maxPriorityFeePerGas, "maxPriorityFeePerGas"));
    const maxFeePerGas = getBigInt(requireValue(tx.maxFeePerGas, "maxFeePerGas"));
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
        hexlify(getBytes(tx.data ?? "0x")),
        []
    ];
}

/** Encodes the exact unsigned bytes signed by qoin-shor delegated accounts. */
export function encodeUnsignedPqcTransaction(
    tx: TransactionRequest,
    context: PqcTransactionContext
): string {
    return concat([ "0x02", encodeRlp(getUnsignedFields(tx, context)) ]);
}

export function getPqcTransactionSigningBytes(
    tx: TransactionRequest,
    context: PqcTransactionContext
): Uint8Array {
    return getBytes(encodeUnsignedPqcTransaction(tx, context));
}

/** Combines populated transaction fields with an already-created PQC signature envelope. */
export function encodeSignedPqcTransaction(
    tx: TransactionRequest,
    signature: SignatureEnvelope,
    context: PqcTransactionContext
): string {
    if (signature.type !== SignatureType.Delegated) {
        throw new TypeError("delegated transaction requires SigTypeDelegated");
    }
    const unsignedFields = getUnsignedFields(tx, context);
    const signatureCbor = serializePqcSignatureEnvelope(signature);
    return concat([ "0x02", encodeRlp([ ...unsignedFields, hexlify(signatureCbor) ]) ]);
}
