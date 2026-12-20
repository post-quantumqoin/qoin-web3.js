import { createCryptoWasmProvider } from "@post-quantumqoin/crypto-wasm";
import wasmUrl from "@post-quantumqoin/crypto-wasm/crypto_wasm_bg.wasm?url";
import {
  JsonRpcProvider,
  MultiPqcHDWallet,
  SignatureType,
  getBytes,
  hexlify,
  parseEther
} from "@post-quantumqoin/qoin-web3";
import { serializePqcSignatureEnvelope } from "@post-quantumqoin/qoin-web3/crypto";

import type { CryptoWasmProvider } from "@post-quantumqoin/crypto-wasm";
import type { SignatureEnvelope } from "@post-quantumqoin/qoin-web3";

import "./style.css";

const element = <T extends HTMLElement>(id: string): T => {
  const result = document.getElementById(id);
  if (result == null) throw new Error(`missing element: ${id}`);
  return result as T;
};

const createButton = element<HTMLButtonElement>("create-wallet");
const signButton = element<HTMLButtonElement>("sign-message");
const copyButton = element<HTMLButtonElement>("copy-signature");
const useGeneratedButton = element<HTMLButtonElement>("use-generated-signature");
const prepareTamperedButton = element<HTMLButtonElement>("prepare-tampered-message");
const verifyButton = element<HTMLButtonElement>("verify-message");
const sendButton = element<HTMLButtonElement>("send-transaction");
const providerStatus = element<HTMLOutputElement>("provider-status");
const addressOutput = element<HTMLOutputElement>("wallet-address");
const algorithmsOutput = element<HTMLOutputElement>("wallet-algorithms");
const mnemonicOutput = element<HTMLOutputElement>("wallet-mnemonic");
const signatureOutput = element<HTMLTextAreaElement>("signature-output");
const importedSignatureInput = element<HTMLTextAreaElement>("imported-signature");
const verificationMessageInput = element<HTMLTextAreaElement>("verification-message");
const verificationResult = element<HTMLOutputElement>("verification-result");
const transactionOutput = element<HTMLTextAreaElement>("transaction-output");
const logOutput = element<HTMLPreElement>("log");

let cryptoProvider: CryptoWasmProvider | null = null;
let wallet: MultiPqcHDWallet | null = null;
let lastSignature: SignatureEnvelope | null = null;

function value(id: string): string {
  return element<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>(id).value.trim();
}

function errorMessage(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}

function log(message: string): void {
  const time = new Date().toLocaleTimeString();
  logOutput.textContent = `[${time}] ${message}\n${logOutput.textContent ?? ""}`;
}

function setBusy(busy: boolean): void {
  createButton.disabled = busy || cryptoProvider == null;
  signButton.disabled = busy || wallet == null;
  copyButton.disabled = busy || lastSignature == null;
  useGeneratedButton.disabled = busy || lastSignature == null;
  prepareTamperedButton.disabled = busy || lastSignature == null;
  verifyButton.disabled = busy || wallet == null;
  sendButton.disabled = busy || wallet == null;
}

function signatureToJson(signature: SignatureEnvelope): string {
  return JSON.stringify({
    type: signature.type,
    data: hexlify(signature.data),
    pqcSignatures: signature.pqcSignatures.map((item) => ({
      type: item.type,
      data: hexlify(item.data)
    })),
    pqcCert: {
      publicKeys: signature.pqcCert.publicKeys.map((item) => ({
        type: item.type,
        publicKey: hexlify(item.publicKey)
      })),
      version: signature.pqcCert.version
    },
    serialized: hexlify(serializePqcSignatureEnvelope(signature))
  }, null, 2);
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value != null && !Array.isArray(value);
}

function requireRecord(value: unknown, name: string): Record<string, unknown> {
  if (!isRecord(value)) throw new TypeError(`${name} must be a JSON object`);
  return value;
}

function requireString(value: unknown, name: string): string {
  if (typeof value !== "string") throw new TypeError(`${name} must be a string`);
  return value;
}

