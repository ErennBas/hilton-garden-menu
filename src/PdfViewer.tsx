import { useEffect, useRef, useState } from "react";
import { getDocument, GlobalWorkerOptions } from "pdfjs-dist";
import pdfWorker from "pdfjs-dist/build/pdf.worker.min.mjs?url";

GlobalWorkerOptions.workerSrc = pdfWorker;

export default function PdfViewer({
  url,
  loadingLabel,
  fallbackLabel,
  downloadLabel,
}: {
  url: string;
  loadingLabel: string;
  fallbackLabel: string;
  downloadLabel: string;
}) {
  const hostRef = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(0);
  const [status, setStatus] = useState<"loading" | "ready" | "error">("loading");

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const observer = new ResizeObserver((entries) => {
      const nextWidth = Math.floor(entries[0]?.contentRect.width ?? 0);
      if (nextWidth > 0) setWidth(nextWidth);
    });

    observer.observe(host);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const host = hostRef.current;
    if (!host || width === 0) return;

    let cancelled = false;
    const task = getDocument({ url, withCredentials: false });

    setStatus("loading");
    host.replaceChildren();

    task.promise
      .then(async (pdf) => {
        for (let pageNumber = 1; pageNumber <= pdf.numPages; pageNumber += 1) {
          if (cancelled) return;

          const page = await pdf.getPage(pageNumber);
          const unscaled = page.getViewport({ scale: 1 });
          const dpr = Math.min(window.devicePixelRatio || 1, 2);
          const viewport = page.getViewport({ scale: (width / unscaled.width) * dpr });

          const canvas = document.createElement("canvas");
          canvas.className = "pdf-page";
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          canvas.style.width = `${Math.floor(viewport.width / dpr)}px`;
          canvas.style.height = `${Math.floor(viewport.height / dpr)}px`;

          host.appendChild(canvas);
          await page.render({ canvas, viewport }).promise;
        }

        if (!cancelled) setStatus("ready");
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });

    return () => {
      cancelled = true;
      void task.destroy();
    };
  }, [url, width]);

  return (
    <div
      className="relative h-full overflow-y-auto overflow-x-hidden"
      style={{
        background: "var(--color-cream-dark)",
        WebkitOverflowScrolling: "touch",
      }}
    >
      {status !== "ready" && (
        <div
          className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-6 px-6 text-center"
          style={{ background: "var(--color-cream)" }}
        >
          {status === "error" ? (
            <>
              <p
                className="text-sm font-light"
                style={{ color: "var(--color-bark-light)", fontFamily: "var(--font-body)" }}
              >
                {fallbackLabel}
              </p>
              <a
                href={url}
                download
                className="px-6 py-3 rounded text-sm font-medium"
                style={{
                  background: "var(--color-bark)",
                  color: "var(--color-cream)",
                  fontFamily: "var(--font-body)",
                }}
              >
                {downloadLabel}
              </a>
            </>
          ) : (
            <p
              className="text-sm font-light"
              style={{ color: "var(--color-bark-light)", fontFamily: "var(--font-body)" }}
            >
              {loadingLabel}
            </p>
          )}
        </div>
      )}
      <div ref={hostRef} className="pdf-pages" />
    </div>
  );
}
