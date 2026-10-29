# qoin-web3.js

[![npm](https://img.shields.io/npm/v/%40post-quantumqoin%2Fqoin-web3)](https://www.npmjs.com/package/@post-quantumqoin/qoin-web3)
[![CI Tests](https://github.com/post-quantumqoin/qoin-web3.js/actions/workflows/test-ci.yml/badge.svg?branch=main)](https://github.com/post-quantumqoin/qoin-web3.js/actions/workflows/test-ci.yml)

`qoin-web3.js` is a TypeScript SDK for wallets, applications and tools that interact with the Post-Quantum Qoin network.

## Examples

- [React Native PQC wallet](./examples/react-native-wallet/README.md)

> [!IMPORTANT]
> The project is currently being migrated from ethers.js. The package and public namespace have been renamed, but Ethereum-specific cryptography, address, transaction, provider and contract behavior remains until each subsystem is replaced and validated against the Qoin protocol. Do not use the current development version with production keys or funds.

## Install

```shell
npm install @post-quantumqoin/qoin-web3
```

## Node.js and bundlers

```typescript
import { qoin, Wallet, JsonRpcProvider } from "@post-quantumqoin/qoin-web3";

const provider = new JsonRpcProvider("https://your-qoin-rpc.example");
```

The top-level classes and functions are exported directly. The same exports are also available through the `qoin` namespace.

## Browser

The ESM and UMD bundles are generated in `dist/`:

```html
<script type="module">
  import { qoin } from "./dist/qoin-web3.min.js";
</script>
```

```html
<script src="./dist/qoin-web3.umd.min.js"></script>
<script>
  console.log(qoinWeb3.version);
</script>
```

## Development

```shell
npm ci
npm run build-all
npm run test-core
npm run build-dist
npm pack --dry-run
```

`npm test` also runs provider and network integration tests. Those tests require the configured RPC services, API keys and test accounts.

## Migration scope

The initial rename establishes the package identity and build outputs. The following Ethereum-specific components still require Qoin implementations:

- post-quantum signing and key management;
- Qoin address derivation and validation;
- Qoin transaction serialization, hashing and signing;
- Qoin JSON-RPC network metadata and provider behavior;
- removal or replacement of Ethereum-only features such as ENS and Etherscan integrations.

## License and attribution

This repository contains code derived from ethers.js, Copyright (c) 2016-2025 Richard Moore, licensed under the MIT License in [`LICENSE.md`](./LICENSE.md). Original Post-Quantum Qoin contributions are covered by [`LICENSE`](./LICENSE). See [`NOTICE.md`](./NOTICE.md) for attribution and review the combined licensing before publishing a release.

## Security

Please report vulnerabilities using the repository's private security advisory feature. See [`SECURITY.md`](./SECURITY.md).