function requireInteger(value: unknown, name: string): number {
  if (!Number.isSafeInteger(value)) throw new TypeError(`${name} must be an integer`);
  return value as number;
}

function signatureFromJson(json: string): SignatureEnvelope {
  const root = requireRecord(JSON.parse(json) as unknown, "signature");
  const type = requireInteger(root.type, "type");
  if (type !== SignatureType.Delegated && type !== SignatureType.MultiPqc) {
    throw new TypeError("signature type must be Delegated (3) or MultiPqc (4)");
  }

  if (!Array.isArray(root.pqcSignatures) || root.pqcSignatures.length === 0) {
    throw new TypeError("pqcSignatures must be a non-empty array");
  }
  const pqcSignatures = root.pqcSignatures.map((value, index) => {
    const item = requireRecord(value, `pqcSignatures[${index}]`);
    const itemType = requireInteger(item.type, `pqcSignatures[${index}].type`);
    if (itemType < SignatureType.Falcon512 || itemType > SignatureType.Dilithium5) {
      throw new TypeError(`pqcSignatures[${index}].type is not a supported PQC algorithm`);
    }
    return { type: itemType, data: getBytes(requireString(item.data, `pqcSignatures[${index}].data`)) };
  });

  const certificate = requireRecord(root.pqcCert, "pqcCert");
  if (!Array.isArray(certificate.publicKeys) || certificate.publicKeys.length === 0) {
    throw new TypeError("pqcCert.publicKeys must be a non-empty array");
  }
  const allowedKeyTypes = new Set(["falcon512", "falcon1024", "dilithium3", "dilithium5"]);
  const publicKeys = certificate.publicKeys.map((value, index) => {
    const item = requireRecord(value, `pqcCert.publicKeys[${index}]`);
    const keyType = requireString(item.type, `pqcCert.publicKeys[${index}].type`);
    if (!allowedKeyTypes.has(keyType)) {
      throw new TypeError(`pqcCert.publicKeys[${index}].type is not supported`);
    }
    return {
      type: keyType,
      publicKey: getBytes(requireString(item.publicKey, `pqcCert.publicKeys[${index}].publicKey`))
    };
  });

  return {
    type,
    data: getBytes(requireString(root.data, "data")),
    pqcSignatures,
    pqcCert: {
      version: requireInteger(certificate.version, "pqcCert.version"),
      publicKeys
    }
  } as SignatureEnvelope;
}

async function run(label: string, action: () => Promise<void>): Promise<void> {
  setBusy(true);
  log(`${label}…`);
  try {
    await action();
    log(`${label} succeeded`);
  } catch (error) {
    console.error(error);
    log(`${label} failed: ${errorMessage(error)}`);
  } finally {
    setBusy(false);
  }
}

async function initialize(): Promise<void> {
  if (!globalThis.isSecureContext) {
    throw new Error("Web Crypto requires a secure context; use localhost or HTTPS");
  }
  cryptoProvider = await createCryptoWasmProvider({ wasmUrl });
  providerStatus.value = `Loaded: ${cryptoProvider.name}`;
  log(`crypto-wasm loaded: ${wasmUrl}`);
  setBusy(false);
}

createButton.addEventListener("click", () => void run("Create wallet", async () => {
  if (cryptoProvider == null) throw new Error("crypto-wasm has not been initialized");

  const networkId = Number(value("network-id"));
  const words = Number(value("word-count"));
  if (!Number.isSafeInteger(networkId) || networkId <= 0) throw new Error("Network ID must be a positive integer");
  if (words !== 12 && words !== 24) throw new Error("Mnemonic length must be 12 or 24 words");

  const nextWallet = await MultiPqcHDWallet.createRandom({
    algorithms: ["Falcon512", "Dilithium3"],
    accountType: "delegated",
    words,
    path: value("derivation-path"),
    networkId,
    cryptoProvider,
    extractable: false
  });

  if (wallet != null) await wallet.destroy();
  wallet = nextWallet;
  lastSignature = null;
  addressOutput.value = wallet.address;
  algorithmsOutput.value = wallet.algorithms.join(", ");
  mnemonicOutput.value = wallet.mnemonic.phrase;
  signatureOutput.value = "";
  importedSignatureInput.value = "";
  verificationMessageInput.value = "";
  verificationResult.value = "Not verified";
  transactionOutput.value = "";
  log(`Wallet address: ${wallet.address}`);
}));

