"use client";

import returnAnswer from "@/lib/gemini";
import { SYSTEM_PROMPT } from "@/lib/prompts";
import { get_transactions, get_wallet_balance } from "@/lib/tools";
import { Send } from "lucide-react";
import { useState } from "react";

export default function Chat() {
  const [question, setQuestion] = useState<string>();
  const [answer, setAnswer] = useState<string>();
  const [loading, setLoading] = useState<boolean>(false);

  async function handleClick() {
    try {
      setLoading(true);
      if (!question) return;
      const data = await returnAnswer(question, SYSTEM_PROMPT);
      if (!data) return;
      const result = JSON.parse(data);
      if (result.tool === "get_wallet_balance") {
        const balance = await get_wallet_balance(result.address);
        setAnswer(balance);
      } else if (result.tool === "get_transactions") {
        const balance = await get_transactions(result.address);
      }
      setLoading(false);
    } catch (e) {
      setLoading(false);
      console.log("Error occured", e);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-w-xl h-125 bg-neutral-700/50 rounded-md p-4 backdrop-blur-md">
      <div className="flex items-center border bg-neutral-900 border-neutral-800/70 px-3 py-2 focus-within:border-blue-500 transition rounded-md">
        <input
          type="text"
          value={question}
          placeholder="ask anything about your or others wallet"
          className="flex-1 bg-transparent text-sm text-white placeholder-neutral-500 outline-none rounded-md p-2"
          onChange={(e) => setQuestion(e.target.value)}
        />

        <button
          disabled={loading}
          onClick={handleClick}
          className="flex items-center justify-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition
             hover:bg-blue-500 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {loading ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
          ) : (
            <>
              <Send size={14} />
              <span>Send</span>
            </>
          )}
        </button>
      </div>

      <div>
        {answer && (
          <div>
            <p>{answer}</p>
          </div>
        )}
      </div>
    </div>
  );
}
