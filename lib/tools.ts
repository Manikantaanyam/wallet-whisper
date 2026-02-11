import { TOKEN_2022_PROGRAM_ID, TOKEN_PROGRAM_ID } from "@solana/spl-token";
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
          details: parsed,
        };
      }),
    );

    console.log("transactions", transactions);

    return transactions;
  } catch (e) {
    console.log("Error occured while fetching transactions", e);
  }
}

export async function getTokenAccounts(userPubKey: string) {
  const address = new PublicKey(userPubKey);
  if (!address || !userPubKey) return "Public key is not provided";

  try {
    const [legacyResponse, extensionResponse] = await Promise.all([
      connection.getParsedTokenAccountsByOwner(address, {
        programId: TOKEN_PROGRAM_ID,
      }),
      connection.getParsedTokenAccountsByOwner(address, {
        programId: TOKEN_2022_PROGRAM_ID,
      }),
    ]);

    const allTokenAccounts = [
      ...legacyResponse.value,
      ...extensionResponse.value,
    ];

    if (allTokenAccounts.length == 0) {
      return "No tokens Exist for this address";
    }

    const tokenBalances = allTokenAccounts.map((acc) => {
      const { info } = acc.account.data.parsed;
      return {
        mint: info.mint,
        tokenAccount: acc.pubkey.toBase58(),
        uiAmount: info.tokenAmount.uiAmount,
        decimals: info.tokenAmount.decimals,
        programId: acc.account.owner.toBase58(),
      };
    });

    return tokenBalances;
  } catch (e) {
    console.log("Error while fetching tokens", e);
  }
}
