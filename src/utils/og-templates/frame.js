/**
 * Shared frame for Open Graph images (satori element trees). Mirrors the
 * site: the hex-lattice ground (a pre-rendered PNG, src/assets/og/ground.png)
 * with one card centred on it.
 */
import fs from "node:fs";
import path from "node:path";

export const OG = {
  width: 1200,
  height: 630,
  ground: "#090b0f",
  card: "#111214",
  text: "#ededef",
  muted: "#a1a3a9",
  faint: "#83868d",
  line: "rgba(255,255,255,0.08)",
  live: "#30d158",
  font: "Geist",
};

export const el = (type, style, children) => ({
  type,
  props: { style, children },
});

/** A file from the repo as a data URI (OG images render at build time). */
export function dataUri(relativePath, mime) {
  const file = path.join(process.cwd(), relativePath);
  return `data:${mime};base64,${fs.readFileSync(file).toString("base64")}`;
}

let ground;

/** @param {object[]} children  satori children inside the card */
export function cardFrame(children) {
  ground ??= dataUri("src/assets/og/ground.png", "image/png");
  return el(
    "div",
    {
      position: "relative",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      width: "100%",
      height: "100%",
      backgroundColor: OG.ground,
      color: OG.text,
      fontFamily: OG.font,
    },
    [
      {
        type: "img",
        props: {
          src: ground,
          width: OG.width,
          height: OG.height,
          style: { position: "absolute", top: 0, left: 0 },
        },
      },
      el(
        "div",
        {
          display: "flex",
          flexDirection: "column",
          width: 880,
          height: 430,
          padding: "56px 64px",
          backgroundColor: OG.card,
          border: `1px solid ${OG.line}`,
          borderRadius: 28,
          boxShadow: "0 40px 120px rgba(0,0,0,0.55)",
        },
        children
      ),
    ]
  );
}
