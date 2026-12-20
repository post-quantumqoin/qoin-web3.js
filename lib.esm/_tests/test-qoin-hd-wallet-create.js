import assert from "assert";
import { PqcHDWallet, createRandomHDWallet } from "../index.js";
import { TestPqcBackend } from "./pqc-test-utils.js";
describe("Qoin PQC HD wallet creation", function () {
    it("creates a 24-word wallet with a native/WASM-compatible backend", async function () {
        const wallet = await PqcHDWallet.createRandom({
            cryptoProvider: new TestPqcBackend(),
            algorithm: "Falcon512", networkId: 42, path: "m/44'/999'/0'/0'/0'", words: 24
        });
        assert.equal(wallet.mnemonic.phrase.split(" ").length, 24);
        assert.equal(wallet.algorithm, "Falcon512");
        assert.match(wallet.address, /^0x[0-9a-f]{40}$/);
        assert.equal(wallet.toJSON().derivationVersion, wallet.derivationVersion);
    });
    it("creates ECC and PQC wallets through the unified entry point", async function () {
        const ecc = await createRandomHDWallet({ keyType: "ecc", algorithm: "secp256k1", words: 12 });
        assert.equal(ecc.mnemonic?.phrase.split(" ").length, 12);
        const pqc = await createRandomHDWallet({
            keyType: "pqc", cryptoProvider: new TestPqcBackend(),
            algorithm: "Falcon512", networkId: 42, path: "m/44'/999'/0'/0'/0'", words: 24
        });
        assert.equal(pqc.mnemonic.phrase.split(" ").length, 24);
        assert.equal(pqc.keyType, "pqc");
    });
    it("creates and restores a Falcon512 wallet using a 48-byte account seed", async function () {
        const created = await PqcHDWallet.createRandom({
            cryptoProvider: new TestPqcBackend(),
            algorithm: "Falcon512", networkId: 42, path: "m/44'/999'/0'/0'/0'", words: 12
        });
        const restored = await PqcHDWallet.fromPhrase(created.mnemonic.phrase, {
            cryptoProvider: new TestPqcBackend(),
            algorithm: "Falcon512", networkId: 42, path: "m/44'/999'/0'/0'/0'"
        });
        assert.equal(created.algorithm, "Falcon512");
        assert.equal(created.publicKey.length, 897);
        assert.equal(restored.address, created.address);
        assert.deepEqual(restored.publicKey, created.publicKey);
    });
});
//# sourceMappingURL=test-qoin-hd-wallet-create.js.map