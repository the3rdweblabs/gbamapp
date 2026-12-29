import { TOKEN_DECIMALS } from "./tokens";

/** Encode an SPL Token / Token-2022 TransferChecked instruction payload. */
export function encodeTransferChecked(amount: number, decimals = TOKEN_DECIMALS): Uint8Array {
  const data = new Uint8Array(10);
  data[0] = 12;
  const units = BigInt(Math.round(amount * 10 ** decimals));
  const view = new DataView(data.buffer);
  view.setBigUint64(1, units, true);
  data[9] = decimals;
  return data;
}

export function toTokenBaseUnits(amount: number, decimals = TOKEN_DECIMALS): bigint {
  return BigInt(Math.round(amount * 10 ** decimals));
}
