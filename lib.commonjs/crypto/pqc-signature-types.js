"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getPqcAlgorithmSignatureType = exports.SignatureType = void 0;
/**
 * Signature type identifiers defined by core-types SigType.
 */
var SignatureType;
(function (SignatureType) {
    SignatureType[SignatureType["Secp256k1"] = 1] = "Secp256k1";
    SignatureType[SignatureType["BLS"] = 2] = "BLS";
    // Outer transaction signature types.
    SignatureType[SignatureType["Delegated"] = 3] = "Delegated";
    SignatureType[SignatureType["MultiPqc"] = 4] = "MultiPqc";
    // Inner PQC algorithm signature types.
    SignatureType[SignatureType["Falcon512"] = 5] = "Falcon512";
    SignatureType[SignatureType["Falcon1024"] = 6] = "Falcon1024";
    SignatureType[SignatureType["Dilithium3"] = 7] = "Dilithium3";
    SignatureType[SignatureType["Dilithium5"] = 8] = "Dilithium5";
})(SignatureType = exports.SignatureType || (exports.SignatureType = {}));
function getPqcAlgorithmSignatureType(algorithm) {
    switch (algorithm) {
        case "Falcon512": return SignatureType.Falcon512;
        case "Falcon1024": return SignatureType.Falcon1024;
        case "Dilithium3": return SignatureType.Dilithium3;
        case "Dilithium5": return SignatureType.Dilithium5;
    }
}
exports.getPqcAlgorithmSignatureType = getPqcAlgorithmSignatureType;
//# sourceMappingURL=pqc-signature-types.js.map