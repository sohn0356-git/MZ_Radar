import type { Meme } from "./types";

export type MemeRegion = "kr" | "global";

export function memeRegion(meme: Pick<Meme, "categories">): MemeRegion {
  return meme.categories.includes("Global Memes") ? "global" : "kr";
}
