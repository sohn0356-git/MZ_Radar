"use client";

import { Bookmark, Share2, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { FeedItem, Meme } from "@/lib/types";
import { SafeImage } from "@/components/safe-image";
import { labelForTrend } from "@/lib/labels";

export function FeedView({
  items,
  savedIds,
  onToggleSave,
  onOpenMeme
}: {
  items: { item: FeedItem; meme: Meme }[];
  savedIds: string[];
  onToggleSave: (id: string) => void;
  onOpenMeme: (meme: Meme) => void;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [muted, setMuted] = useState(true);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [region,setRegion]=useState<"kr"|"global">("kr");
  const visibleItems = items.filter(({meme})=> (meme.categories.includes("Global Memes")?"global":"kr")===region).sort((a,b)=>Date.parse(b.item.publishedAt)-Date.parse(a.item.publishedAt));
  function changeRegion(next:"kr"|"global"){setRegion(next);setActiveIndex(0);containerRef.current?.scrollTo({top:0});}


  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;
    const onScroll = () => {
      const height = container.clientHeight || 1;
      setActiveIndex(Math.round(container.scrollTop / height));
    };
    container.addEventListener("scroll", onScroll, { passive: true });
    return () => container.removeEventListener("scroll", onScroll);
  }, [visibleItems.length]);

  return (
    <section className="feed-shell">
      <div className="shorts-heading" style={{display:"flex",gap:8,justifyContent:"center",pointerEvents:"auto"}}>{(["kr","global"] as const).map(r=><button key={r} type="button" aria-pressed={region===r} onClick={()=>changeRegion(r)} style={{border:0,borderRadius:24,padding:"8px 16px",background:region===r?"#d9ff73":"#211b40",color:region===r?"#211b40":"white",fontWeight:700}}>{r==="kr"?"국내 밈":"해외 밈"}</button>)}</div>
      {!visibleItems.length && (
        <div className="feed-empty">
          <strong>검증된 피드 미디어가 아직 없습니다</strong>
          <p>정확한 이미지나 영상 출처가 확인된 밈만 피드에 표시합니다.</p>
        </div>
      )}
      {visibleItems.length > 0 && (
        <div className="feed-list" ref={containerRef}>
          {visibleItems.map(({ item, meme }, index) => (
            <FeedCard
              key={`${item.id}-${index}`}
              item={item}
              meme={meme}
              active={index === activeIndex}
              muted={muted}
              saved={savedIds.includes(meme.id)}
              onToggleMute={() => setMuted((current) => !current)}
              onToggleSave={() => onToggleSave(meme.id)}
              onOpen={() => onOpenMeme(meme)}
            />
          ))}
        </div>
      )}
    </section>
  );
}

function FeedCard({
  item,
  meme,
  active,
  muted,
  saved,
  onToggleMute,
  onToggleSave,
  onOpen
}: {
  item: FeedItem;
  meme: Meme;
  active: boolean;
  muted: boolean;
  saved: boolean;
  onToggleMute: () => void;
  onToggleSave: () => void;
  onOpen: () => void;
}) {
  const videoId = [item.youtubeVideoId, youtubeId(item.mediaUrl), youtubeId(item.sourceUrl)].find(v=>v&&/^[\w-]{11}$/.test(v));
  const social = [item.mediaUrl,item.sourceUrl].map(socialEmbed).find(Boolean);
  const embedSrc = videoId
    ? `https://www.youtube.com/embed/${videoId}?autoplay=1&loop=1&playlist=${videoId}&mute=${muted ? 1 : 0}&playsinline=1&controls=1&rel=0${item.youtubeTimestamp ? `&start=${timestampToSeconds(item.youtubeTimestamp)}` : ""}`
    : social?.embed || "";

  return (
    <article className="feed-card">
      {active && embedSrc ? (
        <iframe
          className="feed-video"
          src={embedSrc}
          title={meme.title}
          allow="autoplay; encrypted-media; picture-in-picture"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
        />
      ) : (
        <SafeImage src={item.thumbnailUrl} label={meme.title} loading={active ? "eager" : "lazy"} />
      )}
      {!social && <button className="sound-chip" type="button" onClick={onToggleMute}>
        {muted ? <VolumeX size={16} /> : <Volume2 size={16} />}
      </button>}
      <div className="feed-info">
        <span className="badge hot">{social?.platform || (videoId?"YouTube":labelForTrend(item.trendStatus))}</span>
        <h2>{meme.title}</h2>
        <p>{item.shortCaption || meme.shortDescription}</p>{(videoId||social)&&<a className="feed-source-link" href={videoId?"https://www.youtube.com/watch?v="+videoId:social?.url} target="_blank" rel="noreferrer">원본 영상 열기 ↗</a>}
        <button className="primary-btn" type="button" onClick={onOpen}>
          자세히 보기
        </button>
      </div>
      <div className="feed-actions">
        <button className="icon-btn" type="button" onClick={onToggleSave} aria-label={saved ? "저장 취소" : "저장"}>
          <Bookmark size={26} fill={saved ? "currentColor" : "none"} /><small>저장</small>
        </button>
        <button
          className="icon-btn"
          type="button"
          aria-label="공유"
          onClick={async () => {try {if(navigator.share) await navigator.share({title:meme.title,text:meme.shortDescription,url:location.href});else await navigator.clipboard.writeText(location.href);}catch{}}}
        >
          <Share2 size={26} /><small>공유</small>
        </button>
      </div>
    </article>
  );
}

function timestampToSeconds(timestamp: string) {
  const parts = timestamp.split(":").map((part) => Number(part));
  if (parts.some(Number.isNaN)) return 0;
  return parts.reduce((total, part) => total * 60 + part, 0);
}

function youtubeId(value:string){try{const u=new URL(value);const h=u.hostname.toLowerCase();const p=u.pathname.split("/").filter(Boolean);if(h==="youtu.be")return p[0];if(["youtube.com","www.youtube.com","m.youtube.com","www.youtube-nocookie.com"].includes(h))return u.searchParams.get("v")||(["shorts","embed","live"].includes(p[0])?p[1]:null);return null;}catch{return null;}}

function socialEmbed(value:string){try{const u=new URL(value);const p=u.pathname.split("/").filter(Boolean);if(["instagram.com","www.instagram.com"].includes(u.hostname)&&["reel","reels","p"].includes(p[0])&&/^[A-Za-z0-9_-]+$/.test(p[1]||""))return {platform:"Instagram",embed:"https://www.instagram.com/reel/"+p[1]+"/embed/",url:u.href};if(["tiktok.com","www.tiktok.com"].includes(u.hostname)&&p[1]==="video"&&/^\d+$/.test(p[2]||""))return {platform:"TikTok",embed:"https://www.tiktok.com/player/v1/"+p[2]+"?autoplay=1&loop=1",url:u.href};return null;}catch{return null;}}
