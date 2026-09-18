import assert from "assert";
import {
    createPqcCertPubkey, createPqcCertificate,
    serializePqcCertificate, serializePqcCertPubkey
} from "../index.js";

import type { PqcKeypair } from "../index.js";

function toHex(value: Uint8Array): string {
    return Buffer.from(value).toString("hex");
}

describe("Qoin PQC certificate serialization", function() {
    it("matches qoin-shor PqcCertPubkey MarshalCBOR", function() {
        const value = createPqcCertPubkey("Falcon512", Uint8Array.of(1, 2, 3));
        assert.equal(toHex(serializePqcCertPubkey(value)), "816966616c636f6e35313243010203");
    });

    it("sorts certificate keys by their qoin-shor wire type", function() {
        const keyRef = { type: "wasm" as const, handle: "test-key" };
        const keypairs: Array<PqcKeypair> = [
            { version: 0, algorithm: "Falcon512", publicKey: Uint8Array.of(1), keyRef },
            { version: 0, algorithm: "Dilithium3", publicKey: Uint8Array.of(2), keyRef }
        ];
        const certificate = createPqcCertificate(keypairs);

        assert.deepEqual(certificate.publicKeys.map((entry) => entry.type), [ "dilithium3", "falcon512" ]);
        assert.equal(
            toHex(serializePqcCertificate(certificate)),
            "84816a64696c69746869756d334102816966616c636f6e353132410100"
        );
    });
});
