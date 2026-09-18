import assert from "assert";
import { PqcWallet } from "../index.js";
import { TestPqcBackend } from "./pqc-test-utils.js";
describe("Qoin random PQC wallet creation", function () {
    it("creates, signs and verifies with an injected backend", async function () {
        const wallet = await PqcWallet.createRandom({
            cryptoProvider: new TestPqcBackend(),
            algorithm: "Falcon512", networkId: 42, extractable: true
        });
        assert.match(wallet.address, /^0x[0-9a-f]{40}$/);
        const signature = await wallet.signMessage("hello qoin");
        assert.equal(await wallet.verifyMessage("hello qoin", signature), true);
        assert.equal(await wallet.verifyMessage("changed", signature), false);
    });
});
//# sourceMappingURL=test-qoin-wallet-create.js.map