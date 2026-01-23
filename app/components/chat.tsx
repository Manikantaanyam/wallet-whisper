"use client";

import returnAnswer from "@/lib/gemini";
import { EXPLAIN_PROMPT, SYSTEM_PROMPT } from "@/lib/prompts";
import { get_transactions, get_wallet_balance } from "@/lib/tools";
import { Send } from "lucide-react";
import { useState } from "react";

type Message = {
  role: "user" | "assistant";
  text: string;
};

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  async function handleClick() {
    if (!question.trim()) return;

    setMessages((prev) => [...prev, { role: "user", text: question }]);
    setLoading(true);

    try {
      let assistantReply = "";
      const data = await returnAnswer(question, SYSTEM_PROMPT);
      if (!data) return (assistantReply = "Error occured");

      const result = JSON.parse(data);

      if (result.tool === "get_wallet_balance") {
        const balance = await get_wallet_balance(result.address);
        assistantReply = balance || "No balance found.";
      } else if (result.tool === "get_transactions") {
        const transactions = await get_transactions(result.address);
        const prompt = `User asked: ${question}\nData: ${JSON.stringify(
          transactions?.slice(0, 4),
        )}`;
        const explanation = await returnAnswer(prompt, EXPLAIN_PROMPT);
        if (!explanation) {
          assistantReply = "No transactions data found";
        } else {
          const parsed = JSON.parse(explanation);
          console.log("parsed", parsed);
          if (parsed.summary) {
            assistantReply = parsed.summary;
          } else {
            assistantReply = "No data";
          }
        }
      } else {
        assistantReply =
          "Sorry, I couldn't find a suitable tool to answer that.";
      }

      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: assistantReply },
      ]);
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: "Error occurred." },
      ]);
      console.error("Error:", e);
    } finally {
      setLoading(false);
      setQuestion("");
    }
  }

  return (
    <div className="relative flex flex-col h-137.5 w-full max-w-3xl mx-auto bg-neutral-700/50 rounded-md p-4 backdrop-blur-md">
      <div
        className="absolute top-1/2 left-1/2 w-full h-full -translate-x-1/2 -translate-y-1/2 
                rounded-full bg-linear-to-b from-[#00FFA3] via-[#1E2BFF] to-[#9945FF] 
                filter blur-[1000px] opacity-6 -z-10"
      ></div>

      <div className="flex-1 overflow-y-auto p-2 flex flex-col gap-2">
        {messages.map((msg, idx) => (
          <div
            key={idx}
            className={`p-3 rounded-lg max-w-lg text-sm wrap-break-word ${
              msg.role === "user"
                ? "self-end bg-blue-600 text-white"
                : "self-start bg-neutral-800 text-white/90"
            }`}
          >
            {msg.text}
          </div>
        ))}
      </div>

      <div className="flex items-center border bg-neutral-900 border-neutral-800/70 px-3 py-2 rounded-md mt-2">
        <input
          type="text"
          value={question}
          placeholder="Ask anything about your or others' wallet"
          className="flex-1 bg-transparent text-sm text-white placeholder-neutral-500 outline-none rounded-md p-2"
          onChange={(e) => setQuestion(e.target.value)}
        />

        <button
          onClick={handleClick}
          disabled={loading}
          className="flex items-center justify-center gap-2 rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white transition
             hover:bg-blue-500 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
        >
          {loading ? (
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
          ) : (
            <Send size={14} />
          )}
        </button>
      </div>
    </div>
  );
}
