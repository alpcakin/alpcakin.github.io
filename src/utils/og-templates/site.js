import satori from "satori";
import { SITE } from "@/config";
import loadGoogleFonts from "../loadGoogleFont";
import {
  role as ROLE,
  status as STATUS,
  tagline as TAGLINE,
} from "@/data/profile";
import { OG, cardFrame, dataUri, el } from "./frame";

export default async () => {
  const photo = dataUri("src/assets/images/alp-cakin.jpeg", "image/jpeg");

  return satori(
    cardFrame([
      el("div", { display: "flex", alignItems: "center" }, [
        {
          type: "img",
          props: {
            src: photo,
            width: 104,
            height: 104,
            style: {
              borderRadius: 52,
              objectFit: "cover",
              border: `6px solid ${OG.sunSoft}`,
            },
          },
        },
        el(
          "div",
          { display: "flex", flexDirection: "column", marginLeft: 32 },
          [
            el(
              "div",
              {
                fontSize: 60,
                fontWeight: 600,
                lineHeight: 1.1,
                letterSpacing: "-1.5px",
              },
              SITE.author
            ),
            el("div", { marginTop: 10, fontSize: 28, color: OG.muted }, ROLE),
          ]
        ),
      ]),
      el(
        "div",
        { marginTop: 44, fontSize: 30, lineHeight: 1.45, color: OG.text },
        TAGLINE
      ),
      el(
        "div",
        {
          display: "flex",
          alignItems: "center",
          marginTop: "auto",
          fontSize: 22,
          color: OG.muted,
        },
        [
          el("div", {
            width: 12,
            height: 12,
            marginRight: 14,
            borderRadius: 6,
            backgroundColor: OG.live,
          }),
          el("div", {}, STATUS),
        ]
      ),
    ]),
    {
      width: OG.width,
      height: OG.height,
      embedFont: true,
      fonts: await loadGoogleFonts(SITE.author + ROLE + TAGLINE + STATUS),
    }
  );
};
