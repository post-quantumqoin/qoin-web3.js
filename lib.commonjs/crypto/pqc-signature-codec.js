"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.serializePqcSignatureEnvelope = void 0;
const pqc_certificate_js_1 = require("./pqc-certificate.js");
function concatBytes(parts) {
    const length = parts.reduce((total, part) => total + part.length, 0);
    const result = new Uint8Array(length);
    let offset = 0;
    for (const part of parts) {
        result.set(part, offset);
        offset += part.length;
    }
    return result;
}
function encodeCborHeader(majorType, value) {
    if (!Number.isSafeInteger(value) || value < 0) {
        throw new TypeError("invalid CBOR value");
    }
    const prefix = majorType << 5;
    if (value < 24) {
        return Uint8Array.of(prefix | value);
    }
    if (value <= 0xff) {
        return Uint8Array.of(prefix | 24, value);
    }
    if (value <= 0xffff) {
        return Uint8Array.of(prefix | 25, value >>> 8, value & 0xff);
    }
    if (value <= 0xffffffff) {
        return Uint8Array.of(prefix | 26, Math.floor(value / 0x1000000), (value >>> 16) & 0xff, (value >>> 8) & 0xff, value & 0xff);
    }
    throw new TypeError("CBOR value is too large");
}
function encodeCborUnsigned(value) {
    return encodeCborHeader(0, value);
}
function encodeCborBytes(value) {
    if (value.length > 2097152) {
        throw new TypeError("CBOR byte string is too long");
    }
    return concatBytes([encodeCborHeader(2, value.length), value]);
}
function encodeCborText(value) {
    const bytes = new TextEncoder().encode(value);
    if (bytes.length > 8192) {
        throw new TypeError("CBOR text string is too long");
    }
    return concatBytes([encodeCborHeader(3, bytes.length), bytes]);
}
function encodeCborArray(values) {
    if (values.length > 8192) {
        throw new TypeError("CBOR array is too long");
    }
    return concatBytes([encodeCborHeader(4, values.length), ...values]);
}
/** Serializes the exact four-field core-types crypto.Signature CBOR tuple. */
function serializePqcSignatureEnvelope(signature) {
    if (signature.pqcCert.version !== pqc_certificate_js_1.PqcAddressScheme.CanonicalCBOR) {
        throw new TypeError(`unsupported PQC certificate version: ${signature.pqcCert.version}`);
    }
    const pqcSignatures = encodeCborArray(signature.pqcSignatures.map((entry) => encodeCborArray([
        encodeCborUnsigned(entry.type),
        encodeCborBytes(new Uint8Array(entry.data))
    ])));
    const publicKeys = encodeCborArray(signature.pqcCert.publicKeys.map((entry) => encodeCborArray([
        encodeCborText(entry.type),
        encodeCborBytes(new Uint8Array(entry.publicKey))
    ])));
    const certificate = encodeCborArray([
        publicKeys,
        encodeCborUnsigned(pqc_certificate_js_1.PqcAddressScheme.CanonicalCBOR)
    ]);
    return encodeCborArray([
        encodeCborUnsigned(signature.type),
        encodeCborBytes(new Uint8Array(signature.data)),
        pqcSignatures,
        certificate
    ]);
}
exports.serializePqcSignatureEnvelope = serializePqcSignatureEnvelope;
//# sourceMappingURL=pqc-signature-codec.js.map