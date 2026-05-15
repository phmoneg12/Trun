"use client";

import { useState, useEffect, useRef } from "react";
import ReactMarkdown from "react-markdown";
import { Send, Loader2, Bot, X, MessageCircle } from "lucide-react";
import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { vscDarkPlus } from "react-syntax-highlighter/dist/esm/styles/prism";
import { getSessionId, getSessionData, updateSessionData } from "@/lib/session";

interface Message {
  role: "user" | "assistant";
  content: string;
}

interface WidgetConfig {
  botName: string;
  primaryColor: string;
  welcomeMessage: string;
  botAvatar: string;
}

export default function WidgetPage() {
  const [config, setConfig] = useState<WidgetConfig | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [schoolId, setSchoolId] = useState("");
  const [showIntro, setShowIntro] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      document.body.style.background = "transparent";
      getSessionId();

      const sessionData = getSessionData();
      if (sessionData && sessionData.history.length > 0) {
        setMessages(sessionData.history);
        setShowIntro(false);
      }

      const params = new URLSearchParams(window.location.search);
      const sId = params.get("schoolId") || "";
      setSchoolId(sId);

      if (sId) {
        fetchConfig(sId);
      }
    }
  }, []);

  useEffect(() => {
    if (messages.length > 0) {
      updateSessionData(messages.map((m) => ({ role: m.role, content: m.content })));
    }
  }, [messages]);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  // Focus input when chat opens
  useEffect(() => {
    if (isOpen && inputRef.current) {
      setTimeout(() => inputRef.current?.focus(), 300);
    }
  }, [isOpen]);

  const fetchConfig = async (sId: string) => {
    try {
      const response = await fetch(`/api/widget/config?schoolId=${sId}`);
      const data = await response.json();
      if (data.success) {
        setConfig(data.config);
        if (!getSessionData()?.history?.length) {
          setMessages([
            {
              role: "assistant",
              content: data.config.welcomeMessage,
            },
          ]);
        }
      }
    } catch (error) {
      console.error("Failed to fetch config:", error);
    }
  };

  const sendMessage = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() || isLoading) return;

    setShowIntro(false);
    const userMessage: Message = { role: "user", content: input.trim() };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/widget/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: userMessage.content,
          history: messages.map((m) => ({ role: m.role, content: m.content })),
          schoolId,
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: data.message },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          { role: "assistant", content: "Sorry, I encountered an error. Please try again." },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "assistant", content: "Connection error. Please check your internet and try again." },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  if (!config) {
    return (
      <div className="flex items-center justify-center h-screen bg-gray-50">
        <Loader2 className="h-10 w-10 animate-spin" style={{ color: "#6b7280" }} />
      </div>
    );
  }

  return (
    <>
      {/* Floating Chat Button */}
      {!isOpen && (
        <button
          onClick={() => setIsOpen(true)}
          className="fixed bottom-5 right-5 w-14 h-14 rounded-full shadow-lg flex items-center justify-center text-white z-50 transition-all duration-300 hover:scale-110 hover:shadow-xl active:scale-95"
          style={{ backgroundColor: config.primaryColor }}
          aria-label="Open chat"
        >
          <MessageCircle className="h-7 w-7" />
        </button>
      )}

      {/* Chat Window */}
      {isOpen && (
        <div
          className="fixed bottom-5 right-5 w-[380px] h-[580px] bg-white flex flex-col z-50 overflow-hidden shadow-2xl animate-in"
          style={{ borderRadius: "18px", border: "1px solid rgba(0,0,0,0.08)" }}
        >
          {/* Header */}
          <div
            className="px-4 py-3.5 flex items-center justify-between text-white shrink-0"
            style={{ backgroundColor: config.primaryColor }}
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-9 h-9 rounded-full bg-white/20 flex items-center justify-center shrink-0">
                {config.botAvatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={config.botAvatar} alt="" className="w-8 h-8 rounded-full" />
                ) : (
                  <Bot className="h-5 w-5" />
                )}
              </div>
              <div className="min-w-0">
                <h3 className="font-semibold text-[15px] leading-tight truncate">
                  {config.botName}
                </h3>
                <div className="flex items-center gap-1.5 mt-0.5">
                  <span className="w-1.5 h-1.5 bg-green-300 rounded-full animate-pulse" />
                  <span className="text-[11px] opacity-80">Online</span>
                </div>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 hover:bg-white/20 rounded-full transition-colors shrink-0"
              aria-label="Close chat"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          {/* Messages Area */}
          <div className="flex-1 overflow-y-auto px-4 py-4 space-y-3 bg-gray-50 scroll-smooth">
            {messages.length === 1 && showIntro && (
              <div className="text-center py-6 animate-fade-in">
                <div
                  className="w-14 h-14 rounded-full flex items-center justify-center mx-auto mb-3"
                  style={{ backgroundColor: `${config.primaryColor}15` }}
                >
                  <Bot className="h-7 w-7" style={{ color: config.primaryColor }} />
                </div>
                <h4 className="font-semibold text-gray-800 text-sm mb-1">{config.botName}</h4>
                <p className="text-xs text-gray-500">Ask me anything about our school!</p>
              </div>
            )}

            {messages.map((message, idx) => (
              <div
                key={idx}
                className={`flex ${message.role === "user" ? "justify-end" : "justify-start"} animate-fade-in`}
                style={{ animationDelay: `${idx * 50}ms` }}
              >
                <div
                  className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 ${
                    message.role === "user"
                      ? "text-white"
                      : "bg-white border border-gray-100 shadow-sm"
                  }`}
                  style={message.role === "user" ? { backgroundColor: config.primaryColor } : {}}
                >
                  {message.role === "assistant" && (
                    <div className="flex items-center gap-1.5 mb-1">
                      <span
                        className="text-[11px] font-semibold"
                        style={{ color: config.primaryColor }}
                      >
                        {config.botName}
                      </span>
                    </div>
                  )}
                  <div className={`prose prose-sm max-w-none ${message.role === "user" ? "prose-invert" : "prose-gray"}`}>
                    <ReactMarkdown
                      components={{
                        code({ className, children, ...props }) {
                          const match = /language-(\w+)/.exec(className || "");
                          const isInline = !match && !className;
                          return isInline ? (
                            <code className="px-1 py-0.5 bg-gray-100 rounded text-sm text-pink-600" {...props}>
                              {children}
                            </code>
                          ) : (
                            <SyntaxHighlighter
                              style={vscDarkPlus}
                              language={match ? match[1] : "text"}
                              PreTag="div"
                              className="rounded-lg text-xs my-1"
                            >
                              {String(children).replace(/\n$/, "")}
                            </SyntaxHighlighter>
                          );
                        },
                        p({ children }) {
                          return <p className="mb-1.5 last:mb-0 text-sm leading-relaxed">{children}</p>;
                        },
                        ul({ children }) {
                          return <ul className="list-disc pl-4 mb-1.5 text-sm">{children}</ul>;
                        },
                        ol({ children }) {
                          return <ol className="list-decimal pl-4 mb-1.5 text-sm">{children}</ol>;
                        },
                      }}
                    >
                      {message.content}
                    </ReactMarkdown>
                  </div>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start animate-fade-in">
                <div className="bg-white border border-gray-100 shadow-sm rounded-2xl px-4 py-3">
                  <div className="flex gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-gray-300 animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="w-2 h-2 rounded-full bg-gray-300 animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="w-2 h-2 rounded-full bg-gray-300 animate-bounce" style={{ animationDelay: "300ms" }} />
                  </div>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form onSubmit={sendMessage} className="p-3 border-t border-gray-100 bg-white shrink-0">
            <div className="flex gap-2">
              <input
                ref={inputRef}
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Type your message..."
                className="flex-1 px-4 py-2.5 bg-gray-100 border-0 rounded-xl text-sm focus:outline-none focus:ring-2 transition-all placeholder:text-gray-400"
                disabled={isLoading}
              />
              <button
                type="submit"
                disabled={isLoading || !input.trim()}
                className="p-2.5 rounded-xl text-white disabled:opacity-40 transition-all hover:brightness-110 active:scale-95 shrink-0"
                style={{ backgroundColor: config.primaryColor }}
                aria-label="Send message"
              >
                {isLoading ? (
                  <Loader2 className="h-5 w-5 animate-spin" />
                ) : (
                  <Send className="h-5 w-5" />
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Animations */}
      <style jsx>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(8px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slide-up {
          from { opacity: 0; transform: translateY(20px) scale(0.95); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        .animate-in {
          animation: slide-up 0.25s ease-out;
        }
        .animate-fade-in {
          animation: fade-in 0.3s ease-out forwards;
          opacity: 0;
        }
      `}</style>
    </>
  );
}
