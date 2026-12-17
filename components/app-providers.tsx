"use client";
import {useEffect,useRef,useState} from "react";

const basePath=process.env.NEXT_PUBLIC_BASE_PATH||"";
const appVersion=process.env.NEXT_PUBLIC_APP_VERSION||"";
const versionPattern=/^[a-f0-9]{40}$/;
const refreshParam="_radar_update";
const checkInterval=15000;

export function AppProviders({children}:{children:React.ReactNode}){
 const registration=useRef<ServiceWorkerRegistration|null>(null);
 const [release,setRelease]=useState("");
 const [applying,setApplying]=useState(false);
 const [error,setError]=useState("");
 const [dismissed,setDismissed]=useState("");
 const inCheck=useRef(false);

 useEffect(()=>{
  const cleanUrl=new URL(location.href);
  if(cleanUrl.searchParams.has(refreshParam)){
   cleanUrl.searchParams.delete(refreshParam);
   history.replaceState(history.state,"",cleanUrl);
  }
  let alive=true;
  let request:AbortController|undefined;
  async function check(){
   if(!appVersion||document.visibilityState!=="visible"||inCheck.current)return;
   inCheck.current=true;
   request=new AbortController();
   const timeout=window.setTimeout(()=>request?.abort(),6000);
   try{
    const response=await fetch(basePath+"/release.json?check="+Date.now(),{
      cache:"no-store",signal:request.signal
    });
    if(!response.ok)return;
    const data:unknown=await response.json();
    const version=data&&typeof data==="object"&&"version" in data?data.version:null;
    if(alive&&typeof version==="string"&&versionPattern.test(version)&&version!==appVersion){
     setRelease(version);
    }
   }catch{/* Offline or deploying: retry on the next check. */}
   finally{clearTimeout(timeout);inCheck.current=false;}
  }
  if("serviceWorker" in navigator){
   navigator.serviceWorker.register(basePath+"/sw.js",{scope:(basePath||"")+"/",updateViaCache:"none"})
    .then(reg=>{if(alive)registration.current=reg;}).catch(()=>{});
  }
  const checkOnReturn=()=>{
   void check();
   if(document.visibilityState==="visible")void registration.current?.update().catch(()=>{});
  };
  void check();
  document.addEventListener("visibilitychange",checkOnReturn);
  window.addEventListener("focus",checkOnReturn);
  window.addEventListener("online",checkOnReturn);
  const timer=window.setInterval(check,checkInterval);
  return()=>{
   alive=false;request?.abort();clearInterval(timer);
   document.removeEventListener("visibilitychange",checkOnReturn);
   window.removeEventListener("focus",checkOnReturn);
   window.removeEventListener("online",checkOnReturn);
  };
 },[]);

 async function apply(){
  if(!release||applying)return;
  setApplying(true);setError("");
  const target=new URL(location.href);
  const nonce=release+"-"+Date.now();
  try{
   // Probe the edge first. Don't leave the current screen if it would reopen the old HTML.
   const probe=new URL(target.href);
   probe.searchParams.set(refreshParam,nonce+"-check");
   const response=await fetch(probe,{cache:"no-store",signal:AbortSignal.timeout(8000)});
   if(!response.ok)throw new Error("page not available");
   const next=new DOMParser().parseFromString(await response.text(),"text/html");
   if(next.querySelector('meta[name="radar-release"]')?.getAttribute("content")!==release){
    throw new Error("edge has not caught up");
   }
   // A waiting service worker is helpful for offline use, but must not block navigation.
   const reg=registration.current;
   if(reg?.waiting)reg.waiting.postMessage({type:"SKIP_WAITING"});
   else if(reg)void reg.update().then(()=>reg.waiting?.postMessage({type:"SKIP_WAITING"})).catch(()=>{});
   target.searchParams.set(refreshParam,nonce);
   location.replace(target);
  }catch{
   setError("새 버전 연결이 잠시 지연됐어요. 다시 눌러 주세요.");
   setApplying(false);
  }
 }

 return <>{children}{release&&release!==dismissed&&
  <aside className="manual-update" role="status"><div><b>새 버전이 준비됐어요</b>
   <p>{error||"업데이트를 눌러 최신 버전을 적용하세요."}</p></div>
   <button disabled={applying} onClick={()=>void apply()}>{applying?"적용 중…":"업데이트"}</button>
   {!applying&&<button className="update-later" onClick={()=>setDismissed(release)}>나중에</button>}
  </aside>}
 </>;
}
