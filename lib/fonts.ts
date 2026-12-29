import { El_Messiri, Figtree, Playfair_Display, Tajawal } from "next/font/google";

// Downloaded when the site is built and served from our own files
const playfair = Playfair_Display({ subsets: ["latin"], weight: ["400", "500", "600"], variable: "--f-playfair" });
const figtree = Figtree({ subsets: ["latin"], variable: "--f-figtree" });
const messiri = El_Messiri({ subsets: ["arabic"], weight: ["500", "600"], variable: "--f-messiri", preload: false });
const tajawal = Tajawal({ subsets: ["arabic"], weight: ["400", "500", "700"], variable: "--f-tajawal", preload: false });

export const fonts = [playfair, figtree, messiri, tajawal].map((f) => f.variable).join(" ");
