import assert from "assert";
import {
    derivePqcAccountSeed, derivePqcChildNode, derivePqcMasterNode, derivePqcNodeFromPath,
    formatPqcPath, getPqcAlgorithmById, getPqcAlgorithmInfo, hexlify, parsePqcPath,
    QOIN_PQC_DERIVATION_VERSION
} from "../index.js";

const masterSeed = new Uint8Array(Array.from({ length: 64 }, (_, index) => index));
const path = "m/44'/999'/0'/0'/0'";

describe("Qoin PQC HD node derivation", function() {
    it("matches core-types SigType IDs", function() {
        assert.deepEqual(
            [ "Falcon512", "Falcon1024", "Dilithium3", "Dilithium5" ].map((algorithm) =>
                getPqcAlgorithmInfo(algorithm as "Falcon512" | "Falcon1024" | "Dilithium3" | "Dilithium5").id
            ),
            [ 5, 6, 7, 8 ]
        );
        assert.deepEqual([ 5, 6, 7, 8 ].map(getPqcAlgorithmById),
            [ "Falcon512", "Falcon1024", "Dilithium3", "Dilithium5" ]);
    });

    it("derives a five-level hardened node tree", function() {
        const root = derivePqcMasterNode({ masterSeed, algorithm: "Falcon512", networkId: 42 });
        const node = derivePqcNodeFromPath({
            masterSeed, algorithm: "Falcon512", networkId: 42, path
        });

        assert.equal(hexlify(root.seed), "0x052a2c23f6bf6d4d2565bc4def43b013d20a430c880ed5e38a542032067e9d2f");
        assert.equal(hexlify(root.chainCode), "0x95bea6544a490871a72b70fd26b50d39c9fae380d24f8831842b474bb901bac9");
        assert.equal(node.depth, 5);
        assert.equal(node.index, 0x80000000);
        assert.equal(node.seed.length, 32);
        assert.equal(node.chainCode.length, 32);
        assert.equal(hexlify(node.seed), "0x3398358ca497c3e3a5b9ab077c06e9bc8516afc0b6d1b13800ff9b7fec6c8f56");
        assert.equal(hexlify(node.chainCode), "0x86d12bf4b87aee85d51edf909dba53a15d6012101920418432f0ccd33b4c2e94");
        assert.equal(node.parentFingerprint, "0x5d7b6f63");
    });

    it("derives each child from its parent seed and chain code", function() {
        const root = derivePqcMasterNode({ masterSeed, algorithm: "Falcon512", networkId: 42 });
        const purpose = derivePqcChildNode({ parent: root, index: 44, algorithm: "Falcon512", networkId: 42 });
        const purposeAgain = derivePqcChildNode({ parent: root, index: 44, algorithm: "Falcon512", networkId: 42 });

        assert.equal(purpose.depth, 1);
        assert.equal(purpose.index, 0x8000002c);
        assert.deepEqual(purpose.seed, purposeAgain.seed);
        assert.deepEqual(purpose.chainCode, purposeAgain.chainCode);
        assert.notDeepEqual(purpose.seed, root.seed);
        assert.notDeepEqual(purpose.chainCode, root.chainCode);
    });

    it("separates algorithms, networks and paths", function() {
        const base = derivePqcNodeFromPath({ masterSeed, algorithm: "Falcon512", networkId: 42, path });
        const algorithm = derivePqcNodeFromPath({ masterSeed, algorithm: "Falcon1024", networkId: 42, path });
        const network = derivePqcNodeFromPath({ masterSeed, algorithm: "Falcon512", networkId: 43, path });
        const account = derivePqcNodeFromPath({ masterSeed, algorithm: "Falcon512", networkId: 42, path: "m/44'/999'/1'/0'/0'" });

        assert.notDeepEqual(base.seed, algorithm.seed);
        assert.notDeepEqual(base.seed, network.seed);
        assert.notDeepEqual(base.seed, account.seed);
    });

    it("uses the final node seed for account keys", function() {
        const accountSeed = derivePqcAccountSeed({
            masterSeed, algorithm: "Dilithium3", networkId: 42, path,
            version: QOIN_PQC_DERIVATION_VERSION
        });
        const node = derivePqcNodeFromPath({
            masterSeed, algorithm: "Dilithium3", networkId: 42, path,
            version: QOIN_PQC_DERIVATION_VERSION
        });

        assert.deepEqual(accountSeed, node.seed);
    });

    it("expands Falcon account seeds to 48 bytes without changing the HD node", function() {
        const accountSeed = derivePqcAccountSeed({
            masterSeed, algorithm: "Falcon512", networkId: 42, path,
            version: QOIN_PQC_DERIVATION_VERSION
        });
        const accountSeedAgain = derivePqcAccountSeed({
            masterSeed, algorithm: "Falcon512", networkId: 42, path,
            version: QOIN_PQC_DERIVATION_VERSION
        });
        const node = derivePqcNodeFromPath({
            masterSeed, algorithm: "Falcon512", networkId: 42, path,
            version: QOIN_PQC_DERIVATION_VERSION
        });

        assert.equal(node.seed.length, 32);
        assert.equal(node.chainCode.length, 32);
        assert.equal(accountSeed.length, 48);
        assert.equal(
            hexlify(accountSeed),
            "0xa9cdaa3efef79a7a468a4f942308ed5ab669ad3d41b6f5cedd94aeaedbdecc015e5084690016b611ec4ad8eb0331dc47"
        );
        assert.deepEqual(accountSeed, accountSeedAgain);
        assert.notDeepEqual(accountSeed.slice(0, 32), node.seed);
    });

    it("uses different expanded Falcon seeds for algorithms and networks", function() {
        const falcon512 = derivePqcAccountSeed({ masterSeed, algorithm: "Falcon512", networkId: 42, path });
        const falcon1024 = derivePqcAccountSeed({ masterSeed, algorithm: "Falcon1024", networkId: 42, path });
        const otherNetwork = derivePqcAccountSeed({ masterSeed, algorithm: "Falcon512", networkId: 43, path });

        assert.equal(falcon512.length, 48);
        assert.equal(falcon1024.length, 48);
        assert.notDeepEqual(falcon512, falcon1024);
        assert.notDeepEqual(falcon512, otherNetwork);
    });

    it("supports the same variable path depth model as ECC", function() {
        const root = derivePqcNodeFromPath({ masterSeed, algorithm: "Falcon512", networkId: 42, path: "m" });
        const oneLevel = derivePqcNodeFromPath({ masterSeed, algorithm: "Falcon512", networkId: 42, path: "m/7'" });
        const deepPath = `m/${ Array.from({ length: 255 }, (_, index) => `${ index }'`).join("/") }`;
        const deep = derivePqcNodeFromPath({ masterSeed, algorithm: "Falcon512", networkId: 42, path: deepPath });

        assert.equal(root.depth, 0);
        assert.equal(oneLevel.depth, 1);
        assert.equal(deep.depth, 255);
        assert.equal(formatPqcPath(parsePqcPath(deepPath)), deepPath);
    });

    it("rejects non-hardened paths, excessive depth and unknown versions", function() {
        const root = derivePqcMasterNode({ masterSeed, algorithm: "Falcon512", networkId: 42 });
        assert.throws(() => derivePqcChildNode({
            parent: root, index: 0x80000000, algorithm: "Falcon512", networkId: 42
        }), /child index/);
        assert.throws(() => parsePqcPath("m/44'/999'/0'/0/0"), /must be hardened/);
        const excessivePath = `m/${ Array.from({ length: 256 }, (_, index) => `${ index }'`).join("/") }`;
        assert.throws(() => parsePqcPath(excessivePath), /depth exceeds 255/);
        assert.throws(() => derivePqcAccountSeed({
            masterSeed, algorithm: "Falcon512", networkId: 42, path, version: 99
        }), /unsupported PQC derivation version/);
    });
});
