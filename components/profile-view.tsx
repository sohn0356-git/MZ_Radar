"use client";

import { Bookmark, Clock, History, LogIn, LogOut, Search } from "lucide-react";
import type { User } from "@supabase/supabase-js";
import { useState } from "react";
import { SuggestMemeSheet } from "./search-view";
import type { MemeSuggestionInput, Meme } from "@/lib/types";
import { avatarFor } from "@/components/use-auth";
import { SafeImage } from "@/components/safe-image";



export function ProfileView({
  memes,
  savedMemes,
  savedIds,
  viewedIds,
  searches,
  suggestions,
  user,
  displayName,
  authConfigured,
  onSignIn,
  onSignOut,
  onOpenMeme,
  onToggleSave,
  onSuggestMeme
}: {
  memes: Meme[];
  savedMemes: Meme[];
  savedIds: string[];
  viewedIds: string[];
  searches: string[];
  suggestions: {
    title: string;
    aliases: string;
    meaning: string;
    origin: string;
    referenceUrl: string;
    createdAt: string;
  }[];
  user: User | null;
  displayName: string;
  authConfigured: boolean;
  onSignIn: () => void;
  onSignOut: () => void;
  onOpenMeme: (meme: Meme) => void;
  onToggleSave: (id: string) => void;
  onSuggestMeme: (input: MemeSuggestionInput) => Promise<"local" | "remote">;
}) {
  const [showSuggest,setShowSuggest]=useState(false);
  const [status,setStatus]=useState("");
  const suggestion=<><button className="add-meme-btn" onClick={()=>setShowSuggest(true)}>＋ 새로운 밈 제안하기</button>{showSuggest&&<SuggestMemeSheet onClose={()=>setShowSuggest(false)} onSubmit={async input=>{const result=await onSuggestMeme(input);setStatus(result==="remote"?"검토 요청 완료":"이 기기에 임시 저장했어요.");setShowSuggest(false);}}/>}{status&&<p role="status">{status}</p>}</>;
  const viewedMemes = viewedIds
    .map((id) => memes.find((meme) => meme.id === id))
    .filter(Boolean) as Meme[];
  const workplaceCount = savedMemes.filter((meme) => meme.categories.includes("Workplace")).length;

  if (!user) return <section className="profile-login"><div className="radar-edition"><span>YOUR RADAR</span><h2>나만의<br/>밈 아카이브.</h2><p>로그인하고 저장한 밈과 활동 기록을 확인하세요.</p></div><button className="primary-btn" disabled={!authConfigured} onClick={onSignIn}><LogIn size={18}/> Google로 로그인</button>{!authConfigured&&<p className="muted">현재 로그인 서비스가 연결되지 않았습니다.</p>}{suggestion}</section>;
  return (
    <section>
      <div className="profile-panel profile-hero">
        <div className="avatar">{avatarFor(user) ? <img src={avatarFor(user)} alt="" /> : "밈"}</div>
        <div>
          <p className="eyebrow">내 정보</p>
          <h2 style={{ margin: "2px 0 6px" }}>{displayName}</h2>
          <p className="muted" style={{ margin: 0 }}>
            {user ? "저장한 밈과 기록이 프로필에 연결됩니다." : "로그인 없이 둘러보고, 저장이 필요할 때만 로그인하세요."}
          </p>
          {authConfigured && (
            <button className="secondary-btn" type="button" onClick={user ? onSignOut : onSignIn} style={{ marginTop: 10 }}>
              {user ? <LogOut size={17} /> : <LogIn size={17} />}
              {user ? "로그아웃" : "구글로 계속하기"}
            </button>
          )}
        </div>
      </div>

      <div className="profile-panel">
        <h2>나의 밈 감각</h2>
        <div className="stats-grid">
          <Stat icon={<Clock size={18} />} value={viewedIds.length} label="최근 조회" />
          <Stat icon={<Bookmark size={18} />} value={savedIds.length} label="저장한 밈" />
          <Stat icon={<History size={18} />} value={workplaceCount} label="직장 밈" />
          <Stat icon={<Search size={18} />} value={searches.length} label="최근 검색" />
        </div>

      </div>

      <div className="profile-panel">
        <h2>저장한 밈</h2>{!savedMemes.length&&<p className="muted">아직 저장한 밈이 없습니다.</p>}
        <div className="image-grid">
          {savedMemes.map((meme) => (
            <button className="image-grid-item" key={meme.id} type="button" onClick={() => onOpenMeme(meme)}>
              <SafeImage src={meme.thumbnailUrl} label={meme.title} />
              <span>{meme.title}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="profile-panel">
        <h2>내 제안</h2>{suggestion}
        {suggestions.length ? (
          <div className="suggestion-list">
            {suggestions.map((item) => (
              <article className="suggestion-row" key={`${item.title}-${item.createdAt}`}>
                <div>
                  <strong>{item.title}</strong>
                  <p>{item.meaning}</p>
                  <a href={item.referenceUrl} target="_blank" rel="noreferrer">출처 확인</a>
                </div>
                <span className="badge">검토 대기</span>
              </article>
            ))}
          </div>
        ) : (
          <p className="muted" style={{ margin: 0 }}>아직 제안한 밈이 없습니다.</p>
        )}
      </div>

      <div className="profile-panel">
        <h2>최근 본 밈</h2>{!viewedMemes.length&&<p className="muted">아직 조회 기록이 없습니다.</p>}
        <div className="badge-row">
          {viewedMemes.map((meme) => (
            <button className="chip" type="button" key={meme.id} onClick={() => onOpenMeme(meme)}>
              {meme.title}
            </button>
          ))}
        </div>
      </div>

      <div className="profile-panel">
        <h2>검색 기록</h2>{!searches.length&&<p className="muted">아직 검색 기록이 없습니다.</p>}
        <div className="badge-row">
          {searches.map((item) => (
            <span className="badge" key={item}>{item}</span>
          ))}
        </div>
      </div>
    </section>
  );
}

function Stat({ icon, value, label }: { icon: React.ReactNode; value: number; label: string }) {
  return (
    <div className="stat">
      {icon}
      <strong>{value}</strong>
      <span>{label}</span>
    </div>
  );
}
