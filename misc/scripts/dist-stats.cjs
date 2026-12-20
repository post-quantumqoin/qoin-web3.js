"use strict";

const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

const dist = path.resolve(__dirname, "..", "..", "dist");
const files = [
    "qoin-web3.min.js",
    "qoin-web3.umd.min.js",
    "wordlists-extra.min.js"
];

for (const name of files) {
    const source = path.join(dist, name);
    const compressed = zlib.gzipSync(fs.readFileSync(source), { level: 9 });
    fs.writeFileSync(`${ source }.gz`, compressed);
    console.log(`${ name }: ${ fs.statSync(source).size } bytes; gzip: ${ compressed.length } bytes`);
}
