# qoin-web3 React Native wallet example

This example demonstrates how a React Native application can use
`@post-quantumqoin/qoin-web3` with `react-native-pqcrypto` to:

- create a 24-word multi-algorithm PQC HD wallet;
- keep native keys non-extractable by default and explicitly opt in to temporary
  private-key export in this development example;
- encrypt and restore the mnemonic wallet backup;
- sign a message locally with every configured PQC algorithm;
- inspect both the structured signature envelope and CBOR-serialized signature;
- copy or export a signature envelope as JSON;
- independently enter a verification message, import the signature JSON, and
  verify it manually;
- reuse the original signature with a modified message to confirm that
  verification fails.

This phase is intentionally offline-only. It does not create an RPC provider,
query a node, or broadcast a transaction.

## Requirements

- Node.js 22.11 or later;
- React Native 0.85;
- Android Studio or Xcode.

`react-native-pqcrypto` contains native code. This example requires a native
React Native build and does not run in Expo Go.

## Install

The Android native application shell is included. Dependencies point to the
sibling local repositories in the `qoin-js` workspace:

```bash
npm install
```

## Run

```bash
npm run android
```

Run `npm start` separately only when you need to start Metro without launching
Android. An Android SDK, JDK, emulator or connected device is required for
`npm run android`.

## Manual signing and verification

1. Create or restore a wallet.
2. Under **Sign message**, enter the original message and tap **Sign message**.
   This operation only generates the signature and does not verify it.
3. Inspect the generated structured JSON. Tap and hold the text field to select
   and copy the signature.
4. Under **Import signature and verify message**, enter the exact original
   message and paste the signature JSON.
5. Tap **Verify message signature**. A matching message, signature, certificate,
   and active wallet reports `Valid`.
6. **Use generated message and signature** fills both verification fields from
   the most recent signing operation.
7. **Prepare tampered message** imports the original signature but appends
   `[tampered]` to the message. Manual verification should report `Invalid`.

## Security notes

- Never log or upload the mnemonic phrase.
- This development example creates keys with `extractable: true` so the private
  keys can be inspected. Production applications should omit this option or set
  it to `false`.
- Exported private keys enter JavaScript memory. The App clears the displayed
  values when they are hidden, when the wallet is locked, and when the App moves
  to the background; JavaScript strings cannot be reliably zeroized.
- Do not store the password beside the encrypted JSON backup.
- `AsyncStorage` stores only the encrypted backup in this example.
- Use platform secure storage for production password or authentication flows.
- Call `wallet.destroy()` when removing an active wallet from memory.
