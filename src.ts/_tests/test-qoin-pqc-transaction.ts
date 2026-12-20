import assert from "assert";

import {
    FeeData, Network, NonceManager, PqcTransactionResponse, PqcWallet, PqcWalletSigner, TransactionResponse,
    dataSlice, decodeRlp, getBytes, keccak256
} from "../index.js";
import { TestPqcBackend } from "./pqc-test-utils.js";

import type { JsonRpcApiProvider } from "../index.js";

const recipient = "0x1234567890123456789012345678901234567890";

describe("Qoin PQC transactions", function() {
    it("serializes a delegated PQC signature as the tenth RLP field", async function() {
        const wallet = await PqcWallet.createRandom({
            cryptoProvider: new TestPqcBackend(), algorithm: "Falcon512", networkId: 42
        });
        const raw = await wallet.signTransaction({
            type: 2, chainId: 42, nonce: 3, to: recipient, value: 7n, gasLimit: 21000n,
            maxPriorityFeePerGas: 1n, maxFeePerGas: 2n, data: "0x", accessList: []
        });

        assert.equal(dataSlice(raw, 0, 1), "0x02");
        const fields = decodeRlp(dataSlice(raw, 1));
        assert(Array.isArray(fields));
        assert.equal(fields.length, 10);
        assert.deepEqual(fields[8], []);
        assert.equal(dataSlice(fields[9] as string, 0, 1), "0x84");
    });

    it("populates, signs and broadcasts through eth_sendRawTransaction", async function() {
        const wallet = await PqcWallet.createRandom({
            cryptoProvider: new TestPqcBackend(), algorithm: "Falcon512", networkId: 42
        });
        let broadcastRaw = "";
        const provider = {
            provider: null,
            getNetwork: async () => Network.from(42),
            getTransactionCount: async () => 3,
            getFeeData: async () => new FeeData(null, 2n, 1n),
            estimateGas: async () => 21000n,
            resolveName: async (name: string) => name,
            getTransactionReceipt: async () => null,
            waitForTransaction: async () => null,
            send: async (method: string, params: Array<any>) => {
                assert.equal(method, "eth_sendRawTransaction");
                broadcastRaw = params[0] as string;
                return keccak256(getBytes(broadcastRaw));
            }
        } as unknown as JsonRpcApiProvider;

        const signer = wallet.connect(provider);
        assert(signer instanceof PqcWalletSigner);

        const response = await signer.sendTransaction({
            to: recipient,
            value: 7n
        });

        assert(response instanceof TransactionResponse);
        assert(response instanceof PqcTransactionResponse);
        assert.equal(response.hash, keccak256(broadcastRaw));
        assert.equal(response.rawTransaction, broadcastRaw);
        assert.equal(response.signature, null);
        assert.equal(response.nonce, 3);
        assert.equal(response.chainId, 42n);
        assert.equal(await response.wait(0), null);

        const nonceManager = new NonceManager(signer);
        const managedResponse = await nonceManager.sendTransaction({ to: recipient, value: 8n });
        assert.equal(managedResponse.nonce, 3);
    });
});
