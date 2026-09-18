export function zeroize(value?: Uint8Array | null): void {
    if (value != null) { value.fill(0); }
}
