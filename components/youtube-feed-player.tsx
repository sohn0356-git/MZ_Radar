"use client";

import { useEffect, useRef, useState } from "react";

type Player = {
  destroy(): void;
  mute(): void;
  playVideo(): void;
  getCurrentTime(): number;
  getDuration(): number;
  getPlayerState(): number;
};
type PlayerEvent = { target: Player; data?: number };
type YoutubeAPI = {
  Player: new (frame: HTMLIFrameElement, options: {
    events: Record<string, (event: PlayerEvent) => void>;
  }) => Player;
};
type YoutubeWindow = Window & { YT?: YoutubeAPI; onYouTubeIframeAPIReady?: () => void };
let apiPromise: Promise<YoutubeAPI | null> | undefined;

function loadAPI() {
  const w = window as YoutubeWindow;
  if (w.YT?.Player) return Promise.resolve(w.YT);
  if (!apiPromise) {
    apiPromise = new Promise((resolve) => {
      const script = document.createElement("script");
      const previous = w.onYouTubeIframeAPIReady;
      const finish = (api: YoutubeAPI | null) => {
        window.clearTimeout(timer);
        if (w.onYouTubeIframeAPIReady === ready) w.onYouTubeIframeAPIReady = previous;
        if (!api) {
          script.remove();
          apiPromise = undefined;
        }
        resolve(api);
      };
      const ready = () => {
        try { previous?.(); } finally { finish(w.YT?.Player ? w.YT : null); }
      };
      const timer = window.setTimeout(() => finish(null), 8000);
      w.onYouTubeIframeAPIReady = ready;
      script.src = "https://www.youtube.com/iframe_api";
      script.async = true;
      script.onerror = () => finish(null);
      document.head.append(script);
    });
  }
  return apiPromise;
}

export function YoutubeFeedPlayer({ videoId, title, start, onPlayed, onWatch }: { videoId: string; title: string; start: number; onPlayed?: () => void; onWatch?: (seconds:number,duration:number)=>void }) {
  const watchRef=useRef(onWatch);watchRef.current=onWatch;
  const playedRef=useRef(onPlayed);
  playedRef.current=onPlayed;
  const host = useRef<HTMLDivElement>(null);
  const [note, setNote] = useState("");
  useEffect(() => {
    const container = host.current;
    if (!container) return;
    let alive = true;
    let counted=false;
    let player: Player | undefined;
    let previous:number|null=null, watched=0, duration=0;
    const timer=window.setInterval(()=>{try{if(!player||document.hidden||player.getPlayerState()!==1){previous=null;return;}const current=player.getCurrentTime();duration=player.getDuration();if(previous!==null){const delta=current-previous;if(delta>0&&delta<=2.5)watched+=delta;}previous=current;}catch{previous=null;}},1000);
    const frame = document.createElement("iframe");
    frame.className = "shorts-native-frame";
    frame.title = title;
    frame.allow = "autoplay; encrypted-media; picture-in-picture; fullscreen";
    frame.allowFullscreen = true;
    frame.referrerPolicy = "strict-origin-when-cross-origin";
    const params = new URLSearchParams({
      enablejsapi: "1", origin: window.location.origin, playsinline: "1",
      controls: "1", rel: "0", loop: "1", playlist: videoId,
    });
    if (start > 0) params.set("start", String(start));
    frame.src = `https://www.youtube.com/embed/${videoId}?${params}`;
    container.append(frame);
    const watchdog = window.setTimeout(() => {
      if (alive) setNote((current) => current || "자동으로 시작하지 않으면 영상의 재생 버튼을 눌러줘.");
    }, 11000);

    loadAPI().then((api) => {
      if (!alive) return;
      if (!api) {
        window.clearTimeout(watchdog);
        setNote("자동 재생이 안 되면 영상의 재생 버튼을 눌러줘.");
        return;
      }
      try {
        player = new api.Player(frame, {
          events: {
            onReady(event) {
              if (alive) {
                event.target.mute();
                event.target.playVideo();
              }
            },
            onStateChange(event) {
              if (!alive) return;
              if (event.data === 1) {
                if(!counted){counted=true;playedRef.current?.();}
                window.clearTimeout(watchdog);
                setNote("");
                container.dataset.playback = "playing";
              } else if (event.data === 2) {
                container.dataset.playback = "paused";
              }
            },
            onAutoplayBlocked() {
              if (!alive) return;
              window.clearTimeout(watchdog);
              setNote("브라우저가 자동 재생을 막았어요. 영상의 재생 버튼을 눌러줘.");
            },
            onError() {
              if (!alive) return;
              window.clearTimeout(watchdog);
              setNote("여기서 재생할 수 없는 영상이에요. 아래 링크로 열 수 있어.");
              container.dataset.playback = "error";
            },
          },
        });
      } catch {
        window.clearTimeout(watchdog);
        setNote("자동 재생이 안 되면 영상의 재생 버튼을 눌러줘.");
      }
    });
    return () => {
      alive = false;
      window.clearInterval(timer);
      if(counted&&duration>0)watchRef.current?.(Math.min(watched,duration),duration);
      window.clearTimeout(watchdog);
      try { player?.destroy(); } finally { frame.remove(); }
    };
  }, [videoId, title, start]);

  return (
    <>
      <div className="shorts-player-host" ref={host} />
      {note && <p className="shorts-playback-note" role="status">{note}</p>}
    </>
  );
}
