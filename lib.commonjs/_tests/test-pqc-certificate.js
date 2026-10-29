"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const tslib_1 = require("tslib");
const assert_1 = tslib_1.__importDefault(require("assert"));
const index_js_1 = require("../index.js");
function toHex(value) {
    return Buffer.from(value).toString("hex");
}
describe("Qoin PQC certificate serialization", function () {
    it("matches qoin-shor PqcCertPubkey MarshalCBOR", function () {
        const value = (0, index_js_1.createPqcCertPubkey)("Falcon512", Uint8Array.of(1, 2, 3));
        assert_1.default.equal(toHex((0, index_js_1.serializePqcCertPubkey)(value)), "826966616c636f6e35313243010203");
        assert_1.default.equal((0, index_js_1.getPqcDelegatedAddress)(value), "0x721d703bfc653949b20bb82ef50f8001dc7652ab");
    });
    it("sorts certificate keys by their qoin-shor wire type", function () {
        const keyRef = { type: "wasm", handle: "test-key" };
        const keypairs = [
            { algorithm: "Falcon512", publicKey: Uint8Array.of(1), keyRef },
            { algorithm: "Dilithium3", publicKey: Uint8Array.of(2), keyRef }
        ];
        const certificate = (0, index_js_1.createPqcCertificate)(keypairs);
        assert_1.default.equal(certificate.version, index_js_1.PqcAddressScheme.CanonicalCBOR);
        assert_1.default.deepEqual(certificate.publicKeys.map((entry) => entry.type), ["dilithium3", "falcon512"]);
        assert_1.default.equal(toHex((0, index_js_1.serializePqcCertificate)(certificate)), "8282826a64696c69746869756d334102826966616c636f6e353132410101");
    });
    it("rejects legacy Version 0 certificates", function () {
        const legacy = {
            publicKeys: [(0, index_js_1.createPqcCertPubkey)("Falcon512", Uint8Array.of(1, 2, 3))],
            version: 0
        };
        assert_1.default.throws(() => (0, index_js_1.serializePqcCertificate)(legacy), /unsupported PQC certificate version: 0/);
    });
});
//# sourceMappingURL=test-pqc-certificate.js.map