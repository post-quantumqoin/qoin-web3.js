/**
 *  A fundamental building block of Ethereum is the underlying
 *  cryptographic primitives.
 *
 *  @_section: api/crypto:Cryptographic Functions   [about-crypto]
 */

null

// We import all these so we can export lock()
import { computeHmac } from "./hmac.js";
import { keccak256 } from "./keccak.js";
import { ripemd160 } from "./ripemd160.js";
import { pbkdf2 } from "./pbkdf2.js";
import { randomBytes } from "./random.js";
import { scrypt, scryptSync } from "./scrypt.js";
import { sha256, sha512 } from "./sha2.js";

export {
    computeHmac,

    randomBytes,

    keccak256,
    ripemd160,
    sha256, sha512,

    pbkdf2,
    scrypt, scryptSync
};

export { SigningKey } from "./signing-key.js";
export { Signature } from "./signature.js";
export { getPqcAlgorithmById, getPqcAlgorithmInfo, isPqcAlgorithm, QOIN_DEFAULT_PQC_ALGORITHM } from "./pqc-algorithm.js";
export { copyKeyReference } from "./key-reference.js";
export {
    createPqcCertificate, createPqcCertPubkey, getPqcCertKeyType,
    serializePqcCertificate, serializePqcCertPubkey
} from "./pqc-certificate.js";
export {
    InvalidPqcPrivateKeyError, InvalidPqcSeedError, PqcKeyNotFoundError,
    QoinCryptoError, UnsupportedPqcAlgorithmError
} from "./crypto-errors.js";
export type { PqcAlgorithm, PqcAlgorithmInfo, PqcSignatureType } from "./pqc-algorithm.js";
export type { PqcKeyReference } from "./key-reference.js";
export type { PqcKeyPairResult, PqcCryptoProvider } from "./pqc-crypto-provider.js";
export type { PQCCert, PqcCertKeyType, PqcCertPubkey, PqcKeypair } from "./pqc-certificate.js";

/**
 *  Once called, prevents any future change to the underlying cryptographic
 *  primitives using the ``.register`` feature for hooks.
 */
function lock(): void {
    computeHmac.lock();
    keccak256.lock();
    pbkdf2.lock();
    randomBytes.lock();
    ripemd160.lock();
    scrypt.lock();
    scryptSync.lock();
    sha256.lock();
    sha512.lock();
    randomBytes.lock();
}

export { lock };

/////////////////////////////
// Types

export type { ProgressCallback } from "./scrypt.js";

export type { SignatureLike } from "./signature.js";