signButton.addEventListener("click", () => void run("Sign message", async () => {
  if (wallet == null) throw new Error("Create a wallet first");
  const message = value("signing-message");
  if (message === "") throw new Error("The message to sign cannot be empty");
  const signature = await wallet.signMessageEnvelope(message);
  lastSignature = signature;
  signatureOutput.value = signatureToJson(signature);
  verificationResult.value = "Not verified";
  log(`Generated ${signature.pqcSignatures.length} PQC signatures; copy or import them for manual verification`);
}));

copyButton.addEventListener("click", () => void run("Copy signature", async () => {
  if (signatureOutput.value === "") throw new Error("Generate a signature first");
  await navigator.clipboard.writeText(signatureOutput.value);
  log("Signature JSON copied to the clipboard");
}));

useGeneratedButton.addEventListener("click", () => {
  importedSignatureInput.value = signatureOutput.value;
  verificationMessageInput.value = value("signing-message");
  verificationResult.value = "Not verified";
  log("Imported the generated message and signature into the verification form");
});

prepareTamperedButton.addEventListener("click", () => {
  importedSignatureInput.value = signatureOutput.value;
  verificationMessageInput.value = `${value("signing-message")} [tampered]`;
  verificationResult.value = "Not verified";
  log("Imported the original signature and modified the message; verification should fail");
});

verifyButton.addEventListener("click", () => void run("Verify message signature", async () => {
  if (wallet == null) throw new Error("Create a wallet first");
  const message = verificationMessageInput.value;
  const signatureJson = importedSignatureInput.value.trim();
  if (message === "") throw new Error("The message to verify cannot be empty");
  if (signatureJson === "") throw new Error("Paste or import signature JSON");

  let signature: SignatureEnvelope;
  try {
    signature = signatureFromJson(signatureJson);
  } catch (error) {
    verificationResult.value = `Invalid signature JSON: ${errorMessage(error)}`;
    throw error;
  }
  const valid = await wallet.verifyMessageEnvelope(message, signature);
  verificationResult.value = valid
    ? "Valid: the message, signature, and current wallet certificate match"
    : "Invalid: the message, signature, or certificate does not match";
  log(valid ? "Verification result: valid" : "Verification result: invalid (expected for a tampered message)");
}));

verificationMessageInput.addEventListener("input", () => { verificationResult.value = "Not verified"; });
importedSignatureInput.addEventListener("input", () => { verificationResult.value = "Not verified"; });

sendButton.addEventListener("click", () => void run("Sign and broadcast transaction", async () => {
  if (wallet == null) throw new Error("Create a wallet first");
  const rpcUrl = value("rpc-url");
  const recipient = value("recipient");
  if (rpcUrl === "") throw new Error("Enter an RPC URL");
  if (recipient === "") throw new Error("Enter a recipient address");

  const provider = new JsonRpcProvider(rpcUrl);
  try {
    const signer = wallet.connect(provider);
    const response = await signer.sendTransaction({
      to: recipient,
      value: parseEther(value("amount"))
    });
    transactionOutput.value = JSON.stringify({
      hash: response.hash,
      from: response.from,
      to: response.to,
      rawTransaction: response.rawTransaction
    }, null, 2);
    log(`Transaction broadcast: ${response.hash}`);
  } finally {
    await provider.destroy();
  }
}));

window.addEventListener("pagehide", () => {
  void wallet?.destroy();
  cryptoProvider?.destroy();
});

void initialize().catch((error: unknown) => {
  providerStatus.value = `Initialization failed: ${errorMessage(error)}`;
  log(providerStatus.value);
  console.error(error);
});
