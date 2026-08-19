import { useState, useEffect } from "react";

type Lang = "en" | "tr";

const PDF_URLS: Record<Lang, string> = {
  en: "/menu-en.pdf",
  tr: "/menu-tr.pdf",
};

const LABELS = {
  en: {
    lang: "English",
    tagline: "Please select your language",
    sub: "to view our menu",
    back: "← Back",
    loading: "Loading menu…",
    fallback: "Unable to display the PDF in your browser.",
    download: "Download Menu",
  },
  tr: {
    lang: "Türkçe",
    tagline: "Lütfen dilinizi seçin",
    sub: "menümüzü görüntülemek için",
    back: "← Geri",
    loading: "Menü yükleniyor…",
    fallback: "PDF tarayıcınızda görüntülenemiyor.",
    download: "Menüyü İndir",
  },
};

export default function App() {
  const [selected, setSelected] = useState<Lang | null>(null);

  // Sync <html lang> with selected language
  useEffect(() => {
    const deviceLang = navigator.language?.toLowerCase() ?? "";
    const isTurkish = deviceLang.startsWith("tr");
    document.documentElement.lang = selected ?? (isTurkish ? "tr" : "en");
  }, [selected]);

  useEffect(() => {
    if (selected) {
      document.body.classList.add("pdf-open");
    } else {
      document.body.classList.remove("pdf-open");
    }
    return () => document.body.classList.remove("pdf-open");
  }, [selected]);

  return (
    <div className="min-h-full flex flex-col">
      {selected ? (
        <PDFView lang={selected} onBack={() => setSelected(null)} />
      ) : (
        <LangSelector onSelect={setSelected} />
      )}
    </div>
  );
}

function LangSelector({ onSelect }: { onSelect: (l: Lang) => void }) {
  return (
    <div
      className="flex flex-col items-center justify-center min-h-screen px-6 py-12 relative"
      style={{ background: "var(--color-cream)" }}
    >
      {/* Subtle texture overlay */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.035]"
        style={{
          backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%235c4a32' fill-opacity='1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
        }}
      />

      <div className="relative z-10 flex flex-col items-center text-center max-w-sm w-full">
        {/* Logo / Hotel Name */}
        <div className="mb-2">
          <p
            className="uppercase tracking-[0.25em] text-xs font-medium mb-3"
            style={{ color: "var(--color-gold)", fontFamily: "var(--font-body)" }}
          >
            Hilton Garden Inn
          </p>
          <h1
            className="text-4xl sm:text-5xl leading-tight mb-1"
            style={{ fontFamily: "var(--font-display)", color: "var(--color-bark)" }}
          >
            Restaurant
          </h1>
          <div
            className="mx-auto mt-4 mb-6 h-px w-16"
            style={{ background: "var(--color-gold)" }}
          />
        </div>

        {/* Tagline */}
        <div className="mb-10">
          <p
            className="text-base font-light leading-relaxed"
            style={{ color: "var(--color-bark-light)", fontFamily: "var(--font-body)" }}
          >
            Please select your language
            <span className="block text-sm mt-0.5" style={{ color: "var(--color-gold)" }}>
              · Lütfen dilinizi seçin ·
            </span>
          </p>
        </div>

        {/* Language Buttons */}
        <div className="flex flex-col gap-4 w-full">
          <LangButton
            label="English"
            sublabel="View Menu"
            onClick={() => onSelect("en")}
          />
          <LangButton
            label="Türkçe"
            sublabel="Menüyü Görüntüle"
            onClick={() => onSelect("tr")}
          />
        </div>
      </div>

      {/* Bottom ornament */}
      <div
        className="absolute bottom-8 left-0 right-0 flex justify-center"
        style={{ color: "var(--color-cream-dark)" }}
      >
        <svg width="80" height="12" viewBox="0 0 80 12" fill="none">
          <line x1="0" y1="6" x2="34" y2="6" stroke="currentColor" strokeWidth="1" />
          <circle cx="40" cy="6" r="3" fill="none" stroke="currentColor" strokeWidth="1" />
          <line x1="46" y1="6" x2="80" y2="6" stroke="currentColor" strokeWidth="1" />
        </svg>
      </div>
    </div>
  );
}

