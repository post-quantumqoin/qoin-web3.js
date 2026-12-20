import { getBytes, hexlify } from "@post-quantumqoin/qoin-web3";
import { SignatureType } from "@post-quantumqoin/qoin-web3/crypto";

import type {
    PqcAlgorithmSignatureType, PqcCertKeyType, SignatureEnvelope
} from "@post-quantumqoin/qoin-web3/crypto";

const algorithmSignatureTypes = new Set<number>([
    SignatureType.Falcon512,
    SignatureType.Falcon1024,
    SignatureType.Dilithium3,
    SignatureType.Dilithium5
]);

const certificateKeyTypes = new Set<PqcCertKeyType>([
    "falcon512", "falcon1024", "dilithium3", "dilithium5"
]);

function requireObject(value: unknown, name: string): Record<string, unknown> {
    if (value == null || typeof(value) !== "object" || Array.isArray(value)) {
        throw new TypeError(`${ name } must be an object`);
    }
    return value as Record<string, unknown>;
}

function requireHex(value: unknown, name: string): Uint8Array {
    if (typeof(value) !== "string" || !value.match(/^0x(?:[0-9a-fA-F]{2})*$/)) {
        throw new TypeError(`${ name } must be an even-length 0x hex string`);
    }
    return getBytes(value);
}

function requireUint8(value: unknown, name: string): number {
    if (!Number.isInteger(value) || (value as number) < 0 || (value as number) > 0xff) {
        throw new TypeError(`${ name } must be an unsigned 8-bit integer`);
    }
    return value as number;
}

export function signatureEnvelopeToJson(envelope: SignatureEnvelope, pretty = true): string {
    return JSON.stringify({
        version: 1,
        type: envelope.type,
        data: hexlify(envelope.data),
        pqcSignatures: envelope.pqcSignatures.map((entry) => ({
            type: entry.type,
            data: hexlify(entry.data)
        })),
        pqcCert: {
            version: envelope.pqcCert.version,
            publicKeys: envelope.pqcCert.publicKeys.map((entry) => ({
                type: entry.type,
                publicKey: hexlify(entry.publicKey)
            }))
        }
    }, null, pretty ? 2 : 0);
}

export function signatureEnvelopeFromJson(json: string): SignatureEnvelope {
    // Some Android IMEs insert invisible C0 control characters (including
    // hard line breaks inside long hex values) into large multi-line
    // TextInput values. The exported envelope contains no human text, so all
    // C0 controls are formatting noise and can be removed before validation.
    const sanitizedJson = json.replace(/[\u0000-\u001f]/g, "");
    const root = requireObject(JSON.parse(sanitizedJson), "signature envelope");
    if (root.version !== 1) { throw new TypeError("unsupported signature JSON version"); }
    if (root.type !== SignatureType.Delegated && root.type !== SignatureType.MultiPqc) {
        throw new TypeError("invalid outer signature type");
    }
    if (!Array.isArray(root.pqcSignatures) || root.pqcSignatures.length === 0 || root.pqcSignatures.length > 4) {
        throw new TypeError("pqcSignatures must contain between 1 and 4 entries");
    }
    const certificate = requireObject(root.pqcCert, "pqcCert");
    if (!Array.isArray(certificate.publicKeys) || certificate.publicKeys.length !== root.pqcSignatures.length) {
        throw new TypeError("certificate and signature counts must match");
    }

    const pqcSignatures = root.pqcSignatures.map((value, index) => {
        const entry = requireObject(value, `pqcSignatures[${ index }]`);
        const type = requireUint8(entry.type, `pqcSignatures[${ index }].type`);
        if (!algorithmSignatureTypes.has(type)) { throw new TypeError(`invalid signature algorithm type at index ${ index }`); }
        return {
            type: type as PqcAlgorithmSignatureType,
            data: requireHex(entry.data, `pqcSignatures[${ index }].data`)
        };
    });

    const publicKeys = certificate.publicKeys.map((value, index) => {
        const entry = requireObject(value, `pqcCert.publicKeys[${ index }]`);
        if (typeof(entry.type) !== "string" || !certificateKeyTypes.has(entry.type as PqcCertKeyType)) {
            throw new TypeError(`invalid certificate key type at index ${ index }`);
        }
        return {
            type: entry.type as PqcCertKeyType,
            publicKey: requireHex(entry.publicKey, `pqcCert.publicKeys[${ index }].publicKey`)
        };
    });

    return {
        type: root.type,
        data: requireHex(root.data, "data"),
        pqcSignatures,
        pqcCert: {
            version: requireUint8(certificate.version, "pqcCert.version"),
            publicKeys
        }
    } as SignatureEnvelope;
}
