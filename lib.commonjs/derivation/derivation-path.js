"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.formatPqcPath = exports.parsePqcPath = void 0;
const MaxIndex = 0x7fffffff;
const MaxDepth = 0xff;
function checkIndex(value, position) {
    if (!Number.isSafeInteger(value) || value < 0 || value > MaxIndex) {
        throw new TypeError(`invalid PQC derivation path index at position ${position}`);
    }
}
function parsePqcPath(path) {
    if (path === "m") {
        return { indexes: [] };
    }
    if (!path.startsWith("m/")) {
        throw new TypeError("PQC derivation path must start with m/");
    }
    const components = path.substring(2).split("/");
    if (components.length > MaxDepth) {
        throw new TypeError("PQC derivation path depth exceeds 255");
    }
    const indexes = components.map((component, position) => {
        if (!/^\d+'$/.test(component)) {
            throw new TypeError(`PQC derivation path component ${position} must be hardened`);
        }
        const index = Number(component.substring(0, component.length - 1));
        checkIndex(index, position);
        return index;
    });
    return { indexes };
}
exports.parsePqcPath = parsePqcPath;
function formatPqcPath(path) {
    if (path.indexes.length > MaxDepth) {
        throw new TypeError("PQC derivation path depth exceeds 255");
    }
    path.indexes.forEach((index, position) => checkIndex(index, position));
    if (path.indexes.length === 0) {
        return "m";
    }
    return `m/${path.indexes.map((index) => `${index}'`).join("/")}`;
}
exports.formatPqcPath = formatPqcPath;
//# sourceMappingURL=derivation-path.js.map