function LangButton({
  label,
  sublabel,
  onClick,
}: {
  label: string;
  sublabel: string;
  onClick: () => void;
}) {
  const [pressed, setPressed] = useState(false);

  return (
    <button
      onClick={onClick}
      onMouseDown={() => setPressed(true)}
      onMouseUp={() => setPressed(false)}
      onMouseLeave={() => setPressed(false)}
      onTouchStart={() => setPressed(true)}
      onTouchEnd={() => setPressed(false)}
      className="w-full py-5 px-6 rounded-lg flex items-center justify-between transition-all duration-200 active:scale-[0.98]"
      style={{
        background: pressed ? "var(--color-bark)" : "var(--color-bark-light)",
        color: "var(--color-cream)",
        boxShadow: pressed
          ? "0 1px 4px rgba(92,74,50,0.15)"
          : "0 2px 12px rgba(92,74,50,0.18)",
        transform: pressed ? "scale(0.98)" : "scale(1)",
      }}
    >
      <span style={{ fontFamily: "var(--font-display)" }} className="text-xl font-normal italic">
        {label}
      </span>
      <span
        className="text-xs font-light tracking-widest uppercase opacity-80"
        style={{ fontFamily: "var(--font-body)" }}
      >
        {sublabel}
      </span>
    </button>
  );
}

function PDFView({ lang, onBack }: { lang: Lang; onBack: () => void }) {
  const labels = LABELS[lang];
  const url = PDF_URLS[lang];

  return (
    <div className="flex flex-col" style={{ height: "100dvh" }}>
      {/* Top bar */}
      <div
        className="flex items-center justify-between px-4 py-3 shrink-0"
        style={{
          background: "var(--color-bark)",
          color: "var(--color-cream)",
        }}
      >
        <button
          onClick={onBack}
          className="flex items-center gap-1.5 text-sm font-light transition-opacity hover:opacity-70 active:opacity-50"
          style={{ fontFamily: "var(--font-body)", color: "var(--color-cream)" }}
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
            <path
              d="M10 3L5 8L10 13"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          {labels.back}
        </button>

        <p
          className="text-sm tracking-widest uppercase"
          style={{ fontFamily: "var(--font-body)", color: "var(--color-gold)" }}
        >
          Menu
        </p>

        <a
          href={url}
          download
          className="text-xs font-light underline underline-offset-2 opacity-70 hover:opacity-100 transition-opacity"
          style={{ fontFamily: "var(--font-body)", color: "var(--color-cream)" }}
        >
          {labels.download}
        </a>
      </div>

      {/* PDF Viewer */}
      <div className="flex-1 overflow-hidden">
        <object
          data={url}
          type="application/pdf"
          className="pdf-frame"
          aria-label={lang === "en" ? "English menu PDF" : "Türkçe menü PDF"}
        >
          {/* Fallback for browsers that can't display PDFs inline */}
          <div
            className="flex flex-col items-center justify-center h-full gap-6 px-6 text-center"
            style={{ background: "var(--color-cream)" }}
          >
            <div
              className="w-16 h-16 rounded-full flex items-center justify-center"
              style={{ background: "var(--color-cream-dark)" }}
            >
              <svg width="28" height="28" viewBox="0 0 28 28" fill="none">
                <path
                  d="M8 4h8l6 6v14a2 2 0 01-2 2H8a2 2 0 01-2-2V6a2 2 0 012-2z"
                  stroke="var(--color-bark-light)"
                  strokeWidth="1.5"
                  fill="none"
                />
                <path
                  d="M16 4v6h6"
                  stroke="var(--color-bark-light)"
                  strokeWidth="1.5"
                />
              </svg>
            </div>
            <p
              className="text-sm font-light"
              style={{ color: "var(--color-bark-light)", fontFamily: "var(--font-body)" }}
            >
              {labels.fallback}
            </p>
            <a
              href={url}
              download
              className="px-6 py-3 rounded text-sm font-medium transition-opacity hover:opacity-80"
              style={{
                background: "var(--color-bark)",
                color: "var(--color-cream)",
                fontFamily: "var(--font-body)",
              }}
            >
              {labels.download}
            </a>
          </div>
        </object>
      </div>
    </div>
  );
}
