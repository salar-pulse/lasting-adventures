import { DM_Sans, Figtree, Fraunces, Kumbh_Sans, Libre_Baskerville, Newsreader, Nunito_Sans, Outfit, Source_Sans_3, Source_Serif_4 } from "next/font/google";

const figtree = Figtree({ subsets: ["latin"], variable: "--font-figtree", display: "swap" });
const kumbh = Kumbh_Sans({ subsets: ["latin"], variable: "--font-kumbh", display: "swap" });
const sourceSans = Source_Sans_3({ subsets: ["latin"], variable: "--font-source-sans", display: "swap" });
const nunito = Nunito_Sans({ subsets: ["latin"], variable: "--font-nunito", display: "swap" });
const outfit = Outfit({ subsets: ["latin"], variable: "--font-outfit", display: "swap" });
const dmSans = DM_Sans({ subsets: ["latin"], variable: "--font-dm-sans", display: "swap" });
const fraunces = Fraunces({ subsets: ["latin"], variable: "--font-fraunces", display: "swap" });
const newsreader = Newsreader({ subsets: ["latin"], variable: "--font-newsreader", display: "swap" });
const libre = Libre_Baskerville({ subsets: ["latin"], weight: ["400", "700"], variable: "--font-libre", display: "swap" });
const sourceSerif = Source_Serif_4({ subsets: ["latin"], variable: "--font-source-serif", display: "swap" });

export const siteFontClass = [figtree, kumbh, sourceSans, nunito, outfit, dmSans, fraunces, newsreader, libre, sourceSerif].map((font) => font.variable).join(" ");
