"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const tslib_1 = require("tslib");
const assert_1 = tslib_1.__importDefault(require("assert"));
const index_js_1 = require("../index.js");
const pqc_test_utils_js_1 = require("./pqc-test-utils.js");
const recipient = "0x1234567890123456789012345678901234567890";
describe("Qoin PQC transactions", function () {
    it("serializes a delegated PQC signature as the tenth RLP field", async function () {
        const wallet = await index_js_1.PqcWallet.createRandom({
            cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend(), algorithm: "Falcon512", networkId: 42
        });
        const raw = await wallet.signTransaction({
            type: 2, chainId: 42, nonce: 3, to: recipient, value: 7n, gasLimit: 21000n,
            maxPriorityFeePerGas: 1n, maxFeePerGas: 2n, data: "0x", accessList: []
        });
        assert_1.default.equal((0, index_js_1.dataSlice)(raw, 0, 1), "0x02");
        const fields = (0, index_js_1.decodeRlp)((0, index_js_1.dataSlice)(raw, 1));
        (0, assert_1.default)(Array.isArray(fields));
        assert_1.default.equal(fields.length, 10);
        assert_1.default.deepEqual(fields[8], []);
        assert_1.default.equal((0, index_js_1.dataSlice)(fields[9], 0, 1), "0x84");
    });
    it("populates, signs and broadcasts through eth_sendRawTransaction", async function () {
        const wallet = await index_js_1.PqcWallet.createRandom({
            cryptoProvider: new pqc_test_utils_js_1.TestPqcBackend(), algorithm: "Falcon512", networkId: 42
        });
        let broadcastRaw = "";
        const provider = {
            provider: null,
            getNetwork: async () => index_js_1.Network.from(42),
            getTransactionCount: async () => 3,
            getFeeData: async () => new index_js_1.FeeData(null, 2n, 1n),
            estimateGas: async () => 21000n,
            resolveName: async (name) => name,
            getTransactionReceipt: async () => null,
            waitForTransaction: async () => null,
            send: async (method, params) => {
                assert_1.default.equal(method, "eth_sendRawTransaction");
                broadcastRaw = params[0];
                return (0, index_js_1.keccak256)((0, index_js_1.getBytes)(broadcastRaw));
            }
        };
        const signer = wallet.connect(provider);
        (0, assert_1.default)(signer instanceof index_js_1.PqcWalletSigner);
        const response = await signer.sendTransaction({
            to: recipient,
            value: 7n
        });
        (0, assert_1.default)(response instanceof index_js_1.TransactionResponse);
        (0, assert_1.default)(response instanceof index_js_1.PqcTransactionResponse);
        assert_1.default.equal(response.hash, (0, index_js_1.keccak256)(broadcastRaw));
        assert_1.default.equal(response.rawTransaction, broadcastRaw);
        assert_1.default.equal(response.signature, null);
        assert_1.default.equal(response.nonce, 3);
        assert_1.default.equal(response.chainId, 42n);
        assert_1.default.equal(await response.wait(0), null);
        const nonceManager = new index_js_1.NonceManager(signer);
        const managedResponse = await nonceManager.sendTransaction({ to: recipient, value: 8n });
        assert_1.default.equal(managedResponse.nonce, 3);
    });
});
//# sourceMappingURL=test-qoin-pqc-transaction.js.map