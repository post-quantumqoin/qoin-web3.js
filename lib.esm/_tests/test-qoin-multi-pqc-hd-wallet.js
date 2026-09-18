import assert from "assert";
import { MultiPqcHDWallet, createRandomHDWallet, createRandomPqcHDWallets, restoreHDWallet, restorePqcHDWallets } from "../index.js";
import { TestPqcBackend } from "./pqc-test-utils.js";
describe("Qoin multi-algorithm PQC HD wallet", function () {
    it("creates multiple PQC algorithm wallets from one mnemonic", async function () {
        const wallet = await createRandomPqcHDWallets({
            cryptoProvider: new TestPqcBackend(),
            algorithms: ["Falcon512", "Falcon1024"], primaryAlgorithm: "Falcon512",
            networkId: 42, path: "m/44'/999'/0'/0'/0'", words: 24
        });
        assert.equal(wallet.keyType, "pqc");
        assert.equal(wallet.walletMode, "multi");
        assert.equal(wallet.mnemonic.phrase.split(" ").length, 24);
        assert.deepEqual(wallet.algorithms, ["Falcon512", "Falcon1024"]);
        assert.equal(wallet.primaryWallet.algorithm, "Falcon512");
        assert.equal(wallet.address, wallet.primaryWallet.address);
        assert.equal(wallet.getWallet("Falcon1024").path, "m/44'/999'/0'/0'/0'");
        assert.notEqual(wallet.getWallet("Falcon512").address, wallet.getWallet("Falcon1024").address);
    });
    it("creates multiple PQC algorithm wallets through the unified entry point", async function () {
        const wallet = await createRandomHDWallet({
            keyType: "pqc",
            cryptoProvider: new TestPqcBackend(),
            algorithms: ["Falcon512", "Falcon1024"], primaryAlgorithm: "Falcon1024",
            networkId: 42, path: "m/44'/999'/0'/0'/0'", words: 24
        });
        assert.ok(wallet instanceof MultiPqcHDWallet);
        assert.deepEqual(wallet.algorithms, ["Falcon512", "Falcon1024"]);
        assert.equal(wallet.primaryWallet.algorithm, "Falcon1024");
        assert.equal(wallet.address, wallet.getWallet("Falcon1024").address);
        assert.notEqual(wallet.address, wallet.getWallet("Falcon512").address);
    });
    it("signs and verifies the same message with each enabled PQC algorithm", async function () {
        const wallet = await createRandomPqcHDWallets({
            cryptoProvider: new TestPqcBackend(),
            algorithms: ["Falcon512", "Falcon1024"],
            networkId: 42, path: "m/44'/999'/0'/0'/0'", words: 24
        });
        const signed = await wallet.signMessage("hello qoin");
        assert.equal(signed.keyType, "pqc");
        assert.equal(signed.signatureMode, "multi");
        assert.equal(signed.signatures.length, 2);
        assert.deepEqual(signed.signatures.map((entry) => entry.algorithm), ["Falcon512", "Falcon1024"]);
        assert.ok(await wallet.verifyMessage("hello qoin", signed));
        assert.equal(await wallet.verifyMessage("changed message", signed), false);
    });
    it("restores the same multi-algorithm wallets from the mnemonic phrase", async function () {
        const created = await createRandomPqcHDWallets({
            cryptoProvider: new TestPqcBackend(),
            algorithms: ["Falcon512", "Falcon1024"],
            networkId: 42, path: "m/44'/999'/0'/0'/0'", words: 24
        });
        const restored = await restorePqcHDWallets(created.mnemonic.phrase, {
            cryptoProvider: new TestPqcBackend(),
            algorithms: ["Falcon512", "Falcon1024"],
            networkId: 42, path: "m/44'/999'/0'/0'/0'"
        });
        assert.equal(restored.getWallet("Falcon512").address, created.getWallet("Falcon512").address);
        assert.equal(restored.getWallet("Falcon1024").address, created.getWallet("Falcon1024").address);
    });
    it("restores multiple PQC algorithm wallets through the unified entry point", async function () {
        const created = await createRandomHDWallet({
            keyType: "pqc",
            cryptoProvider: new TestPqcBackend(),
            algorithms: ["Falcon512", "Falcon1024"],
            networkId: 42, path: "m/44'/999'/0'/0'/0'", words: 24
        });
        const restored = await restoreHDWallet({
            keyType: "pqc", phrase: created.mnemonic.phrase,
            cryptoProvider: new TestPqcBackend(),
            algorithms: ["Falcon512", "Falcon1024"],
            networkId: 42, path: "m/44'/999'/0'/0'/0'"
        });
        assert.ok(restored instanceof MultiPqcHDWallet);
        assert.equal(restored.getWallet("Falcon512").address, created.getWallet("Falcon512").address);
        assert.equal(restored.getWallet("Falcon1024").address, created.getWallet("Falcon1024").address);
    });
});
//# sourceMappingURL=test-qoin-multi-pqc-hd-wallet.js.map