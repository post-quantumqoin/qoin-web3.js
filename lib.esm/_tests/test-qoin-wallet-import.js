import assert from "assert";
import { PqcWallet, Wallet, importPrivateKeyWallet } from "../index.js";
import { TestPqcBackend } from "./pqc-test-utils.js";
describe("Qoin PQC private-key import", function () {
    it("exports and imports the versioned private-key encoding", async function () {
        const options = {
            cryptoProvider: new TestPqcBackend(),
            algorithm: "Falcon512", networkId: 42, extractable: true
        };
        const created = await PqcWallet.createRandom(options);
        const encoded = await created.exportPrivateKey();
        const imported = await PqcWallet.fromPrivateKey(encoded, { ...options, cryptoProvider: new TestPqcBackend() });
        assert.equal(imported.address, created.address);
        assert.deepEqual(imported.publicKey, created.publicKey);
    });
    it("rejects an invalid raw private-key length", async function () {
        await assert.rejects(async () => {
            await PqcWallet.fromPrivateKey(new Uint8Array(32), {
                cryptoProvider: new TestPqcBackend(),
                algorithm: "Falcon512", networkId: 42
            });
        }, /private key length/);
    });
    it("imports ECC and PQC private keys through the unified entry point", async function () {
        const eccPrivateKey = "0x0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef";
        const ecc = await importPrivateKeyWallet({ keyType: "ecc", privateKey: eccPrivateKey });
        assert.ok(ecc instanceof Wallet);
        assert.equal(ecc.privateKey, eccPrivateKey);
        const options = {
            cryptoProvider: new TestPqcBackend(),
            algorithm: "Falcon512", networkId: 42, extractable: true
        };
        const created = await PqcWallet.createRandom(options);
        const encoded = await created.exportPrivateKey();
        const pqc = await importPrivateKeyWallet({ keyType: "pqc", privateKey: encoded, ...options });
        assert.equal(pqc.address, created.address);
    });
});
//# sourceMappingURL=test-qoin-wallet-import.js.map