import assert from "assert";
import {
    createPqcCertPubkey, createPqcCertificate,
    getPqcDelegatedAddress, PqcAddressScheme,
    serializePqcCertificate, serializePqcCertPubkey
} from "../index.js";

import type { PqcKeypair } from "../index.js";

function toHex(value: Uint8Array): string {
    return Buffer.from(value).toString("hex");
}

describe("Qoin PQC certificate serialization", function() {
    it("matches qoin-shor PqcCertPubkey MarshalCBOR", function() {
        const value = createPqcCertPubkey("Falcon512", Uint8Array.of(1, 2, 3));
        assert.equal(toHex(serializePqcCertPubkey(value)), "826966616c636f6e35313243010203");
        assert.equal(getPqcDelegatedAddress(value), "0x721d703bfc653949b20bb82ef50f8001dc7652ab");
    });

    it("sorts certificate keys by their qoin-shor wire type", function() {
        const keyRef = { type: "wasm" as const, handle: "test-key" };
        const keypairs: Array<PqcKeypair> = [
            { algorithm: "Falcon512", publicKey: Uint8Array.of(1), keyRef },
            { algorithm: "Dilithium3", publicKey: Uint8Array.of(2), keyRef }
        ];
        const certificate = createPqcCertificate(keypairs);

        assert.equal(certificate.version, PqcAddressScheme.CanonicalCBOR);
        assert.deepEqual(certificate.publicKeys.map((entry) => entry.type), [ "dilithium3", "falcon512" ]);
        assert.equal(
            toHex(serializePqcCertificate(certificate)),
            "8282826a64696c69746869756d334102826966616c636f6e353132410101"
        );
    });

    it("rejects legacy Version 0 certificates", function() {
        const legacy = {
            publicKeys: [ createPqcCertPubkey("Falcon512", Uint8Array.of(1, 2, 3)) ],
            version: 0
        };
        assert.throws(
            () => serializePqcCertificate(legacy as never),
            /unsupported PQC certificate version: 0/
        );
    });
});
