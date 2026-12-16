import { readFile } from "node:fs/promises";
import path from "node:path";
import { ImageResponse } from "next/og";
import { site } from "@/lib/site";

export const OG_SIZE = { width: 1200, height: 630 } as const;
export const OG_CONTENT_TYPE = "image/png";

let cachedFonts: { regular: Buffer; bold: Buffer } | null = null;

async function loadFonts() {
  if (cachedFonts) return cachedFonts;
  const dir = path.join(process.cwd(), "assets", "fonts");
  const [regular, bold] = await Promise.all([
    readFile(path.join(dir, "RedditSans-Regular.ttf")),
    readFile(path.join(dir, "RedditSans-Bold.ttf")),
  ]);
  cachedFonts = { regular, bold };
  return cachedFonts;
}

export interface OgCardProps {
  eyebrow: string;
  title: string;
  subtitle: string;
  badge?: string;
  stats?: { label: string; value: string }[];
  tags?: string[];
  accent?: string;
  dark?: boolean;
  /** A square SVG in /brands, set above the title. */
  logo?: string;
}

/** An SVG as a data URI, which is the only way the card renderer takes one. */
async function loadLogo(logo: string) {
  const svg = await readFile(path.join(process.cwd(), "public", "brands", path.basename(logo)));
  return `data:image/svg+xml;base64,${svg.toString("base64")}`;
}

/**
 * Editorial monograph Open Graph / Twitter card renderer (1200x630).
 * Uses bundled local fonts so build-time static prerendering works reliably offline and on Cloudflare Workers.
 */
export async function renderOgCard({
  eyebrow,
  title,
  subtitle,
  badge,
  stats = [],
  tags = [],
  accent = "#c84b31",
  dark = false,
  logo,
}: OgCardProps) {
  const mark = logo && (await loadLogo(logo));
  const { regular, bold } = await loadFonts();

  const bg = dark ? "#141312" : "#f7f4ee";
  const surface = dark ? "#1d1b1a" : "#efeae0";
  const fg = dark ? "#f5f2eb" : "#1c1917";
  const muted = dark ? "#a8a196" : "#645d54";
  const rule = dark ? "rgba(255,255,255,0.12)" : "rgba(28,25,23,0.12)";
  const cropColor = dark ? "rgba(255,255,255,0.28)" : "rgba(28,25,23,0.28)";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          backgroundColor: bg,
          color: fg,
          fontFamily: "Reddit Sans",
          padding: "56px 68px",
          position: "relative",
        }}
      >
        {/* Subtle printer's crop marks */}
        <div style={{ position: "absolute", top: 28, left: 28, width: 18, height: 18, borderTop: `2px solid ${cropColor}`, borderLeft: `2px solid ${cropColor}`, display: "flex" }} />
        <div style={{ position: "absolute", top: 28, right: 28, width: 18, height: 18, borderTop: `2px solid ${cropColor}`, borderRight: `2px solid ${cropColor}`, display: "flex" }} />
        <div style={{ position: "absolute", bottom: 28, left: 28, width: 18, height: 18, borderBottom: `2px solid ${cropColor}`, borderLeft: `2px solid ${cropColor}`, display: "flex" }} />
        <div style={{ position: "absolute", bottom: 28, right: 28, width: 18, height: 18, borderBottom: `2px solid ${cropColor}`, borderRight: `2px solid ${cropColor}`, display: "flex" }} />

        {/* Header row */}
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", width: "100%" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{ width: 32, height: 2, backgroundColor: accent, display: "flex" }} />
            <span
              style={{
                fontSize: 16,
                letterSpacing: "0.18em",
                textTransform: "uppercase",
                color: muted,
                fontWeight: 700,
              }}
            >
              {eyebrow}
            </span>
          </div>

          {badge && (
            <div
              style={{
                display: "flex",
                alignItems: "center",
                gap: 10,
                backgroundColor: surface,
                border: `1px solid ${rule}`,
                borderRadius: 999,
                padding: "8px 18px",
                fontSize: 16,
                color: fg,
              }}
            >
              <div style={{ width: 9, height: 9, borderRadius: 999, backgroundColor: accent, display: "flex" }} />
              <span>{badge}</span>
            </div>
          )}
        </div>

        {/* Main headline block */}
        <div style={{ display: "flex", flexDirection: "column", gap: 22, maxWidth: 980 }}>
          {/* eslint-disable-next-line @next/next/no-img-element, jsx-a11y/alt-text -- drawn into a PNG, not a page */}
          {mark && <img src={mark} width={92} height={92} />}
          <div
            style={{
              fontSize: title.length > 42 ? 52 : 66,
              fontWeight: 700,
              lineHeight: 1.06,
              letterSpacing: "-0.025em",
              display: "flex",
            }}
          >
            {title}
          </div>
          <div
            style={{
              fontSize: 25,
              lineHeight: 1.45,
              color: muted,
              maxWidth: 900,
              display: "flex",
            }}
          >
            {subtitle}
          </div>
          {tags.length > 0 && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10, marginTop: 4 }}>
              {tags.slice(0, 6).map((tag) => (
                <span
                  key={tag}
                  style={{
                    fontSize: 16,
                    padding: "7px 15px",
                    borderRadius: 999,
                    backgroundColor: surface,
                    border: `1px solid ${rule}`,
                    color: fg,
                  }}
                >
                  {tag}
                </span>
              ))}
            </div>
          )}
        </div>

        {/* Footer proof strip */}
        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "space-between",
            borderTop: `1px solid ${rule}`,
            paddingTop: 24,
            gap: 24,
            width: "100%",
          }}
        >
          <div style={{ display: "flex", gap: 32, flexShrink: 1 }}>
            {stats.map((s) => (
              <div key={s.label} style={{ display: "flex", flexDirection: "column", gap: 4 }}>
                <span
                  style={{
                    fontSize: 12,
                    letterSpacing: "0.14em",
                    textTransform: "uppercase",
                    color: muted,
                  }}
                >
                  {s.label}
                </span>
                <span style={{ fontSize: 21, fontWeight: 700, color: fg }}>{s.value}</span>
              </div>
            ))}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 14, flexShrink: 0 }}>
            <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-end", gap: 2 }}>
              <span style={{ fontSize: 22, fontWeight: 700, color: fg }}>{site.name}</span>
              <span style={{ fontSize: 14, color: muted }}>
                {site.location.city}, {site.location.country} · {site.location.timeZoneLabel}
              </span>
            </div>
            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: 999,
                border: `1.5px solid ${accent}`,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 24,
                fontWeight: 700,
                color: accent,
              }}
            >
              {site.name.charAt(0)}.
            </div>
          </div>
        </div>
      </div>
    ),
    {
      ...OG_SIZE,
      fonts: [
        { name: "Reddit Sans", data: regular, style: "normal", weight: 400 },
        { name: "Reddit Sans", data: bold, style: "normal", weight: 700 },
      ],
    }
  );
}
