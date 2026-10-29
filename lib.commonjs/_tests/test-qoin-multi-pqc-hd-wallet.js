"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const tslib_1 = require("tslib");
const assert_1 = tslib_1.__importDefault(require("assert"));
const index_js_1 = require("../index.js");
const pqc_test_utils_js_1 = require("./pqc-test-utils.js");
describe("Qoin multi-algorithm PQC HD wallet", function () {
    it("creates multiple PQC algorithm wallets from one mnemonic", async function () {
        const wallet = await (0, index_js_1.createRandomPqcHDWallets)({
            cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend(),
            algorithms: ["Falcon512", "Falcon1024"],
            networkId: 42, path: "m/44'/999'/0'/0'/0'", words: 24
        });
        assert_1.default.equal(wallet.keyType, "pqc");
        assert_1.default.equal(wallet.walletMode, "multi");
        assert_1.default.equal(wallet.accountType, "delegated");
        assert_1.default.equal(wallet.mnemonic.phrase.split(" ").length, 24);
        assert_1.default.deepEqual(wallet.algorithms, ["Falcon1024", "Falcon512"]);
        assert_1.default.equal(wallet.addressAlgorithm, "Falcon1024");
        assert_1.default.equal(wallet.address, wallet.addressWallet.address);
        assert_1.default.equal(wallet.getWallet("Falcon1024").path, "m/44'/999'/0'/0'/0'");
        assert_1.default.notEqual(wallet.getWallet("Falcon512").address, wallet.getWallet("Falcon1024").address);
    });
    it("creates multiple PQC algorithm wallets through the unified entry point", async function () {
        const wallet = await (0, index_js_1.createRandomHDWallet)({
            keyType: "pqc",
            walletMode: "multi",
            cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend(),
            algorithms: ["Falcon512", "Falcon1024"],
            networkId: 42, path: "m/44'/999'/0'/0'/0'", words: 24
        });
        assert_1.default.ok(wallet instanceof index_js_1.MultiPqcHDWallet);
        assert_1.default.deepEqual(wallet.algorithms, ["Falcon1024", "Falcon512"]);
        assert_1.default.equal(wallet.addressAlgorithm, "Falcon1024");
        assert_1.default.equal(wallet.address, wallet.getWallet("Falcon1024").address);
    });
    it("creates a multi-algorithm wallet through the convenience entry point", async function () {
        const wallet = await (0, index_js_1.createRandomMultiPqcHDWallet)({
            cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend(),
            algorithms: ["Falcon512", "Dilithium3"],
            networkId: 42, path: "m/44'/999'/0'/0'/0'", words: 24
        });
        assert_1.default.ok(wallet instanceof index_js_1.MultiPqcHDWallet);
        assert_1.default.equal(wallet.walletMode, "multi");
        assert_1.default.equal(wallet.accountType, "delegated");
        assert_1.default.deepEqual(wallet.algorithms, ["Dilithium3", "Falcon512"]);
    });
    it("uses one canonical key order for its delegated address and certificate", async function () {
        const wallet = await (0, index_js_1.createRandomPqcHDWallets)({
            cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend(),
            algorithms: ["Falcon512", "Dilithium3"],
            networkId: 42, path: "m/44'/999'/0'/0'/0'", words: 24
        });
        assert_1.default.deepEqual(wallet.algorithms, ["Dilithium3", "Falcon512"]);
        assert_1.default.deepEqual(wallet.certificate.publicKeys.map((entry) => entry.type), ["dilithium3", "falcon512"]);
        assert_1.default.equal(wallet.addressAlgorithm, "Dilithium3");
        assert_1.default.equal(wallet.address, wallet.getWallet("Dilithium3").address);
    });
    it("signs and verifies the same message with each enabled PQC algorithm", async function () {
        const wallet = await (0, index_js_1.createRandomPqcHDWallets)({
            cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend(),
            algorithms: ["Falcon512", "Falcon1024"],
            networkId: 42, path: "m/44'/999'/0'/0'/0'", words: 24
        });
        const signed = await wallet.signMessageEnvelope("hello qoin");
        assert_1.default.equal(signed.type, index_js_1.SignatureType.Delegated);
        assert_1.default.equal(signed.data.length, 0);
        assert_1.default.equal(signed.pqcSignatures.length, 2);
        assert_1.default.deepEqual(signed.pqcSignatures.map((entry) => entry.type), [
            index_js_1.SignatureType.Falcon1024,
            index_js_1.SignatureType.Falcon512
        ]);
        assert_1.default.ok(await wallet.verifyMessageEnvelope("hello qoin", signed));
        assert_1.default.equal(await wallet.verifyMessageEnvelope("changed message", signed), false);
    });
    it("builds a delegated signature envelope from every enabled PQC algorithm", async function () {
        const cryptoProvider = new pqc_test_utils_js_1.TestPqcBackend();
        const wallet = await (0, index_js_1.createRandomPqcHDWallets)({
            cryptoProvider,
            algorithms: ["Falcon512", "Dilithium3"],
            networkId: 42, path: "m/44'/999'/0'/0'/0'", words: 24
        });
        const payload = Uint8Array.of(2, 1, 2, 3, 4);
        const signature = await wallet.signMessageEnvelope(payload);
        assert_1.default.equal(signature.type, index_js_1.SignatureType.Delegated);
        assert_1.default.equal(signature.data.length, 0);
        assert_1.default.deepEqual(signature.pqcSignatures.map((entry) => entry.type), [
            index_js_1.SignatureType.Dilithium3,
            index_js_1.SignatureType.Falcon512
        ]);
        assert_1.default.deepEqual(signature.pqcCert.publicKeys.map((entry) => entry.type), [
            "dilithium3",
            "falcon512"
        ]);
        for (const algorithm of wallet.algorithms) {
            const inner = signature.pqcSignatures.find((entry) => entry.type === (0, index_js_1.getPqcAlgorithmSignatureType)(algorithm));
            assert_1.default.ok(inner != null);
            assert_1.default.equal(await cryptoProvider.verify({
                algorithm,
                publicKey: wallet.getWallet(algorithm).publicKey,
                message: payload,
                signature: inner.data
            }), true);
        }
    });
    it("builds a native multi-PQC envelope when accountType is multi-pqc", async function () {
        const wallet = await (0, index_js_1.createRandomPqcHDWallets)({
            cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend(),
            algorithms: ["Falcon512", "Dilithium3"],
            accountType: "multi-pqc",
            networkId: 42, path: "m/44'/999'/0'/0'/0'", words: 24
        });
        const signature = await wallet.signMessageEnvelope("hello native multi-PQC");
        assert_1.default.equal(wallet.accountType, "multi-pqc");
        assert_1.default.equal(signature.type, index_js_1.SignatureType.MultiPqc);
        assert_1.default.ok(await wallet.verifyMessageEnvelope("hello native multi-PQC", signature));
        const delegatedSignature = { ...signature, type: index_js_1.SignatureType.Delegated };
        assert_1.default.equal(await wallet.verifyMessageEnvelope("hello native multi-PQC", delegatedSignature), false);
        const derived = await wallet.derivePath("m/44'/999'/0'/0'/1'");
        assert_1.default.equal(derived.accountType, "multi-pqc");
    });
    it("restores the same multi-algorithm wallets from the mnemonic phrase", async function () {
        const created = await (0, index_js_1.createRandomPqcHDWallets)({
            cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend(),
            algorithms: ["Falcon512", "Falcon1024"],
            networkId: 42, path: "m/44'/999'/0'/0'/0'", words: 24
        });
        const restored = await (0, index_js_1.restorePqcHDWallets)(created.mnemonic.phrase, {
            cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend(),
            algorithms: ["Falcon512", "Falcon1024"],
            networkId: 42, path: "m/44'/999'/0'/0'/0'"
        });
        assert_1.default.equal(restored.getWallet("Falcon512").address, created.getWallet("Falcon512").address);
        assert_1.default.equal(restored.getWallet("Falcon1024").address, created.getWallet("Falcon1024").address);
        assert_1.default.equal(restored.accountType, "delegated");
    });
    it("restores multiple PQC algorithm wallets through the unified entry point", async function () {
        const created = await (0, index_js_1.createRandomHDWallet)({
            keyType: "pqc",
            walletMode: "multi",
            cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend(),
            algorithms: ["Falcon512", "Falcon1024"],
            networkId: 42, path: "m/44'/999'/0'/0'/0'", words: 24
        });
        const restored = await (0, index_js_1.restoreHDWallet)({
            keyType: "pqc", walletMode: "multi", phrase: created.mnemonic.phrase,
            cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend(),
            algorithms: ["Falcon512", "Falcon1024"],
            networkId: 42, path: "m/44'/999'/0'/0'/0'"
        });
        assert_1.default.ok(restored instanceof index_js_1.MultiPqcHDWallet);
        assert_1.default.equal(restored.getWallet("Falcon512").address, created.getWallet("Falcon512").address);
        assert_1.default.equal(restored.getWallet("Falcon1024").address, created.getWallet("Falcon1024").address);
    });
    it("rejects ambiguous or duplicate multi-wallet configurations", async function () {
        const common = {
            cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend(), networkId: 42,
            path: "m/44'/999'/0'/0'/0'", words: 24
        };
        await assert_1.default.rejects(index_js_1.MultiPqcHDWallet.createRandom({ ...common, algorithms: ["Falcon512"] }), /at least two algorithms/);
        await assert_1.default.rejects(index_js_1.MultiPqcHDWallet.createRandom({ ...common, algorithms: ["Falcon512", "Falcon512"] }), /must be unique/);
        await assert_1.default.rejects((0, index_js_1.createRandomMultiPqcHDWallet)({ ...common, algorithms: ["Falcon512", "Falcon512"] }), /must be unique/);
        await assert_1.default.rejects(index_js_1.MultiPqcHDWallet.createRandom({
            ...common, algorithms: ["Falcon512", "Dilithium3"],
            accountType: "unsupported"
        }), /unsupported PQC account type/);
    });
    it("preserves the key extraction policy across path derivation", async function () {
        const wallet = await (0, index_js_1.createRandomPqcHDWallets)({
            cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend(), algorithms: ["Falcon512", "Dilithium3"],
            networkId: 42, path: "m/44'/999'/0'/0'/0'", words: 24, extractable: true
        });
        const derived = await wallet.derivePath("m/44'/999'/0'/0'/1'");
        for (const algorithm of derived.algorithms) {
            assert_1.default.equal(derived.getWallet(algorithm).extractable, true);
        }
    });
});
//# sourceMappingURL=test-qoin-multi-pqc-hd-wallet.js.map