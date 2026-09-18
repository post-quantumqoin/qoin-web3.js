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
        const signature = await wallet.signMessage("hello qoin");
        assert_1.default.equal(await wallet.verifyMessage("hello qoin", signature), true);
        assert_1.default.equal(await wallet.verifyMessage("changed", signature), false);
    });
});
//# sourceMappingURL=test-qoin-wallet-create.js.map