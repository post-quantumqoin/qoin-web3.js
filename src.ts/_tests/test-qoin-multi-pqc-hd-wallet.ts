import assert from "assert";
import {
    MultiPqcHDWallet, SignatureType, createRandomHDWallet, createRandomMultiPqcHDWallet, createRandomPqcHDWallets,
    getPqcAlgorithmSignatureType, restoreHDWallet, restorePqcHDWallets
} from "../index.js";
import { TestPqcBackend } from "./pqc-test-utils.js";

describe("Qoin multi-algorithm PQC HD wallet", function() {
    it("creates multiple PQC algorithm wallets from one mnemonic", async function() {
        const wallet = await createRandomPqcHDWallets({
            cryptoProvider: new TestPqcBackend(),
            algorithms: [ "Falcon512", "Falcon1024" ],
            networkId: 42, path: "m/44'/999'/0'/0'/0'", words: 24
        });

        assert.equal(wallet.keyType, "pqc");
        assert.equal(wallet.walletMode, "multi");
        assert.equal(wallet.accountType, "delegated");
        assert.equal(wallet.mnemonic.phrase.split(" ").length, 24);
        assert.deepEqual(wallet.algorithms, [ "Falcon1024", "Falcon512" ]);
        assert.equal(wallet.addressAlgorithm, "Falcon1024");
        assert.equal(wallet.address, wallet.addressWallet.address);
        assert.equal(wallet.getWallet("Falcon1024").path, "m/44'/999'/0'/0'/0'");
        assert.notEqual(wallet.getWallet("Falcon512").address, wallet.getWallet("Falcon1024").address);
    });

    it("creates multiple PQC algorithm wallets through the unified entry point", async function() {
        const wallet = await createRandomHDWallet({
            keyType: "pqc",
            walletMode: "multi",
            cryptoProvider: new TestPqcBackend(),
            algorithms: [ "Falcon512", "Falcon1024" ],
            networkId: 42, path: "m/44'/999'/0'/0'/0'", words: 24
        });

        assert.ok(wallet instanceof MultiPqcHDWallet);
        assert.deepEqual(wallet.algorithms, [ "Falcon1024", "Falcon512" ]);
        assert.equal(wallet.addressAlgorithm, "Falcon1024");
        assert.equal(wallet.address, wallet.getWallet("Falcon1024").address);
    });

    it("creates a multi-algorithm wallet through the convenience entry point", async function() {
        const wallet = await createRandomMultiPqcHDWallet({
            cryptoProvider: new TestPqcBackend(),
            algorithms: [ "Falcon512", "Dilithium3" ],
            networkId: 42, path: "m/44'/999'/0'/0'/0'", words: 24
        });

        assert.ok(wallet instanceof MultiPqcHDWallet);
        assert.equal(wallet.walletMode, "multi");
        assert.equal(wallet.accountType, "delegated");
        assert.deepEqual(wallet.algorithms, [ "Dilithium3", "Falcon512" ]);
    });

    it("uses one canonical key order for its delegated address and certificate", async function() {
        const wallet = await createRandomPqcHDWallets({
            cryptoProvider: new TestPqcBackend(),
            algorithms: [ "Falcon512", "Dilithium3" ],
            networkId: 42, path: "m/44'/999'/0'/0'/0'", words: 24
        });

        assert.deepEqual(wallet.algorithms, [ "Dilithium3", "Falcon512" ]);
        assert.deepEqual(wallet.certificate.publicKeys.map((entry) => entry.type), [ "dilithium3", "falcon512" ]);
        assert.equal(wallet.addressAlgorithm, "Dilithium3");
        assert.equal(wallet.address, wallet.getWallet("Dilithium3").address);
    });

    it("signs and verifies the same message with each enabled PQC algorithm", async function() {
        const wallet = await createRandomPqcHDWallets({
            cryptoProvider: new TestPqcBackend(),
            algorithms: [ "Falcon512", "Falcon1024" ],
            networkId: 42, path: "m/44'/999'/0'/0'/0'", words: 24
        });

        const signed = await wallet.signMessageEnvelope("hello qoin");
        assert.equal(signed.type, SignatureType.Delegated);
        assert.equal(signed.data.length, 0);
        assert.equal(signed.pqcSignatures.length, 2);
        assert.deepEqual(signed.pqcSignatures.map((entry) => entry.type), [
            SignatureType.Falcon1024,
            SignatureType.Falcon512
        ]);
        assert.ok(await wallet.verifyMessageEnvelope("hello qoin", signed));
        assert.equal(await wallet.verifyMessageEnvelope("changed message", signed), false);
    });

    it("builds a delegated signature envelope from every enabled PQC algorithm", async function() {
        const cryptoProvider = new TestPqcBackend();
        const wallet = await createRandomPqcHDWallets({
            cryptoProvider,
            algorithms: [ "Falcon512", "Dilithium3" ],
            networkId: 42, path: "m/44'/999'/0'/0'/0'", words: 24
        });
        const payload = Uint8Array.of(2, 1, 2, 3, 4);

        const signature = await wallet.signMessageEnvelope(payload);

        assert.equal(signature.type, SignatureType.Delegated);
        assert.equal(signature.data.length, 0);
        assert.deepEqual(signature.pqcSignatures.map((entry) => entry.type), [
            SignatureType.Dilithium3,
            SignatureType.Falcon512
        ]);
        assert.deepEqual(signature.pqcCert.publicKeys.map((entry) => entry.type), [
            "dilithium3",
            "falcon512"
        ]);
        for (const algorithm of wallet.algorithms) {
            const inner = signature.pqcSignatures.find((entry) => entry.type === getPqcAlgorithmSignatureType(algorithm));
            assert.ok(inner != null);
            assert.equal(await cryptoProvider.verify({
                algorithm,
                publicKey: wallet.getWallet(algorithm).publicKey,
                message: payload,
                signature: inner.data
            }), true);
        }
    });

    it("builds a native multi-PQC envelope when accountType is multi-pqc", async function() {
        const wallet = await createRandomPqcHDWallets({
            cryptoProvider: new TestPqcBackend(),
            algorithms: [ "Falcon512", "Dilithium3" ],
            accountType: "multi-pqc",
            networkId: 42, path: "m/44'/999'/0'/0'/0'", words: 24
        });

        const signature = await wallet.signMessageEnvelope("hello native multi-PQC");
        assert.equal(wallet.accountType, "multi-pqc");
        assert.equal(signature.type, SignatureType.MultiPqc);
        assert.ok(await wallet.verifyMessageEnvelope("hello native multi-PQC", signature));

        const delegatedSignature = { ...signature, type: SignatureType.Delegated } as const;
        assert.equal(await wallet.verifyMessageEnvelope("hello native multi-PQC", delegatedSignature), false);

        const derived = await wallet.derivePath("m/44'/999'/0'/0'/1'");
        assert.equal(derived.accountType, "multi-pqc");
    });

    it("restores the same multi-algorithm wallets from the mnemonic phrase", async function() {
        const created = await createRandomPqcHDWallets({
            cryptoProvider: new TestPqcBackend(),
            algorithms: [ "Falcon512", "Falcon1024" ],
            networkId: 42, path: "m/44'/999'/0'/0'/0'", words: 24
        });
        const restored = await restorePqcHDWallets(created.mnemonic.phrase, {
            cryptoProvider: new TestPqcBackend(),
            algorithms: [ "Falcon512", "Falcon1024" ],
            networkId: 42, path: "m/44'/999'/0'/0'/0'"
        });

        assert.equal(restored.getWallet("Falcon512").address, created.getWallet("Falcon512").address);
        assert.equal(restored.getWallet("Falcon1024").address, created.getWallet("Falcon1024").address);
        assert.equal(restored.accountType, "delegated");
    });

    it("restores multiple PQC algorithm wallets through the unified entry point", async function() {
        const created = await createRandomHDWallet({
            keyType: "pqc",
            walletMode: "multi",
            cryptoProvider: new TestPqcBackend(),
            algorithms: [ "Falcon512", "Falcon1024" ],
            networkId: 42, path: "m/44'/999'/0'/0'/0'", words: 24
        });
        const restored = await restoreHDWallet({
            keyType: "pqc", walletMode: "multi", phrase: created.mnemonic.phrase,
            cryptoProvider: new TestPqcBackend(),
            algorithms: [ "Falcon512", "Falcon1024" ],
            networkId: 42, path: "m/44'/999'/0'/0'/0'"
        });

        assert.ok(restored instanceof MultiPqcHDWallet);
        assert.equal(restored.getWallet("Falcon512").address, created.getWallet("Falcon512").address);
        assert.equal(restored.getWallet("Falcon1024").address, created.getWallet("Falcon1024").address);
    });

    it("rejects ambiguous or duplicate multi-wallet configurations", async function() {
        const common = {
            cryptoProvider: new TestPqcBackend(), networkId: 42,
            path: "m/44'/999'/0'/0'/0'", words: 24 as const
        };
        await assert.rejects(
            MultiPqcHDWallet.createRandom({ ...common, algorithms: [ "Falcon512" ] }),
            /at least two algorithms/
        );
        await assert.rejects(
            MultiPqcHDWallet.createRandom({ ...common, algorithms: [ "Falcon512", "Falcon512" ] }),
            /must be unique/
        );
        await assert.rejects(
            createRandomMultiPqcHDWallet({ ...common, algorithms: [ "Falcon512", "Falcon512" ] }),
            /must be unique/
        );
        await assert.rejects(
            MultiPqcHDWallet.createRandom({
                ...common, algorithms: [ "Falcon512", "Dilithium3" ],
                accountType: "unsupported" as "delegated"
            }),
            /unsupported PQC account type/
        );
    });

    it("preserves the key extraction policy across path derivation", async function() {
        const wallet = await createRandomPqcHDWallets({
            cryptoProvider: new TestPqcBackend(), algorithms: [ "Falcon512", "Dilithium3" ],
            networkId: 42, path: "m/44'/999'/0'/0'/0'", words: 24, extractable: true
        });
        const derived = await wallet.derivePath("m/44'/999'/0'/0'/1'");
        for (const algorithm of derived.algorithms) { assert.equal(derived.getWallet(algorithm).extractable, true); }
    });
});
