"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const tslib_1 = require("tslib");
const assert_1 = tslib_1.__importDefault(require("assert"));
const index_js_1 = require("../index.js");
const pqc_test_utils_js_1 = require("./pqc-test-utils.js");
describe("Qoin PQC private-key import", function () {
    it("exports and imports the versioned private-key encoding", async function () {
        const options = {
            cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend(),
            algorithm: "Falcon512", networkId: 42, extractable: true
        };
        const created = await index_js_1.PqcWallet.createRandom(options);
        const encoded = await created.exportPrivateKey();
        const imported = await index_js_1.PqcWallet.fromPrivateKey(encoded, { ...options, cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend() });
        assert_1.default.equal(imported.address, created.address);
        assert_1.default.deepEqual(imported.publicKey, created.publicKey);
    });
    it("rejects an invalid raw private-key length", async function () {
        await assert_1.default.rejects(async () => {
            await index_js_1.PqcWallet.fromPrivateKey(new Uint8Array(32), {
                cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend(),
                algorithm: "Falcon512", networkId: 42
            });
        }, /private key length/);
    });
    it("imports ECC and PQC private keys through the unified entry point", async function () {
        const eccPrivateKey = "0x0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";
        const ecc = await (0, index_js_1.importPrivateKeyWallet)({ keyType: "ecc", privateKey: eccPrivateKey });
        assert_1.default.ok(ecc instanceof index_js_1.Wallet);
        assert_1.default.equal(ecc.privateKey, eccPrivateKey);
        const options = {
            cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend(),
            algorithm: "Falcon512", networkId: 42, extractable: true
        };
        const created = await index_js_1.PqcWallet.createRandom(options);
        const encoded = await created.exportPrivateKey();
        const pqc = await (0, index_js_1.importPrivateKeyWallet)({ keyType: "pqc", privateKey: encoded, ...options });
        assert_1.default.equal(pqc.address, created.address);
    });
});
//# sourceMappingURL=test-qoin-wallet-import.js.map