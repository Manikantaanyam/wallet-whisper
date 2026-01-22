import {
  clusterApiUrl,
  Connection,
  LAMPORTS_PER_SOL,
  PublicKey,
} from "@solana/web3.js";

export default async function get_wallet_balance(userPubKey: string) {
  const address = new PublicKey(userPubKey);
  const connection = new Connection(clusterApiUrl("devnet"), "confirmed");
  if (!address || !userPubKey) return;
  try {
    const info = await connection.getAccountInfo(address);
    if (!info) return "The account does not exists on solana";
    console.log("amount", info.lamports * LAMPORTS_PER_SOL);
    if (info.lamports == 0) {
      return `The account ${address} has a balance of 0 SOL`;
    }
    return `The account ${address} has a balance of ${info.lamports / LAMPORTS_PER_SOL} SOL`;
  } catch (e) {
    console.log("Error occured while fetching the balance");
  }
}
