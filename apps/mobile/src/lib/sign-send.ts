import { Connection } from "@solana/web3.js";
import { PUBLIC_CLUSTER_DEFAULTS, type SolanaNetwork } from "@gbam/core";

function decodeBase64(value: string): Uint8Array {
  const binary = globalThis.atob(value);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
  return bytes;
}

export async function signAndSendPreparedTransaction(args: {
  transactionBase64: string;
  network: SolanaNetwork;
  getProvider: () => Promise<{
    request: (request: {
      method: "signAndSendTransaction";
      params: { transaction: Uint8Array; connection: Connection };
    }) => Promise<{ signature: string }>;
  }>;
}) {
  const rpc = PUBLIC_CLUSTER_DEFAULTS[args.network]?.rpc ?? PUBLIC_CLUSTER_DEFAULTS.devnet.rpc;
  const connection = new Connection(rpc, "confirmed");
  const provider = await args.getProvider();
  const result = await provider.request({
    method: "signAndSendTransaction",
    params: {
      transaction: decodeBase64(args.transactionBase64),
      connection,
    },
  });
  return result.signature;
}
