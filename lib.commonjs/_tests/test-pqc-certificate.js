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
        assert_1.default.equal(toHex((0, index_js_1.serializePqcCertPubkey)(value)), "816966616c636f6e35313243010203");
    });
    it("sorts certificate keys by their qoin-shor wire type", function () {
        const keyRef = { type: "wasm", handle: "test-key" };
        const keypairs = [
            { version: 0, algorithm: "Falcon512", publicKey: Uint8Array.of(1), keyRef },
            { version: 0, algorithm: "Dilithium3", publicKey: Uint8Array.of(2), keyRef }
        ];
        const certificate = (0, index_js_1.createPqcCertificate)(keypairs);
        assert_1.default.deepEqual(certificate.publicKeys.map((entry) => entry.type), ["dilithium3", "falcon512"]);
        assert_1.default.equal(toHex((0, index_js_1.serializePqcCertificate)(certificate)), "84816a64696c69746869756d334102816966616c636f6e353132410100");
    });
});
//# sourceMappingURL=test-pqc-certificate.js.map