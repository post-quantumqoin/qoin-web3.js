export function copyKeyReference(keyRef) {
    if (keyRef.type === "memory") {
        return { type: "memory", privateKey: new Uint8Array(keyRef.privateKey) };
    }
    return { ...keyRef };
}
//# sourceMappingURL=key-reference.js.map