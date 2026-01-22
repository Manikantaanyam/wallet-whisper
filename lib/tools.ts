import {
  clusterApiUrl,
  Connection,
  LAMPORTS_PER_SOL,
  PublicKey,
} from "@solana/web3.js";

const connection = new Connection(clusterApiUrl("devnet"), "confirmed");
export async function get_wallet_balance(userPubKey: string) {
  const address = new PublicKey(userPubKey);

  if (!address || !userPubKey) return;
  try {
    const info = await connection.getAccountInfo(address);
    if (!info) return "The account does not exists on solana";

    if (info.lamports == 0) {
      return `The account ${address} has a balance of 0 SOL`;
    }

    return `The account ${address} has a balance of ${info.lamports / LAMPORTS_PER_SOL} SOL`;
  } catch (e) {
    console.log("Error occured while fetching the balance", e);
  }
}

export async function get_transactions(userPubKey: string) {
  const address = new PublicKey(userPubKey);
  if (!address || !userPubKey) return;

  try {
    const signatures = await connection.getSignaturesForAddress(address);
    console.log("data", signatures);

    const transactions = await Promise.all(
      signatures.map(async (sig) => {
        const parsed = await connection.getParsedTransaction(sig.signature);
        return {
          signature: sig.signature,
          slot: sig.slot,
          blockTime: sig.blockTime,
          success: parsed?.meta?.err === null,
          details: parsed,
        };
      }),
    );

    console.log("transactions", transactions);

    return signatures;
  } catch (e) {
    console.log("Error occured while fetching transactions", e);
  }
}
