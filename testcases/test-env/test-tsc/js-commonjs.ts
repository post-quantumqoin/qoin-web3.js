const { qoin } = require("@post-quantumqoin/qoin-web3");

console.log("Version:", qoin.version);

console.log(qoin.getAddress("0x0123456789abcdef0123456789abcdef01234567"));
