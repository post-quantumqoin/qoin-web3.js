export interface PqcDerivationPath {
    readonly indexes: readonly number[];
}

const MaxIndex = 0x7fffffff;
const MaxDepth = 0xff;

function checkIndex(value: number, position: number): void {
    if (!Number.isSafeInteger(value) || value < 0 || value > MaxIndex) {
        throw new TypeError(`invalid PQC derivation path index at position ${ position }`);
    }
}

export function parsePqcPath(path: string): PqcDerivationPath {
    if (path === "m") { return { indexes: [ ] }; }
    if (!path.startsWith("m/")) { throw new TypeError("PQC derivation path must start with m/"); }

    const components = path.substring(2).split("/");
    if (components.length > MaxDepth) { throw new TypeError("PQC derivation path depth exceeds 255"); }
    const indexes = components.map((component, position) => {
        if (!/^\d+'$/.test(component)) {
            throw new TypeError(`PQC derivation path component ${ position } must be hardened`);
        }
        const index = Number(component.substring(0, component.length - 1));
        checkIndex(index, position);
        return index;
    });
    return { indexes };
}

export function formatPqcPath(path: PqcDerivationPath): string {
    if (path.indexes.length > MaxDepth) { throw new TypeError("PQC derivation path depth exceeds 255"); }
    path.indexes.forEach((index, position) => checkIndex(index, position));
    if (path.indexes.length === 0) { return "m"; }
    return `m/${ path.indexes.map((index) => `${ index }'`).join("/") }`;
}
