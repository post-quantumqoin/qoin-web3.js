import { getBytes } from "../utils/index.js";
import { Mnemonic } from "../wallet/mnemonic.js";
export function mnemonicToSeed(phrase, passphrase) {
    return getBytes(Mnemonic.fromPhrase(phrase, passphrase || "").computeSeed());
}
//# sourceMappingURL=mnemonic-seed.js.map