import assert from "assert";
import {
    MultiPqcHDWallet, PqcHDWallet, PqcKeystoreDecryptionError, SignatureType,
    createRandomHDWallet, isPqcKeystoreJson
} from "../index.js";
import { TestPqcBackend } from "./pqc-test-utils.js";

const fastScrypt = { N: 1 << 10, r: 8, p: 1 };

describe("Qoin PQC JSON keystore", function() {
    this.timeout(30000);

    it("encrypts and restores a single-algorithm HD wallet", async function() {
        const created = await createRandomHDWallet({
            keyType: "pqc", algorithm: "Falcon512", words: 12,
            path: "m/44'/999'/0'/0'/0'", networkId: 42,
            cryptoProvider: new TestPqcBackend(), extractable: false
        });
        const json = await created.encrypt("test-password", { scrypt: fastScrypt });
        assert.ok(isPqcKeystoreJson(json));
        assert.equal(json.includes(created.mnemonic.entropy.substring(2)), false);
        assert.equal(json.includes("keyRef"), false);

        const restored = await PqcHDWallet.fromEncryptedJson(json, "test-password", {
            cryptoProvider: new TestPqcBackend(), expectedNetworkId: 42, extractable: false
        });
        assert.equal(restored.address, created.address);
        assert.deepEqual(restored.publicKey, created.publicKey);
        assert.equal(restored.path, created.path);
        assert.equal(restored.algorithm, created.algorithm);
    });

    it("rejects an incorrect password with a uniform error", async function() {
        const created = await createRandomHDWallet({
            keyType: "pqc", algorithm: "Falcon512", words: 12,
            path: "m/44'/999'/0'/0'/0'", networkId: 42,
            cryptoProvider: new TestPqcBackend()
        });
        const json = await created.encrypt("correct-password", { scrypt: fastScrypt });
        await assert.rejects(
            PqcHDWallet.fromEncryptedJson(json, "wrong-password", { cryptoProvider: new TestPqcBackend() }),
            (error: unknown) => error instanceof PqcKeystoreDecryptionError
        );
    });

    it("encrypts and restores a multi-algorithm HD wallet", async function() {
        const created = await createRandomHDWallet({
            keyType: "pqc", walletMode: "multi", algorithms: [ "Falcon512", "Dilithium3" ],
            words: 24,
            path: "m/44'/999'/0'/0'/0'", networkId: 42,
            cryptoProvider: new TestPqcBackend(), extractable: false
        });
        const json = await created.encrypt("test-password", { scrypt: fastScrypt });
        const restored = await MultiPqcHDWallet.fromEncryptedJson(json, "test-password", {
            cryptoProvider: new TestPqcBackend(), expectedNetworkId: 42, extractable: false
        });
        assert.equal(restored.addressAlgorithm, "Dilithium3");
        assert.equal(restored.address, created.address);
        assert.equal(restored.getWallet("Falcon512").address, created.getWallet("Falcon512").address);
        assert.equal(restored.getWallet("Dilithium3").address, created.getWallet("Dilithium3").address);
    });

    it("preserves the multi-PQC account type in an encrypted backup", async function() {
        const created = await createRandomHDWallet({
            keyType: "pqc", walletMode: "multi", algorithms: [ "Falcon512", "Dilithium3" ],
            accountType: "multi-pqc", words: 24,
            path: "m/44'/999'/0'/0'/0'", networkId: 42,
            cryptoProvider: new TestPqcBackend(), extractable: false
        });
        const json = await created.encrypt("test-password", { scrypt: fastScrypt });
        const restored = await MultiPqcHDWallet.fromEncryptedJson(json, "test-password", {
            cryptoProvider: new TestPqcBackend(), expectedNetworkId: 42, extractable: false
        });

        assert.equal(restored.accountType, "multi-pqc");
        assert.equal((await restored.signMessageEnvelope("test")).type, SignatureType.MultiPqc);
    });

    it("requires a separately stored mnemonic passphrase by default", async function() {
        const passphrase = "independent-second-factor";
        const created = await createRandomHDWallet({
            keyType: "pqc", algorithm: "Dilithium3", words: 12, passphrase,
            path: "m/44'/999'/0'/0'/0'", networkId: 42,
            cryptoProvider: new TestPqcBackend()
        });
        const json = await created.encrypt("test-password", { scrypt: fastScrypt });
        assert.equal(json.includes(passphrase), false);
        await assert.rejects(
            PqcHDWallet.fromEncryptedJson(json, "test-password", { cryptoProvider: new TestPqcBackend() }),
            /mnemonic passphrase is required/
        );
        const restored = await PqcHDWallet.fromEncryptedJson(json, "test-password", {
            cryptoProvider: new TestPqcBackend(), mnemonicPassphrase: passphrase
        });
        assert.equal(restored.address, created.address);
    });

    it("can include the mnemonic passphrase when explicitly requested", async function() {
        const created = await createRandomHDWallet({
            keyType: "pqc", algorithm: "Falcon512", words: 12, passphrase: "backup-passphrase",
            path: "m/44'/999'/0'/0'/0'", networkId: 42,
            cryptoProvider: new TestPqcBackend()
        });
        const json = await created.encrypt("test-password", {
            scrypt: fastScrypt, includeMnemonicPassphrase: true
        });
        assert.equal(json.includes("backup-passphrase"), false);
        const restored = await PqcHDWallet.fromEncryptedJson(json, "test-password", {
            cryptoProvider: new TestPqcBackend()
        });
        assert.equal(restored.address, created.address);
    });
});
