export type PqcKeyReference =
    | { readonly type: "react-native"; readonly keyId: string }
    | { readonly type: "wasm"; readonly handle: string }
    | { readonly type: "memory"; readonly privateKey: Uint8Array };

export function copyKeyReference(keyRef: PqcKeyReference): PqcKeyReference {
    if (keyRef.type === "memory") {
        return { type: "memory", privateKey: new Uint8Array(keyRef.privateKey) };
    }
    return { ...keyRef };
}
