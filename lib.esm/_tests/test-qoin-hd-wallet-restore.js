import assert from "assert";
import { PqcHDWallet, restoreHDWallet } from "../index.js";
import { TestPqcBackend } from "./pqc-test-utils.js";
describe("Qoin PQC HD wallet restoration", function () {
    it("restores the same public key and address from a phrase", async function () {
        const options = {
            cryptoProvider: new TestPqcBackend(),
            algorithm: "Falcon512", networkId: 42, path: "m/44'/999'/0'/0'/0'"
        };
        const created = await PqcHDWallet.createRandom({ ...options, words: 12 });
        const restored = await PqcHDWallet.fromPhrase(created.mnemonic.phrase, { ...options, cryptoProvider: new TestPqcBackend() });
        assert.equal(restored.address, created.address);
        assert.deepEqual(restored.publicKey, created.publicKey);
    });
    it("derives a different account for a different path", async function () {
        const wallet = await PqcHDWallet.createRandom({
            cryptoProvider: new TestPqcBackend(),
            algorithm: "Falcon512", networkId: 42, path: "m/44'/999'/0'/0'/0'", words: 12
        });
        const child = await wallet.derivePath("m/44'/999'/0'/0'/1'");
        assert.notEqual(child.address, wallet.address);
    });
    it("restores an ECC wallet through the unified entry point", async function () {
        const created = await restoreHDWallet({
            keyType: "ecc", algorithm: "secp256k1",
            phrase: "test test test test test test test test test test test junk"
        });
        const restored = await restoreHDWallet({
            keyType: "ecc", algorithm: "secp256k1", phrase: created.mnemonic.phrase
        });
        assert.equal(restored.address, created.address);
    });
});
//# sourceMappingURL=test-qoin-hd-wallet-restore.js.map