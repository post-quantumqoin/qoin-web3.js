export interface PqcDerivationPath {
    readonly indexes: readonly number[];
}
export declare function parsePqcPath(path: string): PqcDerivationPath;
export declare function formatPqcPath(path: PqcDerivationPath): string;
//# sourceMappingURL=derivation-path.d.ts.map