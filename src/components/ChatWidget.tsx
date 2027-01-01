"use client";

import { useEffect, useRef, useState } from "react";
import { detectUserAmazonRegion, type AmazonStoreRegion } from "@/lib/amazon";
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

interface RecommendedProduct {
  asin?: string | null;
  title: string;
  badge?: string;
  summary?: string;
  url: string;
  image_url?: string | null;
  price_display?: string | null;
  list_price_display?: string | null;
  savings_percentage?: number | null;
  in_stock?: boolean;
  is_out_of_stock?: boolean;
  live?: boolean;
  region?: AmazonStoreRegion;
  fetched_at?: string | null;
  cta_label?: string;
}

interface ChatMsg {
  role: "user" | "assistant";
  content: string;
  articles?: RecommendedArticle[];
  products?: RecommendedProduct[];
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
  const [region, setRegion] = useState<AmazonStoreRegion>("ES");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});
  const [messages, setMessages] = useState<ChatMsg[]>([
    { role: "assistant", content: DEFAULT_WELCOME, options: INITIAL_OPTIONS },
  ]);
  const listRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setRegion(detectUserAmazonRegion());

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
          setMessages([
            { role: "assistant", content: cfg.welcome_message, options: INITIAL_OPTIONS },
          ]);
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

  const trackProductClick = (p: RecommendedProduct) => {
    fetch(CHAT_FUNCTION_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        mode: "track_click",
        session_id: sessionId,
        visitor_id: visitorId,
        article_slug: p.asin ? `amazon:${p.asin}` : "amazon:recommended",
        article_title: p.title,
        category: "amazon-product",
        target_url: p.url,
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
          region,
          page_url: typeof window !== "undefined" ? window.location.href : `${SITE_URL}/`,
        }),
      });
      const data = await res.json();
      if (data.session_id) setSessionId(data.session_id);
      setMessages((prev) => [
        ...prev,
        {
          role: "assistant",
          content:
            data.reply ||
            "No pude responder ahora mismo. Intenta reformular tu consulta técnica.",
          articles: Array.isArray(data.recommended_articles) ? data.recommended_articles : [],
          products: Array.isArray(data.recommended_products) ? data.recommended_products : [],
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
          className="mb-3 flex h-[540px] max-h-[82vh] w-[370px] max-w-[calc(100vw-2rem)] flex-col overflow-hidden rounded-2xl border border-[#cde0d0] bg-white shadow-2xl"
        >
          <div className="flex items-center justify-between bg-[#0d2b1b] px-4 py-3 text-white">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#16a34a] text-sm font-bold">
                🌱
              </span>
              <div>
                <p className="text-sm font-extrabold leading-tight">Asesor CortaTuCésped</p>
                <p className="text-[11px] text-emerald-200">
                  Especialista en cortacésped · {region === "ES" ? "Amazon.es" : "Amazon.com"}
                </p>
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
              <div
                key={idx}
                className={`flex flex-col ${m.role === "user" ? "items-end" : "items-start"}`}
              >
                <div
                  className={`max-w-[88%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                    m.role === "user"
                      ? "bg-[#14532d] text-white"
                      : "border border-[#dbe7dd] bg-white text-[#0f1f16]"
                  }`}
                >
                  <p className="whitespace-pre-line text-[13px]">{m.content}</p>
                </div>

                {/* Tarjetas visuales de productos Amazon recomendados */}
                {m.products && m.products.length > 0 && (
                  <div className="mt-2 w-[94%] space-y-2">
                    <p className="px-0.5 text-[10px] font-extrabold uppercase tracking-wider text-[#166534]">
                      Modelos recomendados en Amazon.{region === "ES" ? "es" : "com"}
                    </p>
                    {m.products.map((p, pi) => {
                      const imgKey = `chat-${idx}-${pi}-${p.image_url || ""}`;
                      const showPhoto = Boolean(p.image_url && !brokenImages[imgKey]);
                      const isLiveESPrice = Boolean(
                        p.region === "ES" && p.live === true && p.price_display
                      );
                      return (
                        <div
                          key={`${p.title}-${pi}`}
                          className="rounded-xl border border-[#cde0d0] bg-white p-2.5 shadow-xs transition hover:border-[#16a34a]"
                        >
                          <div className="flex items-start gap-2.5">
                            {showPhoto && (
                              <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg border border-[#e5efe7] bg-white p-1">
                                <img
                                  src={p.image_url as string}
                                  alt={p.title}
                                  loading="lazy"
                                  onError={() =>
                                    setBrokenImages((prev) => ({ ...prev, [imgKey]: true }))
                                  }
                                  className="h-full w-full object-contain"
                                />
                              </div>
                            )}
                            <div className="min-w-0 flex-1">
                              {p.badge && (
                                <span className="inline-block rounded-full bg-[#e9f7ec] px-2 py-0.5 text-[10px] font-bold text-[#14532d]">
                                  {p.badge}
                                </span>
                              )}
                              <p className="mt-1 line-clamp-2 text-xs font-extrabold leading-snug text-[#07190f]">
                                {p.title}
                              </p>
                              {isLiveESPrice && (
                                <div className="mt-1 flex flex-wrap items-center gap-1.5">
                                  <span className="text-sm font-extrabold text-[#07190f]">
                                    {p.price_display}
                                  </span>
                                  {p.list_price_display &&
                                    p.list_price_display !== p.price_display && (
                                      <span className="text-[10px] text-[#64748b] line-through">
                                        {p.list_price_display}
                                      </span>
                                    )}
                                  {p.savings_percentage && p.savings_percentage > 0 && (
                                    <span className="rounded-full bg-[#16a34a] px-1.5 py-0.5 text-[10px] font-extrabold text-white">
                                      -{p.savings_percentage}%
                                    </span>
                                  )}
                                  {p.is_out_of_stock ? (
                                    <span className="text-[10px] font-bold text-amber-700">
                                      ⚠️ Sin stock
                                    </span>
                                  ) : (
                                    p.in_stock && (
                                      <span className="text-[10px] font-bold text-[#15803d]">
                                        ✓ En stock
                                      </span>
                                    )
                                  )}
                                </div>
                              )}
                              {!isLiveESPrice && p.summary && (
                                <p className="mt-1 line-clamp-2 text-[11px] leading-snug text-[#4b5d52]">
                                  {p.summary}
                                </p>
                              )}
                            </div>
                          </div>
                          <div className="mt-2 flex items-center justify-end border-t border-[#ebf2ec] pt-2">
                            <a
                              href={p.url}
                              target="_blank"
                              rel="nofollow sponsored noopener noreferrer"
                              onClick={() => trackProductClick(p)}
                              className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#fbbf24] to-[#f59e0b] px-3 py-1 text-[11px] font-extrabold text-[#0f172a] shadow-xs transition hover:brightness-95"
                            >
                              {p.cta_label ||
                                (p.region === "ES" || region === "ES"
                                  ? isLiveESPrice
                                    ? "Ver oferta en Amazon.es"
                                    : "Ver precio en Amazon.es"
                                  : "Ver precio en Amazon.com")}{" "}
                              →
                            </a>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {m.articles && m.articles.length > 0 && (
                  <div className="mt-2 w-[94%] space-y-1.5">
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
