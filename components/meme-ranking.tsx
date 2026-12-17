"use client";
import type { Meme } from "@/lib/types";
import { SafeImage } from "./safe-image";
import { memePoster } from "@/lib/meme-poster";
export function MemeRanking({memes,counts,onOpen}:{memes:Meme[];counts:Record<string,number>;onOpen:(m:Meme)=>void}){
 const ranked=[...memes].sort((a,b)=>(counts[b.id]||0)-(counts[a.id]||0));
 const max=Math.max(1,...ranked.map(m=>counts[m.id]||0));
 return <section className="bubble-ranking"><h2>밈 순위</h2><p>이 기기에서 재생된 횟수가 많을수록 원이 커져요.</p><div className="bubble-cloud">{ranked.map(m=>{const count=counts[m.id]||0;const size=Math.sqrt(48*48+(144*144-48*48)*count/max);return <button key={m.id} type="button" className="meme-bubble" style={{width:size,height:size}} title={m.title+" · "+count+"회"} aria-label={m.title+" · "+count+"회 재생"} onClick={()=>onOpen(m)}><SafeImage src={m.thumbnailUrl} label={m.title} fallbackSrc={memePoster(m.id)}/></button>})}</div></section>
}
