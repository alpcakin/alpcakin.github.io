import satori from "satori";
import { SITE } from "@/config";
import { longDate, readingMinutes } from "@/utils/postMeta";
import loadGoogleFonts from "../loadGoogleFont";
import { OG, cardFrame, el } from "./frame";

export default async post => {
  const hostname = new URL(SITE.website).hostname.replace(/^www\./, "");
  const kicker = `Writing · ${hostname}`;
  const meta = `${post.data.author} · ${longDate(post.data.pubDatetime, post.data.timezone)} · ${readingMinutes(post)} min read`;

  return satori(
    cardFrame([
      el("div", { fontSize: 22, color: OG.faint }, kicker),
      el(
        "div",
        {
          display: "-webkit-box",
          overflow: "hidden",
          lineClamp: 3,
          boxOrient: "vertical",
          marginTop: 22,
          fontSize: 54,
          fontWeight: 600,
          lineHeight: 1.15,
          letterSpacing: "-1.5px",
        },
        post.data.title
      ),
      el(
        "div",
        {
          display: "-webkit-box",
          overflow: "hidden",
          lineClamp: 2,
          boxOrient: "vertical",
          marginTop: 18,
          fontSize: 26,
          lineHeight: 1.4,
          color: OG.muted,
        },
        post.data.description
      ),
      el("div", { marginTop: "auto", fontSize: 22, color: OG.faint }, meta),
    ]),
    {
      width: OG.width,
      height: OG.height,
      embedFont: true,
      fonts: await loadGoogleFonts(
        kicker + post.data.title + post.data.description + meta
      ),
    }
  );
};
