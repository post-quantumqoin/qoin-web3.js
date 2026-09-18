import { derivePqcAccountSeed, QOIN_PQC_DERIVATION_VERSION } from "../derivation/index.js";
import { QOIN_DEFAULT_PQC_ALGORITHM } from "../crypto/pqc-algorithm.js";
import { getBytes } from "../utils/index.js";
import { zeroize } from "../utils/zeroize.js";
import { Mnemonic } from "./mnemonic.js";
import { getMnemonicEntropyLength } from "./mnemonic-entropy.js";
import { PqcWallet } from "./pqc-wallet.js";

import type { PqcAlgorithm } from "../crypto/pqc-algorithm.js";
import type { Wordlist } from "../wordlists/index.js";
import type { PqcWalletInit, PqcWalletOptions } from "./pqc-wallet.js";
import type { PqcWalletData } from "./wallet-data.js";

export interface PqcHDWalletOptions extends PqcWalletOptions {
    readonly path: string;
    readonly passphrase?: string;
    readonly wordlist?: Wordlist;
    readonly derivationVersion?: number;
}

interface PqcHDWalletInit extends PqcWalletInit {
    readonly mnemonic: Mnemonic;
    readonly path: string;
    readonly derivationVersion: number;
}

export class PqcHDWallet extends PqcWallet {
    readonly mnemonic: Mnemonic;
    readonly path: string;
    readonly derivationVersion: number;

    private constructor(init: PqcHDWalletInit) {
        super(init);
        this.mnemonic = init.mnemonic;
        this.path = init.path;
        this.derivationVersion = init.derivationVersion;
    }

    static async createRandom(options: PqcHDWalletOptions & { words?: 12 | 24 }): Promise<PqcHDWallet> {
        const words = options.words == null ? 24 : options.words;
        if (words !== 12 && words !== 24) { throw new TypeError("words must be 12 or 24"); }
        const entropy = await options.cryptoProvider.randomBytes(getMnemonicEntropyLength(words));
        try {
            const mnemonic = Mnemonic.fromEntropy(entropy, options.passphrase || "", options.wordlist);
            return await PqcHDWallet.fromMnemonic(mnemonic, options);
        } finally { zeroize(entropy); }
    }

    static async fromPhrase(phrase: string, options: PqcHDWalletOptions): Promise<PqcHDWallet> {
        const mnemonic = Mnemonic.fromPhrase(phrase, options.passphrase || "", options.wordlist);
        return await PqcHDWallet.fromMnemonic(mnemonic, options);
    }

    static async fromMnemonic(mnemonic: Mnemonic, options: PqcHDWalletOptions): Promise<PqcHDWallet> {
        const algorithm: PqcAlgorithm = options.algorithm || QOIN_DEFAULT_PQC_ALGORITHM;
        const derivationVersion = options.derivationVersion == null ? QOIN_PQC_DERIVATION_VERSION : options.derivationVersion;
        const masterSeed = getBytes(mnemonic.computeSeed());
        let accountSeed: Uint8Array | null = null;
        try {
            accountSeed = derivePqcAccountSeed({ masterSeed, algorithm, networkId: options.networkId, path: options.path, version: derivationVersion });
            const keyPair = await options.cryptoProvider.keyPairFromSeed({ algorithm, seed: accountSeed, extractable: options.extractable });
            return new PqcHDWallet({
                cryptoProvider: options.cryptoProvider, networkId: options.networkId,
                algorithm, source: "mnemonic", keyPair, mnemonic, path: options.path, derivationVersion
            });
        } finally { zeroize(masterSeed); zeroize(accountSeed); }
    }

    async derivePath(path: string): Promise<PqcHDWallet> {
        return await PqcHDWallet.fromMnemonic(this.mnemonic, {
            cryptoProvider: this.cryptoProvider, networkId: this.networkId,
            algorithm: this.algorithm, path, derivationVersion: this.derivationVersion
        });
    }

    override toJSON(): PqcWalletData {
        return { ...super.toJSON(), path: this.path, derivationVersion: this.derivationVersion };
    }
}
