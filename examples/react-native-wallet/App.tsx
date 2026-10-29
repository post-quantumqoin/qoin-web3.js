import React, { useEffect, useState } from "react";
import {
    AppState, Button, SafeAreaView, ScrollView, StyleSheet, Text, TextInput, View
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { ReactNativePqCryptoProvider } from "react-native-pqcrypto";
import {
    MultiPqcHDWallet, createRandomHDWallet, hexlify
} from "@post-quantumqoin/qoin-web3";
import { serializePqcSignatureEnvelope } from "@post-quantumqoin/qoin-web3/crypto";

import {
    QOIN_DERIVATION_PATH, QOIN_NETWORK_ID, WALLET_STORAGE_KEY
} from "./src/config";
import {
    signatureEnvelopeFromJson, signatureEnvelopeToJson
} from "./src/signature-envelope-json";

import type { SignatureEnvelope } from "@post-quantumqoin/qoin-web3/crypto";

const cryptoProvider = new ReactNativePqCryptoProvider();
type ExportedPrivateKeys = Partial<Record<"Falcon512" | "Dilithium3", string>>;

function errorMessage(error: unknown): string {
    return error instanceof Error ? error.message: String(error);
}

export default function App() {
    const [wallet, setWallet] = useState<null | MultiPqcHDWallet>(null);
    const [password, setPassword] = useState("");
    const [signingMessage, setSigningMessage] = useState("hello qoin");
    const [verificationMessage, setVerificationMessage] = useState("");
    const [mnemonic, setMnemonic] = useState("");
    const [signature, setSignature] = useState("");
    const [signatureEnvelope, setSignatureEnvelope] = useState<SignatureEnvelope | null>(null);
    const [structuredSignature, setStructuredSignature] = useState("");
    const [importedSignature, setImportedSignature] = useState("");
    const [verificationResult, setVerificationResult] = useState("Not verified");
    const [privateKeys, setPrivateKeys] = useState<ExportedPrivateKeys>({});
    const [privateKeysVisible, setPrivateKeysVisible] = useState(false);
    const [status, setStatus] = useState("Ready");
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        const subscription = AppState.addEventListener("change", (nextState) => {
            if (nextState !== "active") {
                setPrivateKeys({});
                setPrivateKeysVisible(false);
            }
        });
        return () => subscription.remove();
    }, []);

    async function execute(label: string, action: () => Promise<void>): Promise<void> {
        if (busy) { return; }
        try {
            setBusy(true);
            setStatus(`${ label }...`);
            await action();
        } catch (error) {
            setStatus(`${ label } failed: ${ errorMessage(error) }`);
        } finally {
            setBusy(false);
        }
    }

    function requireWallet(): MultiPqcHDWallet {
        if (wallet == null) { throw new Error("create or restore a wallet first"); }
        return wallet;
    }

    async function createWallet(): Promise<void> {
        await execute("Creating wallet", async () => {
            if (password.length < 8) { throw new Error("password must contain at least 8 characters"); }

            const nextWallet = await createRandomHDWallet({
                keyType: "pqc",
                walletMode: "multi",
                algorithms: [ "Falcon512", "Dilithium3" ],
                accountType: "delegated",
                words: 24,
                path: QOIN_DERIVATION_PATH,
                networkId: QOIN_NETWORK_ID,
                cryptoProvider,
                extractable: true
            });
            const encryptedJson = await nextWallet.encrypt(password);
            await AsyncStorage.setItem(WALLET_STORAGE_KEY, encryptedJson);

            if (wallet != null) { await wallet.destroy(); }
            setWallet(nextWallet);
            setMnemonic(nextWallet.mnemonic.phrase);
            setSignature("");
            setSignatureEnvelope(null);
            setStructuredSignature("");
            setImportedSignature("");
            setVerificationMessage("");
            setVerificationResult("Not verified");
            setPrivateKeys({});
            setPrivateKeysVisible(false);
            setStatus(`Wallet created: ${ nextWallet.address }`);
        });
    }

    async function restoreWallet(): Promise<void> {
        await execute("Restoring wallet", async () => {
            const encryptedJson = await AsyncStorage.getItem(WALLET_STORAGE_KEY);
            if (encryptedJson == null) { throw new Error("encrypted wallet backup not found"); }

            const nextWallet = await MultiPqcHDWallet.fromEncryptedJson(encryptedJson, password, {
                cryptoProvider,
                expectedNetworkId: QOIN_NETWORK_ID,
                extractable: true
            });
            if (wallet != null) { await wallet.destroy(); }
            setWallet(nextWallet);
            setMnemonic("");
            setSignature("");
            setSignatureEnvelope(null);
            setStructuredSignature("");
            setImportedSignature("");
            setVerificationMessage("");
            setVerificationResult("Not verified");
            setPrivateKeys({});
            setPrivateKeysVisible(false);
            setStatus(`Wallet restored: ${ nextWallet.address }`);
        });
    }

    async function signMessage(): Promise<void> {
        await execute("Signing message", async () => {
            const activeWallet = requireWallet();
            if (signingMessage.length === 0) { throw new Error("message to sign cannot be empty"); }
            const envelope = await activeWallet.signMessageEnvelope(signingMessage);

            setSignature(hexlify(serializePqcSignatureEnvelope(envelope)));
            setSignatureEnvelope(envelope);
            setStructuredSignature(signatureEnvelopeToJson(envelope));
            setVerificationResult("Not verified");
            console.log(`[QoinWalletExample] Generated ${ envelope.pqcSignatures.length } PQC signatures`);
            setStatus(`Generated ${ envelope.pqcSignatures.length } PQC signatures; import them to verify manually`);
        });
    }

    function useGeneratedSignature(): void {
        if (structuredSignature === "") { return; }
        setVerificationMessage(signingMessage);
        setImportedSignature(structuredSignature);
        setVerificationResult("Not verified");
        setStatus("Generated message and signature loaded into the verification form");
    }

    function prepareTamperedMessage(): void {
        if (structuredSignature === "") { return; }
        setVerificationMessage(`${ signingMessage } [tampered]`);
        setImportedSignature(structuredSignature);
        setVerificationResult("Not verified");
        setStatus("Original signature loaded with a modified message; verification should fail");
    }

    async function verifyImportedSignature(): Promise<void> {
        await execute("Verifying imported signature", async () => {
            const activeWallet = requireWallet();
            if (verificationMessage.length === 0) { throw new Error("message to verify cannot be empty"); }
            if (importedSignature.trim() === "") { throw new Error("paste or load signature JSON first"); }
            const imported = signatureEnvelopeFromJson(importedSignature);
            const valid = await activeWallet.verifyMessageEnvelope(verificationMessage, imported);
            const result = valid
                ? "Valid: the message, signature, and current wallet certificate match"
                : "Invalid: the message, signature, or certificate does not match";
            setVerificationResult(result);
            console.log(`[QoinWalletExample] Manual signature verification result: ${ valid ? "valid": "invalid" }`);
            setStatus(result);
        });
    }

    async function showPrivateKeys(): Promise<void> {
        await execute("Exporting private keys", async () => {
            const activeWallet = requireWallet();
            const exported: ExportedPrivateKeys = {};
            try {
                for (const algorithm of activeWallet.algorithms) {
                    if (algorithm === "Falcon512" || algorithm === "Dilithium3") {
                        exported[algorithm] = await activeWallet.getWallet(algorithm).exportPrivateKey();
                    }
                }
                setPrivateKeys(exported);
                setPrivateKeysVisible(true);
                setStatus("Private keys exported temporarily; hide them immediately after inspection");
            } catch (error) {
                setPrivateKeys({});
                setPrivateKeysVisible(false);
                throw error;
            }
        });
    }

    function hidePrivateKeys(): void {
        setPrivateKeys({});
        setPrivateKeysVisible(false);
        setStatus("Private keys removed from the App view");
    }

    async function lockWallet(): Promise<void> {
        await execute("Locking wallet", async () => {
            if (wallet != null) { await wallet.destroy(); }
            setWallet(null);
            setMnemonic("");
            setSignature("");
            setSignatureEnvelope(null);
            setStructuredSignature("");
            setImportedSignature("");
            setVerificationMessage("");
            setVerificationResult("Not verified");
            setPrivateKeys({});
            setPrivateKeysVisible(false);
            setStatus("Wallet removed from memory");
        });
    }

    return (
        <SafeAreaView style={styles.container}>
            <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
                <Text style={styles.title}>Qoin PQC Wallet</Text>
                <Text style={styles.description}>React Native multi-algorithm wallet example</Text>

                <Field label="Wallet password" value={password} onChangeText={setPassword} secureTextEntry />
                <Action title="Create and encrypt wallet" disabled={busy} onPress={createWallet} />
                <Action title="Restore encrypted wallet" disabled={busy} onPress={restoreWallet} />

                <Section title="Wallet">
                    <Value label="Address" value={wallet?.address || "Not loaded"} />
                    <Value label="Algorithms" value={wallet?.algorithms.join(", ") || "-"} />
                </Section>

                <Section title="Private keys (development only)">
                    <Text style={styles.dangerText}>
                        Exporting private keys moves secret material into JavaScript memory. Never log, upload, persist, or share these values.
                    </Text>
                    {!privateKeysVisible ? (
                        <Action title="Show private keys" disabled={busy || wallet == null} onPress={showPrivateKeys} color="#b91c1c" />
                    ) : (
                        <>
                            <Field label="Falcon512 private key" value={privateKeys.Falcon512 || "-"} editable={false} multiline />
                            <Field label="Dilithium3 private key" value={privateKeys.Dilithium3 || "-"} editable={false} multiline />
                            <Action title="Hide and clear private keys" disabled={busy} onPress={hidePrivateKeys} color="#b91c1c" />
                        </>
                    )}
                </Section>

                {mnemonic !== "" && (
                    <View style={styles.warning}>
                        <Text style={styles.warningTitle}>Recovery phrase; shown once</Text>
                        <Text selectable style={styles.value}>{mnemonic}</Text>
                        <Text style={styles.warningText}>Store offline. Never upload or log this phrase.</Text>
                    </View>
                )}

                <Section title="Sign message">
                    <Text style={styles.helpText}>Signing and verification are separate operations. This step only generates the signature.</Text>
                    <Field label="Message to sign" value={signingMessage} onChangeText={setSigningMessage} />
                    <Action title="Sign message" disabled={busy || wallet == null} onPress={signMessage} />
                    <Field
                        label="Generated signature JSON (tap and hold to copy)"
                        value={structuredSignature || "-"}
                        editable={false}
                        selectTextOnFocus
                        multiline
                        autoCapitalize="none"
                    />
                    <Field label="CBOR-serialized signature" value={signature || "-"} editable={false} selectTextOnFocus multiline />
                </Section>

                <Section title="Import signature and verify message">
                    <Text style={styles.helpText}>Enter the message and signature independently. Any change to the signed message should make verification fail.</Text>
                    <Field
                        label="Message to verify"
                        value={verificationMessage}
                        onChangeText={(value) => { setVerificationMessage(value); setVerificationResult("Not verified"); }}
                    />
                    <Field
                        label="Imported signature JSON"
                        value={importedSignature}
                        onChangeText={(value) => { setImportedSignature(value); setVerificationResult("Not verified"); }}
                        multiline
                        autoCapitalize="none"
                    />
                    <Action title="Use generated message and signature" disabled={busy || signatureEnvelope == null} onPress={useGeneratedSignature} />
                    <Action title="Prepare tampered message" disabled={busy || signatureEnvelope == null} onPress={prepareTamperedMessage} />
                    <Action title="Verify message signature" disabled={busy || wallet == null || importedSignature.trim() === ""} onPress={verifyImportedSignature} />
                    <Value label="Verification result" value={verificationResult} />
                </Section>

                <Action title="Lock wallet" disabled={busy || wallet == null} onPress={lockWallet} color="#b91c1c" />
                <View style={styles.status}><Value label="Status" value={status} /></View>
            </ScrollView>
        </SafeAreaView>
    );
}

