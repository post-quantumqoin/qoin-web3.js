"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.PqcWalletSigner = void 0;
const pqc_signature_codec_js_1 = require("../crypto/pqc-signature-codec.js");
const broadcast_pqc_transaction_js_1 = require("../providers/broadcast-pqc-transaction.js");
const abstract_signer_js_1 = require("../providers/abstract-signer.js");
const index_js_1 = require("../utils/index.js");
const pqc_transaction_signing_js_1 = require("./pqc-transaction-signing.js");
/** Provider-connected adapter which exposes an offline PQC account as a standard Signer. */
class PqcWalletSigner extends abstract_signer_js_1.AbstractSigner {
    account;
    constructor(account, provider) {
        super(provider);
        this.account = account;
    }
    async getAddress() { return this.account.address; }
    connect(provider) {
        (0, index_js_1.assertArgument)(provider != null && typeof (provider.send) === "function", "PQC wallet requires a JSON-RPC provider", "provider", provider);
        return new PqcWalletSigner(this.account, provider);
    }
    async populateTransaction(tx) {
        if (tx.type != null && tx.type !== 2) {
            throw new TypeError("Qoin PQC transaction only supports type 2");
        }
        if (tx.gasPrice != null) {
            throw new TypeError("gasPrice is not supported; use EIP-1559 fee fields");
        }
        if (tx.accessList != null && (!Array.isArray(tx.accessList) || tx.accessList.length !== 0)) {
            throw new TypeError("Qoin currently requires an empty accessList");
        }
        if (tx.authorizationList != null || tx.blobs != null ||
            tx.blobVersionedHashes != null || tx.maxFeePerBlobGas != null) {
            throw new TypeError("EIP-4844 and EIP-7702 fields are not supported by Qoin PQC transactions");
        }
        const populated = await super.populateTransaction({ ...tx, type: 2, accessList: [] });
        const network = await this.provider.getNetwork();
        (0, index_js_1.assertArgument)(network.chainId === BigInt(this.account.networkId), "wallet networkId does not match provider chainId", "networkId", this.account.networkId);
        return populated;
    }
    async signTransaction(tx) {
        return await (0, pqc_transaction_signing_js_1.signPqcTransaction)(this.account, tx);
    }
    async sendTransaction(tx) {
        const populated = await this.populateTransaction(tx);
        const rawTransaction = await this.signTransaction(populated);
        return await (0, broadcast_pqc_transaction_js_1.broadcastPqcTransaction)(this.provider, rawTransaction, populated, this.account.address);
    }
    async signMessage(message) {
        const envelope = await this.account.signMessageEnvelope(message);
        return (0, index_js_1.hexlify)((0, pqc_signature_codec_js_1.serializePqcSignatureEnvelope)(envelope));
    }
    async signTypedData(_domain, _types, _value) {
        throw new Error("PQC typed-data signing is not implemented");
    }
    async signMessageEnvelope(message) {
        return await this.account.signMessageEnvelope(message);
    }
}
exports.PqcWalletSigner = PqcWalletSigner;
//# sourceMappingURL=pqc-wallet-signer.js.map