/**
 *  When interacting with Ethereum, it is necessary to use a private
 *  key authenticate actions by signing a payload.
 *
 *  Wallets are the simplest way to expose the concept of an
 *  //Externally Owner Account// (EOA) as it wraps a private key
 *  and supports high-level methods to sign common types of interaction
 *  and send transactions.
 *
 *  The class most developers will want to use is [[Wallet]], which
 *  can load a private key directly or from any common wallet format.
 *
 *  The [[HDNodeWallet]] can be used when it is necessary to access
 *  low-level details of how an HD wallets are derived, exported
 *  or imported.
 *
 *  @_section: api/wallet:Wallets  [about-wallets]
 */

export { BaseWallet } from "./base-wallet.js";

export {
    defaultPath,

    getAccountPath, getIndexedAccountPath,

    HDNodeWallet,
    HDNodeVoidWallet,
} from "./hdwallet.js";

export { isCrowdsaleJson, decryptCrowdsaleJson } from "./json-crowdsale.js";

export {
    isKeystoreJson,
    decryptKeystoreJsonSync, decryptKeystoreJson,
    encryptKeystoreJson, encryptKeystoreJsonSync
} from "./json-keystore.js";

export { Mnemonic } from "./mnemonic.js";

export { Wallet } from "./wallet.js";

export { PqcWallet } from "./pqc-wallet.js";
export { PqcWalletSigner } from "./pqc-wallet-signer.js";
export { signPqcTransaction } from "./pqc-transaction-signing.js";
export { PqcHDWallet } from "./pqc-hd-wallet.js";
export { MultiPqcHDWallet, createRandomPqcHDWallets, restorePqcHDWallets } from "./multi-pqc-hd-wallet.js";
export { createRandomHDWallet, restoreHDWallet } from "./create-hd-wallet.js";
export { importPrivateKeyWallet } from "./import-private-key-wallet.js";
export { getMnemonicEntropyLength, validateMnemonicEntropy } from "./mnemonic-entropy.js";
export { decodePqcPrivateKey, encodePqcPrivateKey, validatePqcPrivateKey } from "./pqc-private-key-codec.js";
export { decryptPqcKeystore, encryptPqcKeystore, isPqcKeystoreJson } from "./pqc-json-keystore.js";
export { InvalidPqcKeystoreError, PqcKeystoreDecryptionError } from "./pqc-json-keystore-errors.js";
export { PrivateKeyExportUnsupportedError, QoinWalletError } from "./wallet-errors.js";


export type { CrowdsaleAccount } from "./json-crowdsale.js";
export type {
    KeystoreAccount, EncryptOptions
} from "./json-keystore.js"

export type { PqcHDWalletOptions } from "./pqc-hd-wallet.js";
export type {
    CreateMultiPqcHDWalletOptions, MultiPqcHDWalletOptions, MultiPqcSignature, MultiPqcSignatureEntry
} from "./multi-pqc-hd-wallet.js";
export type { PqcWalletInit, PqcWalletOptions } from "./pqc-wallet.js";
export type { PqcAccount, PqcAccountType } from "./pqc-account.js";
export type { DecodedPqcPrivateKey } from "./pqc-private-key-codec.js";
export type {
    MultiPqcHDWalletBackupPayload, PqcEncryptedJson, PqcEncryptedWalletRestoreOptions,
    PqcEncryptOptions, PqcHDWalletBackupPayload, PqcMnemonicBackupData, PqcWalletBackupPayload
} from "./pqc-json-keystore-types.js";
export type { PqcPersistedKeyReference, PqcWalletData, PqcWalletSource } from "./wallet-data.js";
export type {
    CreateEccHDWalletOptions, CreateHDWalletOptions, CreateMultiPqcHDWalletUnifiedOptions, CreatePqcHDWalletOptions,
    ImportEccPrivateKeyOptions, ImportPqcPrivateKeyOptions, ImportPrivateKeyWalletOptions,
    RestoreEccHDWalletOptions, RestoreHDWalletOptions, RestoreMultiPqcHDWalletOptions, RestorePqcHDWalletOptions,
    MnemonicWordCount, WalletKeyType
} from "./wallet-types.js";
