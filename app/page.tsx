"use client";

import { useMemo, useState } from "react";
import { MemeRanking } from "@/components/meme-ranking";
import { MemeQuiz } from "@/components/meme-quiz";
import { BottomNav } from "@/components/bottom-nav";
import { FeedView } from "@/components/feed-view";
import { Onboarding } from "@/components/onboarding";
import { ProfileView } from "@/components/profile-view";
import { SearchView } from "@/components/search-view";
import { displayNameFor, useAuth } from "@/components/use-auth";
import { useLocalStore } from "@/components/use-local-store";
import {
  fetchFeedItems,
  fetchMemes,
  fetchSavedMemeIds,
  fetchUserHistory,
  isUsingMockData,
  recordSearch,
  recordView,
  submitMemeSuggestion,
  toggleSavedMeme
} from "@/lib/meme-service";
import type { FeedItem, Meme } from "@/lib/types";
import { memeRegion, type MemeRegion } from "@/lib/meme-region";
import type { MemeSuggestionInput } from "@/lib/types";
import { useEffect } from "react";

export type Tab = "search" | "feed" | "quiz" | "profile" | "rank";

export default function Home() {
  const [region, setRegion] = useState<MemeRegion>("kr");
  useEffect(() => {
    try { if (localStorage.getItem("meme-radar-region") === "global") setRegion("global"); } catch { /* Browser storage may be unavailable. */ }
  }, []);
  const changeRegion = (next: MemeRegion) => {
    setRegion(next);
    try { localStorage.setItem("meme-radar-region", next); } catch { /* Still apply this session. */ }
  };
  const [counts,setCounts]=useState<Record<string,number>>({});
  useEffect(()=>{try{setCounts(JSON.parse(localStorage.getItem("radar-play-counts")||"{}"));}catch{}},[]);
  const countPlay=(id:string)=>setCounts(prev=>{const next={...prev,[id]:(prev[id]||0)+1};try{localStorage.setItem("radar-play-counts",JSON.stringify(next));}catch{}return next;});
  const [tab, setTab] = useState<Tab>("search");
  const [selectedMeme, setSelectedMeme] = useState<Meme | null>(null);
  const [memes, setMemes] = useState<Meme[]>([]);
  const [feedItems, setFeedItems] = useState<{ item: FeedItem; meme: Meme }[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [viewedIds, setViewedIds] = useState<string[]>([]);
  const [searches, setSearches] = useState<string[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [dataError, setDataError] = useState("");
  const store = useLocalStore();
  const auth = useAuth();

  useEffect(() => {
    let cancelled = false;
    let sequence = 0;
    const refresh = () => {
    const request = ++sequence;
    Promise.all([fetchMemes(), fetchFeedItems()])
      .then(([nextMemes, nextFeedItems]) => {
        if (cancelled || request !== sequence) return;
        setMemes(nextMemes);
        setFeedItems(nextFeedItems);
        setDataError("");
      })
      .catch((error) => {
        if (!cancelled && request === sequence) {
          setDataError(error.message || "Failed to load meme data.");
        }
      })
      .finally(() => {
        if (!cancelled && request === sequence) setLoadingData(false);
      });
    };
    refresh();
    const onVisible = () => { if (document.visibilityState === "visible") refresh(); };
    document.addEventListener("visibilitychange", onVisible);
    const timer = window.setInterval(onVisible, 60000);
    return () => {
      cancelled = true;
      document.removeEventListener("visibilitychange", onVisible);
      window.clearInterval(timer);
    };
  }, []);

  useEffect(() => {
    if (isUsingMockData) {
      setSavedIds(store.savedIds);
      setViewedIds(store.viewedIds);
      setSearches(store.searches);
      return;
    }
    const userId = auth.user?.id;
    if (!userId) {
      setSavedIds([]);
      setViewedIds([]);
      setSearches([]);
      return;
    }
    Promise.all([fetchSavedMemeIds(userId), fetchUserHistory(userId)])
      .then(([nextSavedIds, history]) => {
        setSavedIds(nextSavedIds);
        setViewedIds(history.viewedIds);
        setSearches(history.searches);
      })
      .catch(() => undefined);
  }, [auth.user?.id, store.savedIds, store.searches, store.viewedIds]);

  const savedMemes = useMemo(() => memes.filter((meme) => savedIds.includes(meme.id)), [memes, savedIds]);

  const openMeme = (meme: Meme, source: "search" | "feed" | "related" | "direct" = "direct") => {
    setViewedIds((current) => [meme.id, ...current.filter((id) => id !== meme.id)].slice(0, 30));
    if (isUsingMockData) {
      store.addViewed(meme.id);
    }
    recordView(auth.user?.id || null, meme.id, source);
    setSelectedMeme(meme);
    setTab("search");
  };

  const toggleSave = async (memeId: string) => {
    if (isUsingMockData) {
      store.toggleSave(memeId);
      return;
    }
    if (!auth.user) {
      await auth.signInWithGoogle();
      return;
    }
    const currentlySaved = savedIds.includes(memeId);
    setSavedIds((current) => currentlySaved ? current.filter((id) => id !== memeId) : [memeId, ...current]);
    try {
      await toggleSavedMeme(auth.user.id, memeId, currentlySaved);
    } catch {
      setSavedIds((current) => currentlySaved ? [memeId, ...current] : current.filter((id) => id !== memeId));
    }
  };

  const saveSearch = (query: string, selectedMemeId?: string) => {
    if (!query.trim()) return;
    if (isUsingMockData) {
      store.addSearch(query);
      return;
    }
    setSearches((current) => [query.trim(), ...current.filter((item) => item !== query.trim())].slice(0, 12));
    recordSearch(auth.user?.id || null, query, selectedMemeId);
  };

  const suggestMeme = async (input: MemeSuggestionInput) => {
    try {
      const savedToSupabase = await submitMemeSuggestion(auth.user?.id || null, input);
      store.addSuggestion(input);
      return savedToSupabase ? "remote" as const : "local" as const;
    } catch {
      store.addSuggestion(input);
      return "local" as const;
    }
  };

  return (
    <>
      {!store.onboarded && <Onboarding onComplete={store.finishOnboarding} />}
      <main className={`app-shell ${tab==="feed"?"shorts-mode":""}`}>
        <div className="topbar">
          <div>
            <p className="eyebrow">Meme Radar</p>
            <h1>Meme Radar</h1>
          </div>
        </div>
        {!isUsingMockData && !auth.configured && (
          <section className="detail-section">
            <h3>Supabase 설정 필요</h3>
            <p>
              배포 환경에 Supabase URL과 publishable key를 설정한 뒤 migration과 seed SQL을 실행하세요.
            </p>
          </section>
        )}
        {dataError && (
          <section className="detail-section">
            <h3>데이터를 불러오지 못했습니다</h3>
            <p>{dataError}</p>
          </section>
        )}
        {tab === "search" && (
          <SearchView
            memes={memes}
            region={region}
            onRegionChange={changeRegion}
            loading={loadingData}
            selectedMeme={selectedMeme}
            onSelectMeme={(meme) => openMeme(meme, "search")}
            onCloseDetail={() => setSelectedMeme(null)}
            savedIds={savedIds}
            onToggleSave={toggleSave}
            onSearch={saveSearch}
          />
        )}
        {tab === "feed" && (
          <FeedView
            key={region}
            items={feedItems.filter(({meme}) => memeRegion(meme) === region)}
            savedIds={savedIds}
            onToggleSave={toggleSave}
            onPlayed={countPlay}
            onWatch={(id,seconds,duration)=>{try{const stats=JSON.parse(localStorage.getItem("radar-watch-v1")||"{}");const x=stats[id]||{n:0,s:0,r:0};stats[id]={n:x.n+1,s:x.s+Math.min(seconds,30),r:x.r+Math.min(1,seconds/duration)};localStorage.setItem("radar-watch-v1",JSON.stringify(stats));}catch{}}}
            onOpenMeme={(meme) => openMeme(meme, "feed")}
          />
        )}
        {tab === "rank" && <MemeRanking memes={memes} counts={counts} onOpen={openMeme}/>}
        {tab === "quiz" && <MemeQuiz memes={memes} />}
        {tab === "profile" && (
          <ProfileView
            memes={memes}
            savedMemes={isUsingMockData?[]:savedMemes}
            savedIds={isUsingMockData?[]:savedIds}
            viewedIds={isUsingMockData?[]:viewedIds}
            searches={isUsingMockData?[]:searches}
            suggestions={[]}
            user={auth.user}
            displayName={displayNameFor(auth.user)}
            authConfigured={auth.configured}
            onSuggestMeme={suggestMeme}
            onSignIn={auth.signInWithGoogle}
            onSignOut={auth.signOut}
            onOpenMeme={(meme) => openMeme(meme, "direct")}
            onToggleSave={toggleSave}
          />
        )}
      </main>
      <div className={tab==="feed"?"shorts-nav-overlay":undefined}><BottomNav active={tab} onChange={setTab} /></div>
      {loadingData && (
        <div className="radar-loading brand-loading" role="status" aria-live="polite">
          <img src={`${process.env.NEXT_PUBLIC_BASE_PATH || ""}/icons/radar-chat-v2.svg`} width={112} height={112} alt="" />
          <strong>Meme Radar</strong>
          <div className="brand-load-signal" aria-hidden="true"><i/><i/><i/></div>
          <p>밈을 불러오는 중</p>
        </div>
      )}
    </>
  );
}
