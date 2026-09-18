export type PqcKeyReference = {
    readonly type: "react-native";
    readonly keyId: string;
} | {
    readonly type: "wasm";
    readonly handle: string;
} | {
    readonly type: "memory";
    readonly privateKey: Uint8Array;
};
export declare function copyKeyReference(keyRef: PqcKeyReference): PqcKeyReference;
//# sourceMappingURL=key-reference.d.ts.map