"use client";

import { Bookmark, ExternalLink, Share2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { FeedItem, Meme } from "@/lib/types";
import { SafeImage } from "@/components/safe-image";
import { memePoster } from "@/lib/meme-poster";
import { YoutubeFeedPlayer } from "@/components/youtube-feed-player";

export function FeedView({
  items,
  savedIds,
  onToggleSave,
  onOpenMeme,
  onPlayed,
  onWatch
}: {
  items: { item: FeedItem; meme: Meme }[];
  savedIds: string[];
  onToggleSave: (id: string) => void;
  onOpenMeme: (meme: Meme) => void;
  onPlayed: (id:string)=>void;
  onWatch:(id:string,seconds:number,duration:number)=>void;
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [pageVisible, setPageVisible] = useState(true);
  const containerRef = useRef<HTMLDivElement | null>(null);

  const [order]=useState(()=>{let stats:Record<string,{n:number;s:number;r:number}>={};try{stats=JSON.parse(localStorage.getItem("radar-watch-v1")||"{}");}catch{}const score=(id:string)=>{const x=stats[id];return x?(0.65*(x.s+30)/(x.n+3)/30+0.35*(x.r+1.2)/(x.n+3)):0.36;};const ranked=[...items].sort((a,b)=>score(b.item.id)-score(a.item.id)||Date.parse(b.item.publishedAt)-Date.parse(a.item.publishedAt));const fresh=ranked.filter(x=>!stats[x.item.id]);const rest=ranked.filter(x=>stats[x.item.id]);const result:typeof ranked=[];while(rest.length||fresh.length){result.push((result.length%5===4&&fresh.length?fresh.shift():rest.shift()||fresh.shift())!);}return result.map(x=>x.item.id);});
  const positions=new Map(order.map((id,i)=>[id,i]));
  const visibleItems=[...items].sort((a,b)=>(positions.get(a.item.id)??Infinity)-(positions.get(b.item.id)??Infinity)||Date.parse(b.item.publishedAt)-Date.parse(a.item.publishedAt));
  useEffect(() => {
    const sync = () => setPageVisible(document.visibilityState === "visible");
    sync();
    document.addEventListener("visibilitychange", sync);
    return () => document.removeEventListener("visibilitychange", sync);
  }, []);

  function go(delta: number) {
    const list = containerRef.current;
    if (!list) return;
    const index = Math.min(visibleItems.length - 1, Math.max(0, activeIndex + delta));
    list.scrollTo({top: index * list.clientHeight, behavior: "smooth"});
  }

  return (
    <section className="feed-shell">
      {!visibleItems.length && (
        <div className="feed-empty">
          <strong>연결된 영상이 아직 없어요</strong>
          <p>직접 열 수 있는 영상 링크가 있는 밈만 여기에 표시해요.</p>
        </div>
      )}
      {visibleItems.length > 0 && (
        <div className="feed-list" ref={containerRef} tabIndex={0} aria-label="숏폼 피드" onScroll={(event) => {
          const list = event.currentTarget;
          if (list.clientHeight) setActiveIndex(Math.round(list.scrollTop / list.clientHeight));
        }} onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault(); go(event.key === "ArrowDown" ? 1 : -1);
          }
        }}>
          {visibleItems.map(({ item, meme }, index) => (
            <FeedCard
              key={`${item.id}-${index}`}
              item={item}
              meme={meme}
              active={index === activeIndex && pageVisible}
              saved={savedIds.includes(meme.id)}
              onToggleSave={() => onToggleSave(meme.id)}
              onPlayed={()=>onPlayed(meme.id)}
              onWatch={(seconds,duration)=>onWatch(item.id,seconds,duration)}
              onOpen={()=> onOpenMeme(meme)}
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
  saved,
  onToggleSave,
  onOpen,
  onPlayed,
  onWatch
}: {
  item: FeedItem;
  meme: Meme;
  active: boolean;
  saved: boolean;
  onToggleSave: () => void;
  onOpen: () => void;
  onPlayed:()=>void;
  onWatch:(seconds:number,duration:number)=>void;
}) {
  const videoId = [item.youtubeVideoId, youtubeId(item.mediaUrl), youtubeId(item.sourceUrl)].find(v=>v&&/^[\w-]{11}$/.test(v));
  const social = [item.mediaUrl,item.sourceUrl].map(socialEmbed).find(Boolean);
  const embedSrc = social?.embed || "";

  return (
    <article className="feed-card" data-active={active}>
      <div className="shorts-media">
        {active && videoId ? (
          <YoutubeFeedPlayer key={videoId} videoId={videoId} title={meme.title} onPlayed={onPlayed} onWatch={onWatch} start={item.youtubeTimestamp ? timestampToSeconds(item.youtubeTimestamp) : 0} />
        ) : active && embedSrc ? (
          <div className="shorts-player-host">
            <iframe className="shorts-native-frame" src={embedSrc} title={meme.title}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
          </div>
        ) : (
          <SafeImage src={item.thumbnailUrl || meme.thumbnailUrl} label={meme.title} fallbackSrc={memePoster(meme.id)} loading="lazy" />
        )}
      </div>
      <div className="shorts-meta">
        <h2 className="shorts-title">
          <button type="button" onClick={onOpen} title={meme.title} aria-label={meme.title + " 자세히 보기"}>{meme.title}</button>
        </h2>
        {(videoId || social) && (
          <a className="shorts-action" href={item.sourceUrl} target="_blank" rel="noreferrer" aria-label="원본 영상 열기" title="원본 영상 열기">
            <ExternalLink size={17} aria-hidden="true" />
          </a>
        )}
        <button className="shorts-action" type="button" onClick={onToggleSave} aria-label={saved ? "저장 취소" : "저장"} aria-pressed={saved}>
          <Bookmark size={17} fill={saved ? "currentColor" : "none"} aria-hidden="true" />
        </button>
        <button className="shorts-action" type="button" aria-label="공유" onClick={async () => {
          try {
            if (navigator.share) await navigator.share({title:meme.title,url:item.sourceUrl});
            else await navigator.clipboard.writeText(item.sourceUrl);
          } catch { /* Share was dismissed or unavailable. */ }
        }}>
          <Share2 size={17} aria-hidden="true" />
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
