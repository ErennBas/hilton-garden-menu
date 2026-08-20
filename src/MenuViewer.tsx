import { useState } from "react";
import { TransformComponent, TransformWrapper } from "react-zoom-pan-pinch";

export default function MenuViewer({
  pages,
  loadingLabel,
  fallbackLabel,
  downloadUrl,
  downloadLabel,
}: {
  pages: string[];
  loadingLabel: string;
  fallbackLabel: string;
  downloadUrl: string;
  downloadLabel: string;
}) {
  const [loaded, setLoaded] = useState(0);
  const [failed, setFailed] = useState(false);
  const ready = loaded > 0 && !failed;

  return (
    <div className="relative h-full" style={{ background: "var(--color-cream-dark)" }}>
      {!ready && (
        <div
          className="absolute inset-0 z-10 flex flex-col items-center justify-center gap-6 px-6 text-center"
          style={{ background: "var(--color-cream)" }}
        >
          {failed ? (
            <>
              <p
                className="text-sm font-light"
                style={{ color: "var(--color-bark-light)", fontFamily: "var(--font-body)" }}
              >
                {fallbackLabel}
              </p>
              <a
                href={downloadUrl}
                download
                className="px-6 py-3 rounded text-sm font-medium"
                style={{
                  background: "var(--color-accent)",
                  color: "var(--color-charcoal)",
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

      <TransformWrapper
        minScale={1}
        maxScale={4}
        initialScale={1}
        centerOnInit={false}
        disablePadding
        doubleClick={{ mode: "toggle", step: 0.9 }}
        pinch={{ step: 5 }}
        wheel={{ step: 0.15 }}
      >
        <TransformComponent
          wrapperClass="menu-zoom-wrapper"
          contentClass="menu-zoom-content"
          wrapperStyle={{ width: "100%", height: "100%" }}
          contentStyle={{ width: "100%" }}
        >
          <div className="menu-pages">
            {pages.map((src) => (
              <img
                key={src}
                src={src}
                alt=""
                width={2710}
                height={1701}
                decoding="async"
                draggable={false}
                onLoad={() => setLoaded((count) => count + 1)}
                onError={() => setFailed(true)}
              />
            ))}
          </div>
        </TransformComponent>
      </TransformWrapper>
    </div>
  );
}
