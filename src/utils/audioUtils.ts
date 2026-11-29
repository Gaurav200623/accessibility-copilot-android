export function decodeBase64Audio(base64: string): Uint8Array<ArrayBuffer> {
  const dataUrlPrefix = /^data:[^,]*;base64,/i;
  const payload = base64
    .trim()
    .replace(dataUrlPrefix, '')
    .replace(/\s/g, '')
    .replace(/-/g, '+')
    .replace(/_/g, '/');
  const unpadded = payload.replace(/=+$/, '');

  if (!/^[A-Za-z0-9+/]*$/.test(unpadded) || unpadded.length % 4 === 1) {
    throw new Error('The speech service returned invalid audio data.');
  }

  const padded = unpadded + '='.repeat((4 - (unpadded.length % 4)) % 4);
  let binary: string;
  try {
    binary = atob(padded);
  } catch {
    throw new Error('The speech service returned invalid audio data.');
  }

  const bytes = new Uint8Array(new ArrayBuffer(binary.length));
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}
