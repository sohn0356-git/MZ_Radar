"use client";

import { Bookmark } from "lucide-react";
import { SafeImage } from "@/components/safe-image";
import { memePoster } from "@/lib/meme-poster";
import type { Meme } from "@/lib/types";

export function MemeCard({
  meme,
  saved,
  onOpen,
  onToggleSave
}: {
  meme: Meme;
  saved: boolean;
  onOpen: (meme: Meme) => void;
  onToggleSave: (id: string) => void;
}) {
  return (
    <article className="meme-card" onClick={() => onOpen(meme)} onKeyDown={e=>{if(e.target===e.currentTarget&&(e.key==="Enter"||e.key===" ")){e.preventDefault();onOpen(meme);}}} role="button" tabIndex={0}>
      <div className="thumb">
        <SafeImage src={meme.thumbnailUrl?.endsWith("icon.svg")?undefined:meme.thumbnailUrl} label={meme.title} fallbackSrc={memePoster(meme.id)} />
      </div>
      <div className="card-copy">
        <div className="card-head">
          <h3>{meme.title}</h3>
          <button
            className="icon-btn"
            type="button"
            aria-label={saved ? "저장 취소" : "저장"}
            title={saved ? "저장 취소" : "저장"}
            onClick={(event) => {
              event.stopPropagation();
              onToggleSave(meme.id);
            }}
          >
            <Bookmark size={18} fill={saved ? "currentColor" : "none"} />
          </button>
        </div>
        

      </div>
    </article>
  );
}
