"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const tslib_1 = require("tslib");
const assert_1 = tslib_1.__importDefault(require("assert"));
const index_js_1 = require("../index.js");
const masterSeed = new Uint8Array(Array.from({ length: 64 }, (_, index) => index));
const path = "m/44'/999'/0'/0'/0'";
describe("Qoin PQC HD node derivation", function () {
    it("matches core-types SigType IDs", function () {
        assert_1.default.deepEqual(["Falcon512", "Falcon1024", "Dilithium3", "Dilithium5"].map((algorithm) => (0, index_js_1.getPqcAlgorithmInfo)(algorithm).id), [5, 6, 7, 8]);
        assert_1.default.deepEqual([5, 6, 7, 8].map(index_js_1.getPqcAlgorithmById), ["Falcon512", "Falcon1024", "Dilithium3", "Dilithium5"]);
    });
    it("derives a five-level hardened node tree", function () {
        const root = (0, index_js_1.derivePqcMasterNode)({ masterSeed, algorithm: "Falcon512", networkId: 42 });
        const node = (0, index_js_1.derivePqcNodeFromPath)({
            masterSeed, algorithm: "Falcon512", networkId: 42, path
        });
        assert_1.default.equal((0, index_js_1.hexlify)(root.seed), "0x052a2c23f6bf6d4d2565bc4def43b013d20a430c880ed5e38a542032067e9d2f");
        assert_1.default.equal((0, index_js_1.hexlify)(root.chainCode), "0x95bea6544a490871a72b70fd26b50d39c9fae380d24f8831842b474bb901bac9");
        assert_1.default.equal(node.depth, 5);
        assert_1.default.equal(node.index, 0x80000000);
        assert_1.default.equal(node.seed.length, 32);
        assert_1.default.equal(node.chainCode.length, 32);
        assert_1.default.equal((0, index_js_1.hexlify)(node.seed), "0x3398358ca497c3e3a5b9ab077c06e9bc8516afc0b6d1b13800ff9b7fec6c8f56");
        assert_1.default.equal((0, index_js_1.hexlify)(node.chainCode), "0x86d12bf4b87aee85d51edf909dba53a15d6012101920418432f0ccd33b4c2e94");
        assert_1.default.equal(node.parentFingerprint, "0x5d7b6f63");
    });
    it("derives each child from its parent seed and chain code", function () {
        const root = (0, index_js_1.derivePqcMasterNode)({ masterSeed, algorithm: "Falcon512", networkId: 42 });
        const purpose = (0, index_js_1.derivePqcChildNode)({ parent: root, index: 44, algorithm: "Falcon512", networkId: 42 });
        const purposeAgain = (0, index_js_1.derivePqcChildNode)({ parent: root, index: 44, algorithm: "Falcon512", networkId: 42 });
        assert_1.default.equal(purpose.depth, 1);
        assert_1.default.equal(purpose.index, 0x8000002c);
        assert_1.default.deepEqual(purpose.seed, purposeAgain.seed);
        assert_1.default.deepEqual(purpose.chainCode, purposeAgain.chainCode);
        assert_1.default.notDeepEqual(purpose.seed, root.seed);
        assert_1.default.notDeepEqual(purpose.chainCode, root.chainCode);
    });
    it("separates algorithms, networks and paths", function () {
        const base = (0, index_js_1.derivePqcNodeFromPath)({ masterSeed, algorithm: "Falcon512", networkId: 42, path });
        const algorithm = (0, index_js_1.derivePqcNodeFromPath)({ masterSeed, algorithm: "Falcon1024", networkId: 42, path });
        const network = (0, index_js_1.derivePqcNodeFromPath)({ masterSeed, algorithm: "Falcon512", networkId: 43, path });
        const account = (0, index_js_1.derivePqcNodeFromPath)({ masterSeed, algorithm: "Falcon512", networkId: 42, path: "m/44'/999'/1'/0'/0'" });
        assert_1.default.notDeepEqual(base.seed, algorithm.seed);
        assert_1.default.notDeepEqual(base.seed, network.seed);
        assert_1.default.notDeepEqual(base.seed, account.seed);
    });
    it("uses the final node seed for account keys", function () {
        const accountSeed = (0, index_js_1.derivePqcAccountSeed)({
            masterSeed, algorithm: "Dilithium3", networkId: 42, path,
            version: index_js_1.QOIN_PQC_DERIVATION_VERSION
        });
        const node = (0, index_js_1.derivePqcNodeFromPath)({
            masterSeed, algorithm: "Dilithium3", networkId: 42, path,
            version: index_js_1.QOIN_PQC_DERIVATION_VERSION
        });
        assert_1.default.deepEqual(accountSeed, node.seed);
    });
    it("expands Falcon account seeds to 48 bytes without changing the HD node", function () {
        const accountSeed = (0, index_js_1.derivePqcAccountSeed)({
            masterSeed, algorithm: "Falcon512", networkId: 42, path,
            version: index_js_1.QOIN_PQC_DERIVATION_VERSION
        });
        const accountSeedAgain = (0, index_js_1.derivePqcAccountSeed)({
            masterSeed, algorithm: "Falcon512", networkId: 42, path,
            version: index_js_1.QOIN_PQC_DERIVATION_VERSION
        });
        const node = (0, index_js_1.derivePqcNodeFromPath)({
            masterSeed, algorithm: "Falcon512", networkId: 42, path,
            version: index_js_1.QOIN_PQC_DERIVATION_VERSION
        });
        assert_1.default.equal(node.seed.length, 32);
        assert_1.default.equal(node.chainCode.length, 32);
        assert_1.default.equal(accountSeed.length, 48);
        assert_1.default.equal((0, index_js_1.hexlify)(accountSeed), "0xa9cdaa3efef79a7a468a4f942308ed5ab669ad3d41b6f5cedd94aeaedbdecc015e5084690016b611ec4ad8eb0331dc47");
        assert_1.default.deepEqual(accountSeed, accountSeedAgain);
        assert_1.default.notDeepEqual(accountSeed.slice(0, 32), node.seed);
    });
    it("uses different expanded Falcon seeds for algorithms and networks", function () {
        const falcon512 = (0, index_js_1.derivePqcAccountSeed)({ masterSeed, algorithm: "Falcon512", networkId: 42, path });
        const falcon1024 = (0, index_js_1.derivePqcAccountSeed)({ masterSeed, algorithm: "Falcon1024", networkId: 42, path });
        const otherNetwork = (0, index_js_1.derivePqcAccountSeed)({ masterSeed, algorithm: "Falcon512", networkId: 43, path });
        assert_1.default.equal(falcon512.length, 48);
        assert_1.default.equal(falcon1024.length, 48);
        assert_1.default.notDeepEqual(falcon512, falcon1024);
        assert_1.default.notDeepEqual(falcon512, otherNetwork);
    });
    it("supports the same variable path depth model as ECC", function () {
        const root = (0, index_js_1.derivePqcNodeFromPath)({ masterSeed, algorithm: "Falcon512", networkId: 42, path: "m" });
        const oneLevel = (0, index_js_1.derivePqcNodeFromPath)({ masterSeed, algorithm: "Falcon512", networkId: 42, path: "m/7'" });
        const deepPath = `m/${Array.from({ length: 255 }, (_, index) => `${index}'`).join("/")}`;
        const deep = (0, index_js_1.derivePqcNodeFromPath)({ masterSeed, algorithm: "Falcon512", networkId: 42, path: deepPath });
        assert_1.default.equal(root.depth, 0);
        assert_1.default.equal(oneLevel.depth, 1);
        assert_1.default.equal(deep.depth, 255);
        assert_1.default.equal((0, index_js_1.formatPqcPath)((0, index_js_1.parsePqcPath)(deepPath)), deepPath);
    });
    it("rejects non-hardened paths, excessive depth and unknown versions", function () {
        const root = (0, index_js_1.derivePqcMasterNode)({ masterSeed, algorithm: "Falcon512", networkId: 42 });
        assert_1.default.throws(() => (0, index_js_1.derivePqcChildNode)({
            parent: root, index: 0x80000000, algorithm: "Falcon512", networkId: 42
        }), /child index/);
        assert_1.default.throws(() => (0, index_js_1.parsePqcPath)("m/44'/999'/0'/0/0"), /must be hardened/);
        const excessivePath = `m/${Array.from({ length: 256 }, (_, index) => `${index}'`).join("/")}`;
        assert_1.default.throws(() => (0, index_js_1.parsePqcPath)(excessivePath), /depth exceeds 255/);
        assert_1.default.throws(() => (0, index_js_1.derivePqcAccountSeed)({
            masterSeed, algorithm: "Falcon512", networkId: 42, path, version: 99
        }), /unsupported PQC derivation version/);
    });
});
//# sourceMappingURL=test-qoin-pqc-hd-node.js.map