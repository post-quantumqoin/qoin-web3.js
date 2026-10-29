import assert from "assert";
import { PqcWallet, SignatureType, getPqcDelegatedAddress } from "../index.js";
import { TestPqcBackend } from "./pqc-test-utils.js";
describe("Qoin random PQC wallet creation", function () {
    it("creates, signs and verifies with an injected backend", async function () {
        const wallet = await PqcWallet.createRandom({
            cryptoProvider: new TestPqcBackend(),
            algorithm: "Falcon512", networkId: 42, extractable: true
        });
        assert.match(wallet.address, /^0x[0-9a-f]{40}$/);
        const signature = await wallet.signMessageEnvelope("hello qoin");
        assert.equal(signature.type, SignatureType.Delegated);
        assert.equal(signature.pqcSignatures.length, 1);
        assert.equal(signature.pqcCert.publicKeys.length, 1);
        assert.equal(await wallet.verifyMessageEnvelope("hello qoin", signature), true);
        assert.equal(await wallet.verifyMessageEnvelope("changed", signature), false);
        assert.equal(wallet.address, getPqcDelegatedAddress(wallet.certificate.publicKeys[0]));
    });
    it("does not expose mutable public-key or certificate buffers", async function () {
        const wallet = await PqcWallet.createRandom({
            cryptoProvider: new TestPqcBackend(), algorithm: "Falcon512", networkId: 42
        });
        const expectedPublicKey = wallet.publicKey;
        const exposedPublicKey = wallet.publicKey;
        const exposedCertificate = wallet.certificate;
        exposedPublicKey[0] ^= 0xff;
        exposedCertificate.publicKeys[0].publicKey[0] ^= 0xff;
        assert.deepEqual(wallet.publicKey, expectedPublicKey);
        assert.notDeepEqual(exposedCertificate, wallet.certificate);
    });
    it("destroys owned key material and rejects later signing", async function () {
        const wallet = await PqcWallet.createRandom({
            cryptoProvider: new TestPqcBackend(), algorithm: "Falcon512", networkId: 42
        });
        await wallet.destroy();
        assert.equal(wallet.destroyed, true);
        await assert.rejects(wallet.signMessageEnvelope("hello qoin"), /destroyed/);
    });
});
//# sourceMappingURL=test-qoin-wallet-create.js.map