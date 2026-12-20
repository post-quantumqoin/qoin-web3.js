import { PqcWallet } from "./pqc-wallet.js";
import { Wallet } from "./wallet.js";
export async function importPrivateKeyWallet(options) {
    if (options.keyType === "ecc") {
        return new Wallet(options.privateKey, options.provider);
    }
    return await PqcWallet.fromPrivateKey(options.privateKey, options);
}
//# sourceMappingURL=import-private-key-wallet.js.map