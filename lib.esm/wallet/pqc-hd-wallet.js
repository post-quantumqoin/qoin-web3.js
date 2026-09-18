import { derivePqcAccountSeed, QOIN_PQC_DERIVATION_VERSION } from "../derivation/index.js";
import { QOIN_DEFAULT_PQC_ALGORITHM } from "../crypto/pqc-algorithm.js";
import { getBytes } from "../utils/index.js";
import { zeroize } from "../utils/zeroize.js";
import { Mnemonic } from "./mnemonic.js";
import { getMnemonicEntropyLength } from "./mnemonic-entropy.js";
import { PqcWallet } from "./pqc-wallet.js";
export class PqcHDWallet extends PqcWallet {
    mnemonic;
    path;
    derivationVersion;
    constructor(init) {
        super(init);
        this.mnemonic = init.mnemonic;
        this.path = init.path;
        this.derivationVersion = init.derivationVersion;
    }
    static async createRandom(options) {
        const words = options.words == null ? 24 : options.words;
        if (words !== 12 && words !== 24) {
            throw new TypeError("words must be 12 or 24");
        }
        const entropy = await options.cryptoProvider.randomBytes(getMnemonicEntropyLength(words));
        try {
            const mnemonic = Mnemonic.fromEntropy(entropy, options.passphrase || "", options.wordlist);
            return await PqcHDWallet.fromMnemonic(mnemonic, options);
        }
        finally {
            zeroize(entropy);
        }
    }
    static async fromPhrase(phrase, options) {
        const mnemonic = Mnemonic.fromPhrase(phrase, options.passphrase || "", options.wordlist);
        return await PqcHDWallet.fromMnemonic(mnemonic, options);
    }
    static async fromMnemonic(mnemonic, options) {
        const algorithm = options.algorithm || QOIN_DEFAULT_PQC_ALGORITHM;
        const derivationVersion = options.derivationVersion == null ? QOIN_PQC_DERIVATION_VERSION : options.derivationVersion;
        const masterSeed = getBytes(mnemonic.computeSeed());
        let accountSeed = null;
        try {
            accountSeed = derivePqcAccountSeed({ masterSeed, algorithm, networkId: options.networkId, path: options.path, version: derivationVersion });
            const keyPair = await options.cryptoProvider.keyPairFromSeed({ algorithm, seed: accountSeed, extractable: options.extractable });
            return new PqcHDWallet({
                cryptoProvider: options.cryptoProvider, networkId: options.networkId,
                algorithm, source: "mnemonic", keyPair, mnemonic, path: options.path, derivationVersion
            });
        }
        finally {
            zeroize(masterSeed);
            zeroize(accountSeed);
        }
    }
    async derivePath(path) {
        return await PqcHDWallet.fromMnemonic(this.mnemonic, {
            cryptoProvider: this.cryptoProvider, networkId: this.networkId,
            algorithm: this.algorithm, path, derivationVersion: this.derivationVersion
        });
    }
    toJSON() {
        return { ...super.toJSON(), path: this.path, derivationVersion: this.derivationVersion };
    }
}
//# sourceMappingURL=pqc-hd-wallet.js.map