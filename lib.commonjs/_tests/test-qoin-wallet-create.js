"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const tslib_1 = require("tslib");
const assert_1 = tslib_1.__importDefault(require("assert"));
const index_js_1 = require("../index.js");
const pqc_test_utils_js_1 = require("./pqc-test-utils.js");
describe("Qoin random PQC wallet creation", function () {
    it("creates, signs and verifies with an injected backend", async function () {
        const wallet = await index_js_1.PqcWallet.createRandom({
            cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend(),
            algorithm: "Falcon512", networkId: 42, extractable: true
        });
        assert_1.default.match(wallet.address, /^0x[0-9a-f]{40}$/);
        const signature = await wallet.signMessageEnvelope("hello qoin");
        assert_1.default.equal(signature.type, index_js_1.SignatureType.Delegated);
        assert_1.default.equal(signature.pqcSignatures.length, 1);
        assert_1.default.equal(signature.pqcCert.publicKeys.length, 1);
        assert_1.default.equal(await wallet.verifyMessageEnvelope("hello qoin", signature), true);
        assert_1.default.equal(await wallet.verifyMessageEnvelope("changed", signature), false);
        assert_1.default.equal(wallet.address, (0, index_js_1.getPqcDelegatedAddress)(wallet.certificate.publicKeys[0]));
    });
    it("does not expose mutable public-key or certificate buffers", async function () {
        const wallet = await index_js_1.PqcWallet.createRandom({
            cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend(), algorithm: "Falcon512", networkId: 42
        });
        const expectedPublicKey = wallet.publicKey;
        const exposedPublicKey = wallet.publicKey;
        const exposedCertificate = wallet.certificate;
        exposedPublicKey[0] ^= 0xff;
        exposedCertificate.publicKeys[0].publicKey[0] ^= 0xff;
        assert_1.default.deepEqual(wallet.publicKey, expectedPublicKey);
        assert_1.default.notDeepEqual(exposedCertificate, wallet.certificate);
    });
    it("destroys owned key material and rejects later signing", async function () {
        const wallet = await index_js_1.PqcWallet.createRandom({
            cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend(), algorithm: "Falcon512", networkId: 42
        });
        await wallet.destroy();
        assert_1.default.equal(wallet.destroyed, true);
        await assert_1.default.rejects(wallet.signMessageEnvelope("hello qoin"), /destroyed/);
    });
});
//# sourceMappingURL=test-qoin-wallet-create.js.map