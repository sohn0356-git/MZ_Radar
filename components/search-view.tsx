"use client";

import { Search, SlidersHorizontal } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { searchMemes } from "@/lib/meme-service";
import type { Meme } from "@/lib/types";
import type { MemeSuggestionInput } from "@/lib/types";
import { MemeCard } from "@/components/meme-card";
import { MemeDetail } from "@/components/meme-detail";
import { SafeImage } from "@/components/safe-image";
import { labelForCategory, labelForTrend } from "@/lib/labels";

export function SearchView({
  memes,
  loading,
  selectedMeme,
  onSelectMeme,
  onCloseDetail,
  savedIds,
  onToggleSave,
  onSearch,
  onSuggestMeme
}: {
  memes: Meme[];
  loading: boolean;
  selectedMeme: Meme | null;
  onSelectMeme: (meme: Meme) => void;
  onCloseDetail: () => void;
  savedIds: string[];
  onToggleSave: (id: string) => void;
  onSearch: (query: string, selectedMemeId?: string) => void;
  onSuggestMeme: (input: MemeSuggestionInput) => Promise<"local" | "remote">;
}) {
  const [updateOpen, setUpdateOpen] = useState(false);
  const [quizOpen, setQuizOpen] = useState(false);
  useEffect(() => { if (localStorage.getItem("radar-release") !== "2026-12-17-quiz") setUpdateOpen(true); }, []);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [showSuggest, setShowSuggest] = useState(false);
  const [suggestionStatus, setSuggestionStatus] = useState("");

  const categories = useMemo(
    () => Array.from(new Set(memes.flatMap((meme) => meme.categories))).sort(),
    [memes]
  );
  const results = useMemo(() => searchMemes(memes, query, category), [memes, query, category]);
  const suggestions = useMemo(() => buildSuggestions(memes, query).slice(0, 8), [memes, query]);

  useEffect(() => {
    const handle = window.setTimeout(() => onSearch(query), 700);
    return () => window.clearTimeout(handle);
  }, [query, onSearch]);

  if (selectedMeme) {
    return (
      <MemeDetail
        meme={selectedMeme}
        memes={memes}
        savedIds={savedIds}
        onBack={onCloseDetail}
        onToggleSave={onToggleSave}
        onOpenMeme={onSelectMeme}
      />
    );
  }

  return (
    <section>
      {updateOpen && <aside className="radar-update" role="status"><div><b>NEW · 업데이트 소식</b><p>밈 박사 테스트가 추가됐어요!</p></div><button type="button" onClick={() => {localStorage.setItem("radar-release","2026-12-17-quiz");setUpdateOpen(false);}}>확인</button></aside>}
      {!query && <header className="radar-edition"><span>THE INTERNET, DECODED.</span><h2>요즘 뭐가<br/>유행이지?</h2><p>밈부터 유행어까지, 맥락을 발견하세요.</p><small>{memes.length}개 콘텐츠 · 밈 아카이브</small></header>}
      {!query && <button className="radar-quiz-banner" type="button" onClick={() => setQuizOpen(true)}><span>MEME IQ · 10문제</span><strong>나도 밈 박사일까? 🧠</strong><small>내 밈력 확인하기 →</small></button>}
      {quizOpen && <MemeQuiz memes={memes} onClose={() => setQuizOpen(false)} />}
      <div className="search-stage">
        <label className="search-box">
          <Search size={22} />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="밈 이름, 사람, 상황을 검색"
            autoComplete="off"
          />
          <SlidersHorizontal size={20} />
        </label>
        {query.trim() && suggestions.length > 0 && (
          <div className="suggestions-panel">
            {suggestions.map(({ meme, label, reason }) => (
              <button
                className="suggestion-item"
                type="button"
                key={`${meme.id}-${label}`}
                onClick={() => {
                  onSearch(query, meme.id);
                  onSelectMeme(meme);
                }}
              >
                <SafeImage src={meme.thumbnailUrl} label={meme.title} />
                <span>
                  <b>{label}</b>
                  <small>{meme.title} · {reason}</small>
                </span>
                <em>{labelForTrend(meme.trendStatus)}</em>
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="chips" aria-label="Search filters">
        {["All", ...categories].map((item) => (
          <button
            key={item}
            className={`chip ${category === item ? "active" : ""}`}
            type="button"
            onClick={() => setCategory(item)}
          >
            {item === "All" ? "전체" : labelForCategory(item)}
          </button>
        ))}
      </div>

      <h2 className="section-title">{query ? "검색 결과" : "밈 탐색"}</h2>
      {!query && (
        <button className="add-meme-btn" type="button" onClick={() => setShowSuggest(true)}>
          새 밈 제안하기
        </button>
      )}
      {!query && (
        <div className="discovery-strip">
          {[...memes].sort((a,b) => b.originDate.localeCompare(a.originDate)).slice(0, 6).map((meme) => (
            <button className="trend-tile" key={meme.id} type="button" onClick={() => onSelectMeme(meme)}>
              <SafeImage src={meme.thumbnailUrl} label={meme.title} />
              <span>{meme.title}</span>
            </button>
          ))}
        </div>
      )}
      {loading && <p className="muted">밈 데이터를 불러오는 중입니다...</p>}
      {!loading && !results.length && <p className="muted">맞는 밈을 찾지 못했습니다.</p>}
      <div className="result-grid">
        {results.map((meme) => (
          <MemeCard
            key={meme.id}
            meme={meme}
            saved={savedIds.includes(meme.id)}
            onOpen={onSelectMeme}
            onToggleSave={onToggleSave}
          />
        ))}
      </div>
      {showSuggest && (
        <SuggestMemeSheet
          onClose={() => setShowSuggest(false)}
          onSubmit={async (input) => {
            const result = await onSuggestMeme(input);
            setSuggestionStatus(result === "remote" ? "제안이 검토 대기열에 등록됐습니다." : "Supabase가 준비되기 전까지 이 기기에 임시 저장했습니다.");
            setShowSuggest(false);
          }}
        />
      )}
      {suggestionStatus && <p className="toast-message">{suggestionStatus}</p>}
    </section>
  );
}

function SuggestMemeSheet({
  onClose,
  onSubmit
}: {
  onClose: () => void;
  onSubmit: (input: MemeSuggestionInput) => Promise<void>;
}) {
  const [input, setInput] = useState<MemeSuggestionInput>({
    title: "",
    aliases: "",
    meaning: "",
    origin: "",
    referenceUrl: ""
  });
  const valid = input.title.trim() && input.meaning.trim() && input.referenceUrl.trim();

  const update = (key: keyof MemeSuggestionInput, value: string) => {
    setInput((current) => ({ ...current, [key]: value }));
  };

  return (
    <div className="sheet-backdrop" role="dialog" aria-modal="true">
      <form
        className="suggest-sheet"
        onSubmit={async (event) => {
          event.preventDefault();
          if (!valid) return;
          await onSubmit(input);
        }}
      >
        <div className="sheet-handle" />
        <div className="sheet-head">
          <div>
            <p className="eyebrow">참여형 밈 DB</p>
            <h2>새 밈 제안</h2>
          </div>
          <button className="chip" type="button" onClick={onClose}>닫기</button>
        </div>
        <label>
          밈 이름
          <input value={input.title} onChange={(event) => update("title", event.target.value)} placeholder="예: 장원영 OO" />
        </label>
        <label>
          별칭
          <input value={input.aliases} onChange={(event) => update("aliases", event.target.value)} placeholder="쉼표로 구분" />
        </label>
        <label>
          뜻
          <textarea value={input.meaning} onChange={(event) => update("meaning", event.target.value)} placeholder="이 밈이 어떤 의미인지 적어주세요." />
        </label>
        <label>
          유래
          <textarea value={input.origin} onChange={(event) => update("origin", event.target.value)} placeholder="처음 본 곳, 퍼진 계기, 불확실한 부분을 적어주세요." />
        </label>
        <label>
          검증 출처 URL
          <input value={input.referenceUrl} onChange={(event) => update("referenceUrl", event.target.value)} placeholder="https://..." />
        </label>
        <button className="primary-btn" type="submit" disabled={!valid}>
          검토 요청하기
        </button>
      </form>
    </div>
  );
}

function buildSuggestions(memes: Meme[], query: string) {
  const q = normalize(query);
  if (!q) return [];
  return memes
    .flatMap((meme) => {
      const labels = [meme.title, ...meme.aliases, ...meme.categories];
      return labels.map((label) => {
        const normalized = normalize(label);
        const title = normalize(meme.title);
        const aliases = meme.aliases.map(normalize);
        let score = meme.trendScore / 10;
        let reason = "화제";
        if (normalized.startsWith(q)) {
          score += 100;
          reason = "앞글자 일치";
        } else if (title.includes(q)) {
          score += 80;
          reason = "제목 일치";
        } else if (aliases.some((alias) => alias.includes(q))) {
          score += 70;
          reason = "별칭 일치";
        } else if (normalized.includes(q)) {
          score += 50;
          reason = "키워드 일치";
        }
        return { meme, label, score, reason };
      });
    })
    .filter((item) => item.score > item.meme.trendScore / 10)
    .sort((a, b) => b.score - a.score)
    .filter((item, index, array) => array.findIndex((candidate) => candidate.meme.id === item.meme.id) === index);
}

function normalize(value: string) {
  return value.toLowerCase().replace(/\s+/g, "");
}

function MemeQuiz({memes,onClose}:{memes:Meme[];onClose:()=>void}) {
  const [questions] = useState(() => {
    const shuffle = <T,>(items:T[]) => {const a=[...items];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
    const pool=memes.filter(m=>m.meaning && m.title);
    return pool.length<4?[]:shuffle(pool).slice(0,10).map(m=>({m,options:shuffle([m,...shuffle(pool.filter(x=>x.title!==m.title)).slice(0,3)])}));
  });
  const [index,setIndex]=useState(0);
  const [answers,setAnswers]=useState<string[]>([]);
  const [copied,setCopied]=useState(false);
  const q=questions[index];
  const done=index>=questions.length;
  const score=answers.filter((a,i)=>a===questions[i]?.m.id).length;
  const pct=questions.length?Math.round(score/questions.length*100):0;
  const rank=pct>=90?"밈 박사":pct>=70?"밈 고인물":pct>=40?"밈 탐험가":"밈 새싹";
  return <div className="sheet-backdrop" role="dialog" aria-modal="true" aria-label="밈 박사 테스트"><div className="suggest-sheet radar-quiz"><div className="sheet-head"><b>MEME IQ TEST</b><button className="chip" onClick={onClose}>닫기</button></div>
  {!questions.length?<p>문제를 만들 밈이 부족해요.</p>:done?<><div className="quiz-result"><small>나의 밈력</small><h2>{rank}</h2><strong>{pct}점</strong><p>{questions.length}문제 중 {score}개 정답</p></div><button className="primary-btn" onClick={async()=>{const msg="나의 MZ Radar 밈력: "+rank+" "+pct+"점! "+location.href;try{if(navigator.share){await navigator.share({text:msg});}else{await navigator.clipboard.writeText(msg);setCopied(true);}}catch{setCopied(false);}}}>{copied?"복사 완료":"결과 공유하기"}</button><button className="chip" onClick={()=>{setIndex(0);setAnswers([]);setCopied(false);}}>다시 풀기</button></>:<><progress max={questions.length} value={index+1}/><small>{index+1} / {questions.length}</small><h2>다음 설명에 맞는 밈은?</h2><p>{q.m.meaning}</p>{q.options.map(o=><button key={o.id} className={"quiz-option "+(answers[index]?(o.id===q.m.id?"correct":answers[index]===o.id?"wrong":""):"")} disabled={!!answers[index]} onClick={()=>setAnswers(a=>[...a,o.id])}>{o.title}</button>)}{answers[index]&&<><p>{answers[index]===q.m.id?"정답!":"정답: "+q.m.title}</p><button className="primary-btn" onClick={()=>setIndex(i=>i+1)}>{index+1===questions.length?"결과 보기":"다음 문제"}</button></>}</>}
  </div></div>;
}
