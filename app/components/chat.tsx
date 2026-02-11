"use client";

import returnAnswer from "@/lib/gemini";
import { EXPLAIN_PROMPT, SYSTEM_PROMPT } from "@/lib/prompts";
import {
  get_transactions,
  get_wallet_balance,
  getTokenAccounts,
} from "@/lib/tools";
import { Send } from "lucide-react";
import { useState, useRef, useEffect } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";

type Message = {
  role: "user" | "assistant";
  text: string;
};

export default function Chat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function handleClick() {
    if (!question.trim()) return;

    setMessages((prev) => [...prev, { role: "user", text: question }]);
    setLoading(true);

    try {
      const data = await returnAnswer(question, SYSTEM_PROMPT);
      if (!data) throw new Error("No response");

      const result = JSON.parse(data);
      let assistantReply = "";

      if (result.tool === "get_wallet_balance") {
        assistantReply =
          (await get_wallet_balance(result.address)) || "No balance found.";
      } else if (result.tool === "get_transactions") {
        const transactions = await get_transactions(result.address);
        const prompt = `User asked: ${question}
        Data: ${JSON.stringify(transactions)}`;

        assistantReply =
          (await returnAnswer(prompt, EXPLAIN_PROMPT)) ||
          "No matching transaction exists.";
      } else if (result.tool === "get_token_balance") {
        const tokensBalance = await getTokenAccounts(result.address);
        console.log("tokenbalances", tokensBalance);
      } else {
        assistantReply =
          "Sorry, I couldn’t find a suitable way to answer that.";
      }

      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: assistantReply },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", text: "Something went wrong." },
      ]);
    } finally {
      setLoading(false);
      setQuestion("");
    }
  }

  return (
    <div className="flex h-screen w-full bg-neutral-950 text-neutral-100">
      <div className="flex flex-col w-full max-w-3xl mx-auto px-4 py-6">
        <div className="flex-1 overflow-y-auto space-y-4">
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`flex ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`rounded-2xl px-4 py-3 text-sm leading-relaxed overflow-x-auto
                ${
                  msg.role === "user"
                    ? "bg-blue-600 text-black"
                    : "bg-white text-black"
                }`}
              >
                <Markdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    table: ({ node, ...props }) => (
                      <div className="overflow-x-auto my-4">
                        <table
                          className="min-w-full border border-neutral-700 text-sm"
                          {...props}
                        />
                      </div>
                    ),
                    th: ({ node, ...props }) => (
                      <th
                        className="border border-neutral-700 bg-neutral-900 px-3 py-2 text-left font-semibold"
                        {...props}
                      />
                    ),
                    td: ({ node, ...props }) => (
                      <td
                        className="border border-neutral-800 px-3 py-2 break-all align-top"
                        {...props}
                      />
                    ),
                  }}
                >
                  {msg.text}
                </Markdown>
              </div>
            </div>
          ))}

          {loading && (
            <div className="flex justify-start">
              <div className="bg-neutral-800 rounded-2xl px-4 py-3 text-sm text-neutral-400">
                Typing…
              </div>
            </div>
          )}

          <div ref={bottomRef} />
        </div>
        <div className="mt-4 flex items-center gap-2 rounded-xl border border-neutral-800 bg-neutral-900 px-3 py-2">
          <input
            value={question}
            onChange={(e) => setQuestion(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleClick()}
            placeholder="Ask about a wallet, transaction, or token…"
            className="flex-1 bg-transparent text-sm text-neutral-100 placeholder-neutral-500 outline-none"
          />

          <button
            onClick={handleClick}
            disabled={loading}
            className="flex items-center justify-center rounded-lg bg-blue-600 px-3 py-2 text-white transition
              hover:bg-blue-500 disabled:opacity-40"
          >
            <Send size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
