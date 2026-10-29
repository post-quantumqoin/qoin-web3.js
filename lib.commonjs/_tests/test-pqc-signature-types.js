"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const tslib_1 = require("tslib");
const assert_1 = tslib_1.__importDefault(require("assert"));
const index_js_1 = require("../index.js");
describe("PQC signature types", function () {
    it("matches core-types SigType identifiers", function () {
        assert_1.default.deepEqual([
            index_js_1.SignatureType.Secp256k1,
            index_js_1.SignatureType.BLS,
            index_js_1.SignatureType.Delegated,
            index_js_1.SignatureType.MultiPqc,
            index_js_1.SignatureType.Falcon512,
            index_js_1.SignatureType.Falcon1024,
            index_js_1.SignatureType.Dilithium3,
            index_js_1.SignatureType.Dilithium5
        ], [1, 2, 3, 4, 5, 6, 7, 8]);
    });
    it("uses the same core-types ID in algorithm metadata and signature envelopes", function () {
        const algorithms = [
            "Falcon512", "Falcon1024", "Dilithium3", "Dilithium5"
        ];
        for (const algorithm of algorithms) {
            assert_1.default.equal((0, index_js_1.getPqcAlgorithmInfo)(algorithm).id, (0, index_js_1.getPqcAlgorithmSignatureType)(algorithm));
        }
    });
    it("represents a multi-PQC signature envelope", function () {
        const pqcCert = {
            publicKeys: [{
                    type: "falcon512",
                    publicKey: Uint8Array.of(4, 5, 6)
                }],
            version: index_js_1.PqcAddressScheme.CanonicalCBOR
        };
        const envelope = {
            type: index_js_1.SignatureType.MultiPqc,
            data: new Uint8Array(),
            pqcSignatures: [{
                    type: index_js_1.SignatureType.Falcon512,
                    data: Uint8Array.of(1, 2, 3)
                }],
            pqcCert
        };
        assert_1.default.equal(envelope.type, index_js_1.SignatureType.MultiPqc);
        assert_1.default.equal(envelope.data.length, 0);
        assert_1.default.equal(envelope.pqcSignatures[0].type, index_js_1.SignatureType.Falcon512);
        assert_1.default.equal(envelope.pqcCert.publicKeys[0].type, "falcon512");
    });
});
//# sourceMappingURL=test-pqc-signature-types.js.map