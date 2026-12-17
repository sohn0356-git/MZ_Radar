"use client";

import { ArrowLeft, Bookmark, ExternalLink, Play, Share2 } from "lucide-react";
import type { Meme } from "@/lib/types";
import { MemeCard } from "@/components/meme-card";
import { SafeImage } from "@/components/safe-image";
import { useState } from "react";

export function MemeDetail({
  meme,
  memes,
  savedIds,
  onBack,
  onToggleSave,
  onOpenMeme
}: {
  meme: Meme;
  memes: Meme[];
  savedIds: string[];
  onBack: () => void;
  onToggleSave: (id: string) => void;
  onOpenMeme: (meme: Meme) => void;
}) {
  const [playing,setPlaying] = useState(false);
  const [shareStatus,setShareStatus] = useState("");
  const saved = savedIds.includes(meme.id);
  const related = meme.relatedMemeIds
    .map((id) => memes.find((candidate) => candidate.id === id))
    .filter(Boolean) as Meme[];
  const primarySource = meme.sources.find((source) => source.isOriginal && source.youtubeVideoId) || meme.sources.find(source => source.youtubeVideoId) || meme.sources[0];
  const primaryFeedItem = meme.feedItems[0];
  const heroImage = primaryFeedItem?.thumbnailUrl || meme.thumbnailUrl;
  const youtubeUrl = primarySource?.youtubeVideoId
    ? `https://www.youtube.com/embed/${primarySource.youtubeVideoId}${primarySource.youtubeTimestamp ? `?start=${timestampToSeconds(primarySource.youtubeTimestamp)}` : ""}`
    : primarySource?.sourceUrl || "";

  return (
    <article className="detail editorial-detail">
      <nav className="editorial-nav"><button type="button" onClick={onBack} aria-label="뒤로"><ArrowLeft size={22}/></button><span>MEME ARCHIVE</span><button type="button" aria-label="공유" onClick={async()=>{try{if(navigator.share)await navigator.share({title:meme.title,text:meme.shortDescription,url:location.href});else{await navigator.clipboard.writeText(meme.title+" "+location.href);setShareStatus("복사했어요");}}catch{setShareStatus("공유하지 못했어요");}}}><Share2 size={21}/></button><button type="button" aria-label={saved?"저장 취소":"저장"} aria-pressed={saved} onClick={()=>onToggleSave(meme.id)}><Bookmark size={22} fill={saved?"currentColor":"none"}/></button></nav>
      {shareStatus&&<small role="status">{shareStatus}</small>}
      <header className="editorial-title"><div className="editorial-kicker">MEME RADAR / DICTIONARY</div><h1>{meme.title}</h1><p>{meme.shortDescription}</p><div className="editorial-meta">{[meme.originDate,meme.originPlatform,meme.originCreator].filter(Boolean).map((v,i)=><span key={i}>{v}</span>)}</div></header>
      {(heroImage||primarySource?.youtubeVideoId)&&<div className="editorial-media">{playing&&primarySource?.youtubeVideoId?<iframe src={youtubeUrl+(youtubeUrl.includes("?")?"&":"?")+"autoplay=1&playsinline=1&rel=0"} title={meme.title} allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen/>:<><SafeImage key={heroImage} src={heroImage} label={meme.title} loading="eager"/>{primarySource?.youtubeVideoId&&<button className="editorial-play" onClick={()=>setPlaying(true)}><Play size={24} fill="currentColor"/> 영상 보기</button>}</>}</div>}
      <Section title="01 / 무슨 뜻인가요?"><p className="editorial-meaning">{meme.meaning}</p></Section>
      {(meme.originDescription||meme.culturalContext)&&<Section title="02 / 어디서 시작됐을까?">{meme.originDescription&&<p>{meme.originDescription}</p>}{meme.culturalContext&&<p>{meme.culturalContext}</p>}</Section>}
      {!!meme.usageExamples.length&&<Section title="03 / 이렇게 써보세요">{meme.usageExamples.map((e,i)=><div className="editorial-example" key={i}><small>{e.situation}</small><blockquote>{e.exampleText}</blockquote>{e.explanation&&e.explanation!==meme.meaning&&<p>{e.explanation}</p>}</div>)}</Section>}
      {!!meme.toneTags.length&&<Section title="말투와 분위기"><div className="badge-row">{meme.toneTags.map(tag=><span className="badge" key={tag}>{tag}</span>)}</div></Section>}
      {!!Object.keys(meme.intensity).length&&<Section title="표현 강도">{Object.entries(meme.intensity).map(([label,value])=><div className="meter-row" key={label}><span>{label}</span><progress max={100} value={value}/><b>{value}%</b></div>)}</Section>}
      {!!Object.keys(meme.usageContext).length&&<Section title="사용 상황">{Object.entries(meme.usageContext).map(([place,guidance])=><div className="context-item" key={place}><b>{place}</b><span>{guidance}</span></div>)}</Section>}
      {!!meme.timeline.length&&<Section title="밈의 흐름">{meme.timeline.map((item,i)=><div className="timeline-item" key={i}><b>{item.date}</b><p>{item.event}</p></div>)}</Section>}
      {!!meme.sources.length&&<Section title="04 / 출처 더 보기">{meme.sources.filter(source=>/^https?:\\/\\//i.test(source.sourceUrl)).map((source,i)=><a className="editorial-source" href={source.sourceUrl} key={i} target="_blank" rel="noreferrer"><div><small>{sourceTypeLabel(source.sourceType)} · {source.isVerified?"검증됨":"참고자료"}</small><strong>{source.title||"원본 링크"}</strong></div><ExternalLink size={18}/></a>)}</Section>}
      {!!related.length&&<Section title="함께 보면 좋은 밈"><div className="result-grid">{related.map(item=><MemeCard key={item.id} meme={item} saved={savedIds.includes(item.id)} onOpen={onOpenMeme} onToggleSave={onToggleSave}/>)}</div></Section>}
    </article>
  );
}

function sourceTypeLabel(type?: string) {
  if (type === "article") return "참고자료";
  if (type === "youtube" || type === "video") return "유튜브";
  if (type === "community") return "커뮤니티";
  if (type === "social_media") return "SNS";
  return "출처";
}

function timestampToSeconds(timestamp: string) {
  const parts = timestamp.split(":").map((part) => Number(part));
  if (parts.some(Number.isNaN)) return 0;
  return parts.reduce((total, part) => total * 60 + part, 0);
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section className="detail-section">
      <h3>{title}</h3>
      {children}
    </section>
  );
}
