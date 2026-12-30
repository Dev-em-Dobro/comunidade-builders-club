import { Bebas_Neue, Inter } from "next/font/google";

// Letras do evento (F171 e F172): sem preload, para não pesar nas outras telas.
export const bebas = Bebas_Neue({
  subsets: ["latin"],
  weight: "400",
  display: "swap",
  preload: false,
});
export const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  preload: false,
});
