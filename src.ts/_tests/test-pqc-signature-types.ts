import assert from "assert";

import { getPqcAlgorithmInfo, getPqcAlgorithmSignatureType, PqcAddressScheme, SignatureType } from "../index.js";

import type { PQCCert, PqcAlgorithm, SignatureEnvelope } from "../index.js";

describe("PQC signature types", function() {
    it("matches core-types SigType identifiers", function() {
        assert.deepEqual([
            SignatureType.Secp256k1,
            SignatureType.BLS,
            SignatureType.Delegated,
            SignatureType.MultiPqc,
            SignatureType.Falcon512,
            SignatureType.Falcon1024,
            SignatureType.Dilithium3,
            SignatureType.Dilithium5
        ], [ 1, 2, 3, 4, 5, 6, 7, 8 ]);
    });

    it("uses the same core-types ID in algorithm metadata and signature envelopes", function() {
        const algorithms: ReadonlyArray<PqcAlgorithm> = [
            "Falcon512", "Falcon1024", "Dilithium3", "Dilithium5"
        ];
        for (const algorithm of algorithms) {
            assert.equal(
                getPqcAlgorithmInfo(algorithm).id,
                getPqcAlgorithmSignatureType(algorithm)
            );
        }
    });

    it("represents a multi-PQC signature envelope", function() {
        const pqcCert: PQCCert = {
            publicKeys: [ {
                type: "falcon512",
                publicKey: Uint8Array.of(4, 5, 6)
            } ],
            version: PqcAddressScheme.CanonicalCBOR
        };
        const envelope: SignatureEnvelope = {
            type: SignatureType.MultiPqc,
            data: new Uint8Array(),
            pqcSignatures: [ {
                type: SignatureType.Falcon512,
                data: Uint8Array.of(1, 2, 3)
            } ],
            pqcCert
        };

        assert.equal(envelope.type, SignatureType.MultiPqc);
        assert.equal(envelope.data.length, 0);
        assert.equal(envelope.pqcSignatures[0].type, SignatureType.Falcon512);
        assert.equal(envelope.pqcCert.publicKeys[0].type, "falcon512");
    });
});
