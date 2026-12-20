"use strict";

const fs = require("fs");
const path = require("path");

const root = path.resolve(__dirname, "..", "..");
const basedirs = path.join(root, "misc", "basedirs");

for (const name of [ "dist", "lib.esm", "lib.commonjs" ]) {
    const target = path.join(root, name);
    fs.rmSync(target, { recursive: true, force: true });
    fs.cpSync(path.join(basedirs, name), target, { recursive: true });
}
