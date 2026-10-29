"use strict";
/**
 *  A fundamental building block of Ethereum is the underlying
 *  cryptographic primitives.
 *
 *  @_section: api/crypto:Cryptographic Functions   [about-crypto]
 */
Object.defineProperty(exports, "__esModule", { value: true });
exports.lock = exports.UnsupportedPqcAlgorithmError = exports.QoinCryptoError = exports.PqcKeyNotFoundError = exports.InvalidPqcSeedError = exports.InvalidPqcPrivateKeyError = exports.serializePqcCertPubkey = exports.serializePqcCertificate = exports.PqcAddressScheme = exports.sortPqcAlgorithms = exports.isSamePqcCertificate = exports.getPqcCertKeyType = exports.getPqcCertificateHash = exports.createPqcCertPubkey = exports.createPqcCertificate = exports.copyPqcCertificate = exports.comparePqcAlgorithms = exports.copyKeyReference = exports.QOIN_DEFAULT_PQC_ALGORITHM = exports.isPqcAlgorithm = exports.getPqcAlgorithmInfo = exports.getPqcAlgorithmById = exports.getPqcDelegatedAddress = exports.serializePqcSignatureEnvelope = exports.SignatureType = exports.getPqcAlgorithmSignatureType = exports.Signature = exports.SigningKey = exports.scryptSync = exports.scrypt = exports.pbkdf2 = exports.sha512 = exports.sha256 = exports.ripemd160 = exports.keccak256 = exports.randomBytes = exports.computeHmac = void 0;
null;
// We import all these so we can export lock()
const hmac_js_1 = require("./hmac.js");
Object.defineProperty(exports, "computeHmac", { enumerable: true, get: function () { return hmac_js_1.computeHmac; } });
const keccak_js_1 = require("./keccak.js");
Object.defineProperty(exports, "keccak256", { enumerable: true, get: function () { return keccak_js_1.keccak256; } });
const ripemd160_js_1 = require("./ripemd160.js");
Object.defineProperty(exports, "ripemd160", { enumerable: true, get: function () { return ripemd160_js_1.ripemd160; } });
const pbkdf2_js_1 = require("./pbkdf2.js");
Object.defineProperty(exports, "pbkdf2", { enumerable: true, get: function () { return pbkdf2_js_1.pbkdf2; } });
const random_js_1 = require("./random.js");
Object.defineProperty(exports, "randomBytes", { enumerable: true, get: function () { return random_js_1.randomBytes; } });
const scrypt_js_1 = require("./scrypt.js");
Object.defineProperty(exports, "scrypt", { enumerable: true, get: function () { return scrypt_js_1.scrypt; } });
Object.defineProperty(exports, "scryptSync", { enumerable: true, get: function () { return scrypt_js_1.scryptSync; } });
const sha2_js_1 = require("./sha2.js");
Object.defineProperty(exports, "sha256", { enumerable: true, get: function () { return sha2_js_1.sha256; } });
Object.defineProperty(exports, "sha512", { enumerable: true, get: function () { return sha2_js_1.sha512; } });
var signing_key_js_1 = require("./signing-key.js");
Object.defineProperty(exports, "SigningKey", { enumerable: true, get: function () { return signing_key_js_1.SigningKey; } });
var signature_js_1 = require("./signature.js");
Object.defineProperty(exports, "Signature", { enumerable: true, get: function () { return signature_js_1.Signature; } });
var pqc_signature_types_js_1 = require("./pqc-signature-types.js");
Object.defineProperty(exports, "getPqcAlgorithmSignatureType", { enumerable: true, get: function () { return pqc_signature_types_js_1.getPqcAlgorithmSignatureType; } });
Object.defineProperty(exports, "SignatureType", { enumerable: true, get: function () { return pqc_signature_types_js_1.SignatureType; } });
var pqc_signature_codec_js_1 = require("./pqc-signature-codec.js");
Object.defineProperty(exports, "serializePqcSignatureEnvelope", { enumerable: true, get: function () { return pqc_signature_codec_js_1.serializePqcSignatureEnvelope; } });
var pqc_address_js_1 = require("./pqc-address.js");
Object.defineProperty(exports, "getPqcDelegatedAddress", { enumerable: true, get: function () { return pqc_address_js_1.getPqcDelegatedAddress; } });
var pqc_algorithm_js_1 = require("./pqc-algorithm.js");
Object.defineProperty(exports, "getPqcAlgorithmById", { enumerable: true, get: function () { return pqc_algorithm_js_1.getPqcAlgorithmById; } });
Object.defineProperty(exports, "getPqcAlgorithmInfo", { enumerable: true, get: function () { return pqc_algorithm_js_1.getPqcAlgorithmInfo; } });
Object.defineProperty(exports, "isPqcAlgorithm", { enumerable: true, get: function () { return pqc_algorithm_js_1.isPqcAlgorithm; } });
Object.defineProperty(exports, "QOIN_DEFAULT_PQC_ALGORITHM", { enumerable: true, get: function () { return pqc_algorithm_js_1.QOIN_DEFAULT_PQC_ALGORITHM; } });
var key_reference_js_1 = require("./key-reference.js");
Object.defineProperty(exports, "copyKeyReference", { enumerable: true, get: function () { return key_reference_js_1.copyKeyReference; } });
var pqc_certificate_js_1 = require("./pqc-certificate.js");
Object.defineProperty(exports, "comparePqcAlgorithms", { enumerable: true, get: function () { return pqc_certificate_js_1.comparePqcAlgorithms; } });
Object.defineProperty(exports, "copyPqcCertificate", { enumerable: true, get: function () { return pqc_certificate_js_1.copyPqcCertificate; } });
Object.defineProperty(exports, "createPqcCertificate", { enumerable: true, get: function () { return pqc_certificate_js_1.createPqcCertificate; } });
Object.defineProperty(exports, "createPqcCertPubkey", { enumerable: true, get: function () { return pqc_certificate_js_1.createPqcCertPubkey; } });
Object.defineProperty(exports, "getPqcCertificateHash", { enumerable: true, get: function () { return pqc_certificate_js_1.getPqcCertificateHash; } });
Object.defineProperty(exports, "getPqcCertKeyType", { enumerable: true, get: function () { return pqc_certificate_js_1.getPqcCertKeyType; } });
Object.defineProperty(exports, "isSamePqcCertificate", { enumerable: true, get: function () { return pqc_certificate_js_1.isSamePqcCertificate; } });
Object.defineProperty(exports, "sortPqcAlgorithms", { enumerable: true, get: function () { return pqc_certificate_js_1.sortPqcAlgorithms; } });
Object.defineProperty(exports, "PqcAddressScheme", { enumerable: true, get: function () { return pqc_certificate_js_1.PqcAddressScheme; } });
Object.defineProperty(exports, "serializePqcCertificate", { enumerable: true, get: function () { return pqc_certificate_js_1.serializePqcCertificate; } });
Object.defineProperty(exports, "serializePqcCertPubkey", { enumerable: true, get: function () { return pqc_certificate_js_1.serializePqcCertPubkey; } });
var crypto_errors_js_1 = require("./crypto-errors.js");
Object.defineProperty(exports, "InvalidPqcPrivateKeyError", { enumerable: true, get: function () { return crypto_errors_js_1.InvalidPqcPrivateKeyError; } });
Object.defineProperty(exports, "InvalidPqcSeedError", { enumerable: true, get: function () { return crypto_errors_js_1.InvalidPqcSeedError; } });
Object.defineProperty(exports, "PqcKeyNotFoundError", { enumerable: true, get: function () { return crypto_errors_js_1.PqcKeyNotFoundError; } });
Object.defineProperty(exports, "QoinCryptoError", { enumerable: true, get: function () { return crypto_errors_js_1.QoinCryptoError; } });
Object.defineProperty(exports, "UnsupportedPqcAlgorithmError", { enumerable: true, get: function () { return crypto_errors_js_1.UnsupportedPqcAlgorithmError; } });
/**
 *  Once called, prevents any future change to the underlying cryptographic
 *  primitives using the ``.register`` feature for hooks.
 */
function lock() {
    hmac_js_1.computeHmac.lock();
    keccak_js_1.keccak256.lock();
    pbkdf2_js_1.pbkdf2.lock();
    random_js_1.randomBytes.lock();
    ripemd160_js_1.ripemd160.lock();
    scrypt_js_1.scrypt.lock();
    scrypt_js_1.scryptSync.lock();
    sha2_js_1.sha256.lock();
    sha2_js_1.sha512.lock();
    random_js_1.randomBytes.lock();
}
exports.lock = lock;
//# sourceMappingURL=index.js.map