function Section(props: { title: string; children: React.ReactNode }) {
    return <View style={styles.section}><Text style={styles.sectionTitle}>{props.title}</Text>{props.children}</View>;
}

function Field(props: React.ComponentProps<typeof TextInput> & { label: string }) {
    const { label, ...inputProps } = props;
    return (
        <View>
            <Text style={styles.label}>{label}</Text>
            <TextInput {...inputProps} style={[styles.input, inputProps.multiline && styles.multilineInput]} />
        </View>
    );
}

function Value(props: { label: string; value: string }) {
    return <View><Text style={styles.label}>{props.label}</Text><Text selectable style={styles.value}>{props.value}</Text></View>;
}

function Action(props: React.ComponentProps<typeof Button>) {
    return <View style={styles.action}><Button {...props} /></View>;
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: "#f8fafc" },
    content: { padding: 20, paddingBottom: 60 },
    title: { fontSize: 28, fontWeight: "600", color: "#0f172a" },
    description: { marginTop: 8, marginBottom: 18, fontSize: 16, color: "#475569" },
    section: { marginTop: 24, paddingTop: 16, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: "#cbd5e1" },
    sectionTitle: { fontSize: 18, fontWeight: "600", color: "#0f172a" },
    label: { marginTop: 12, marginBottom: 6, fontSize: 14, fontWeight: "600", color: "#334155" },
    input: { minHeight: 46, paddingHorizontal: 12, paddingVertical: 10, borderWidth: 1, borderColor: "#cbd5e1", borderRadius: 8, backgroundColor: "#ffffff", color: "#0f172a", textAlignVertical: "top" },
    multilineInput: { height: 160 },
    action: { marginTop: 12 },
    value: { fontSize: 13, lineHeight: 20, color: "#0f172a" },
    warning: { marginTop: 24, padding: 14, borderRadius: 8, backgroundColor: "#fef3c7" },
    warningTitle: { marginBottom: 8, fontWeight: "600", color: "#92400e" },
    warningText: { marginTop: 8, color: "#92400e" },
    dangerText: { marginTop: 12, color: "#991b1b", lineHeight: 20 },
    helpText: { marginTop: 12, color: "#475569", lineHeight: 20 },
    status: { marginTop: 24, padding: 14, borderRadius: 8, backgroundColor: "#e2e8f0" }
});
