"use client";

import { useEffect, useRef, useState } from "react";
import { CHAT_FUNCTION_URL, SITE_URL } from "@/lib/site";

interface RecommendedArticle {
  slug: string;
  title: string;
  category: string;
  categoryName: string;
  url: string;
  readTime: string;
  excerpt: string;
}

interface ChatMsg {
  role: "user" | "assistant";
  content: string;
  articles?: RecommendedArticle[];
  options?: string[];
}

const DEFAULT_WELCOME =
  "¡Hola! Soy el asistente técnico de CortaTuCésped. Te ayudo a elegir cortacésped según los m² de tu jardín, robots sin cable, desbrozadoras o mantenimiento de motores y cuchillas. ¿Qué superficie tiene tu césped?";

const INITIAL_OPTIONS = [
  "¿Qué cortacésped elijo para 300 m²?",
  "¿Qué aceite lleva mi motor 4 tiempos?",
  "Robot sin cable RTK vs con cable perimetral",
];

export default function ChatWidget() {
  const [open, setOpen] = useState(false);
  const [enabled, setEnabled] = useState(true);
  const [sessionId, setSessionId] = useState<string | null>(null);
  const [visitorId, setVisitorId] = useState("anon");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [messages, setMessages] = useState<ChatMsg[]>([
    { role: "assistant", content: DEFAULT_WELCOME, options: INITIAL_OPTIONS },
  ]);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      let vid = window.localStorage.getItem("ctc_visitor_id");
      if (!vid) {
        vid = `ctc_${Math.random().toString(36).slice(2, 10)}_${Date.now().toString(36)}`;
        window.localStorage.setItem("ctc_visitor_id", vid);
      }
      setVisitorId(vid);
    } catch {
      // ignore storage errors
    }

    fetch(CHAT_FUNCTION_URL)
      .then((r) => r.json())
      .then((cfg) => {
        if (cfg && cfg.is_enabled === false) setEnabled(false);
        if (cfg?.welcome_message) {
          setMessages([{ role: "assistant", content: cfg.welcome_message, options: INITIAL_OPTIONS }]);
        }
      })
      .catch(() => {});

    const openListener = () => setOpen(true);
    window.addEventListener("ctc-open-chat", openListener);
    return () => window.removeEventListener("ctc-open-chat", openListener);
  }, []);

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages, open]);

  if (!enabled) return null;

  const trackClick = (a: RecommendedArticle) => {
    fetch(CHAT_FUNCTION_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "track_click",
        session_id: sessionId,
        visitor_id: visitorId,
        article_slug: a.slug,
        article_title: a.title,
        category: a.category,
        target_url: a.url,
        page_url: typeof window !== "undefined" ? window.location.href : `${SITE_URL}/`,
      }),
    }).catch(() => {});
  };

  const sendMessage = async (text: string) => {
    const clean = text.trim();
    if (!clean || loading) return;
    setInput("");
    setMessages((prev) => [...prev, { role: "user", content: clean }]);
    setLoading(true);
    try {
      const res = await fetch(CHAT_FUNCTION_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: clean,
          session_id: sessionId,
          visitor_id: visitorId,
          page_url: typeof window !== "undefined" ? window.location.href : `${SITE_URL}/`,
        }),
      });
      const data = await res.json();
      if (data.session_id) setSessionId(data.session_id);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content: data.reply || "No pude responder ahora mismo. Intenta reformular tu consulta técnica.",
          articles: Array.isArray(data.recommended_articles) ? data.recommended_articles : [],
          options: Array.isArray(data.suggested_options) ? data.suggested_options : [],
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            "Hubo un problema temporal de conexión. Puedes usar nuestra Calculadora del Cortacésped Ideal o revisar las guías del menú superior.",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-50">
      {open && (
        <div
          role="dialog"
          aria-label="Asistente técnico de CortaTuCésped"
          className="mb-3 flex h-[500px] max-h-[80vh] w-[355px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-[#cde0d0] bg-white shadow-2xl"
        >
          <div className="flex items-center justify-between bg-[#0d2b1b] px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#16a34a] text-sm font-bold">
                🌱
              </span>
              <div>
                <p className="text-sm font-extrabold leading-tight">Asesor CortaTuCésped</p>
                <p className="text-[11px] text-emerald-200">Especialista en cortacésped y motores</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Cerrar chat"
              className="rounded-lg p-1 text-emerald-200 hover:bg-white/10 hover:text-white"
            >
              ✕
            </button>
          </div>

          <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto bg-[#f7faf6] p-3.5 text-sm">
            {messages.map((m, idx) => (
              <div key={idx} className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}>
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                    m.role === "user"
                      ? "bg-[#14532d] text-white"
                      : "border border-[#dbe7dd] bg-white text-[#0f1f16]"
                  }`}
                >
                  <p className="whitespace-pre-line text-[13px]">{m.content}</p>
                </div>

                {m.articles && m.articles.length > 0 && (
                  <div className="mt-2 w-[92%] space-y-1.5">
                    {m.articles.map((a) => (
                      <a
                        key={a.slug}
                        href={a.url}
                        onClick={() => trackClick(a)}
                        className="block rounded-xl border border-[#cde0d0] bg-white p-2.5 text-xs transition hover:border-[#16a34a]"
                      >
                        <p className="font-bold text-[#14532d]">{a.title}</p>
                        <p className="mt-0.5 text-[11px] text-[#4b5d52]">
                          {a.categoryName} · {a.readTime} →
                        </p>
                      </a>
                    ))}
                  </div>
                )}

                {m.options && m.options.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {m.options.map((opt, oi) => (
                      <button
                        key={oi}
                        type="button"
                        onClick={() => sendMessage(opt)}
                        className="rounded-full border border-[#cde0d0] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#14532d] transition hover:bg-[#e9f7ec]"
                      >
                        {opt}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            ))}
            {loading && (
              <div className="inline-block rounded-2xl border border-[#dbe7dd] bg-white px-3.5 py-2 text-xs text-[#4b5d52]">
                Analizando tu consulta técnica…
              </div>
            )}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendMessage(input);
            }}
            className="flex gap-2 border-t border-[#dbe7dd] bg-white p-2.5"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ej: 450 m² con pendiente, ¿batería o gasolina?"
              className="flex-1 rounded-xl border border-[#cde0d0] px-3 py-2 text-xs text-[#0f1f16] focus:border-[#16a34a] focus:outline-none"
            />
            <button
              type="submit"
              disabled={loading || !input.trim()}
              className="rounded-xl bg-[#16a34a] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#15803d] disabled:opacity-50"
            >
              Enviar
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Abrir asistente técnico de CortaTuCésped"
        className="flex items-center gap-2 rounded-full bg-[#0d2b1b] px-4 py-3 text-sm font-extrabold text-white shadow-xl ring-2 ring-[#a3e635]/70 transition hover:scale-105 hover:bg-[#14432a]"
      >
        <span className="text-base">💬</span>
        <span className="hidden sm:inline">Asesor Jardín IA</span>
      </button>
    </div>
  );
}
