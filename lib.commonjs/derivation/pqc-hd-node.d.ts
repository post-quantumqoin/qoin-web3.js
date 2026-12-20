import type { PqcAlgorithm } from "../crypto/pqc-algorithm.js";
export interface PqcHDNode {
    readonly seed: Uint8Array;
    readonly chainCode: Uint8Array;
    readonly depth: number;
    readonly index: number;
    readonly parentFingerprint: string;
}
export interface PqcHDNodeContext {
    readonly algorithm: PqcAlgorithm;
    readonly networkId: number;
    readonly version?: number;
}
export interface PqcHDMasterNodeOptions extends PqcHDNodeContext {
    readonly masterSeed: Uint8Array;
}
export interface PqcHDChildNodeOptions extends PqcHDNodeContext {
    readonly parent: PqcHDNode;
    readonly index: number;
}
export interface PqcHDNodePathOptions extends PqcHDMasterNodeOptions {
    readonly path: string;
}
export declare function derivePqcMasterNode(options: PqcHDMasterNodeOptions): PqcHDNode;
export declare function derivePqcChildNode(options: PqcHDChildNodeOptions): PqcHDNode;
export declare function derivePqcNodeFromPath(options: PqcHDNodePathOptions): PqcHDNode;
//# sourceMappingURL=pqc-hd-node.d.ts.map