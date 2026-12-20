"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.copyKeyReference = void 0;
function copyKeyReference(keyRef) {
    if (keyRef.type === "memory") {
        return { type: "memory", privateKey: new Uint8Array(keyRef.privateKey) };
    }
    return { ...keyRef };
}
exports.copyKeyReference = copyKeyReference;
//# sourceMappingURL=key-reference.js.map