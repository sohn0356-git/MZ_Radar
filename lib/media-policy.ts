import type { Meme, FeedItem, MemeSource } from "./types";
export type Rights = { copyrightOwner?: string; licenseType?: string; usageBasis?: string; embedAllowed?: boolean; copyrightReviewed?: boolean; reviewedAt?: string };
export function reviewed(r: Rights) { return r.copyrightReviewed === true && !!r.reviewedAt && !!r.copyrightOwner && !!r.usageBasis; }
export function officialUrl(value: string) { try { const u=new URL(value); if(u.protocol!=="https:")return false; const p=u.pathname.split("/").filter(Boolean); if(["www.youtube.com","youtube.com","m.youtube.com"].includes(u.hostname))return /^[A-Za-z0-9_-]{11}$/.test(u.searchParams.get("v")||(["shorts","live"].includes(p[0])?p[1]:"")||""); if(u.hostname==="youtu.be")return /^[A-Za-z0-9_-]{11}$/.test(p[0]||""); if(["instagram.com","www.instagram.com"].includes(u.hostname))return p[0]==="reel"&&/^[A-Za-z0-9_-]+$/.test(p[1]||""); return ["tiktok.com","www.tiktok.com"].includes(u.hostname)&&p[0]?.startsWith("@")&&p[1]==="video"&&/^\d+$/.test(p[2]||""); }catch{return false;} }
export function allowedSource(s:MemeSource){return s.embedAllowed!==false&&officialUrl(s.sourceUrl);}
export function allowedFeed(i:FeedItem,m:Meme){return i.mediaType==="video"&&m.sources.some(s=>allowedSource(s)&&s.sourceUrl===i.sourceUrl);}
export function safeMeme(m:Meme):Meme {
 const sources=m.sources.map(s=>allowedSource(s)?s:{...s,youtubeVideoId:null,youtubeTimestamp:null});
 const youtube=sources.find(s=>allowedSource(s)&&s.youtubeVideoId&&/^[A-Za-z0-9_-]{11}$/.test(s.youtubeVideoId));
 const thumbnailUrl=youtube?"https://i.ytimg.com/vi/"+youtube.youtubeVideoId+"/hqdefault.jpg":reviewed(m)&&!!m.licenseType?m.thumbnailUrl:"";
 return {...m,thumbnailUrl,feedItems:m.feedItems.filter(i=>allowedFeed(i,m)).map(i=>({...i,thumbnailUrl})),sources};
}
export function reportUrl(m:Meme){return "https://github.com/sohn0356-git/MZ_Radar/issues/new?title="+encodeURIComponent("저작권 검토 요청: "+m.title)+"&body="+encodeURIComponent("밈 ID: "+m.id+"\n대상 출처: "+m.sources.map(s=>s.sourceUrl).join(", ")+"\n신고 사유 및 권리 근거 (개인정보는 공개 이슈에 입력하지 마세요):\n");}
