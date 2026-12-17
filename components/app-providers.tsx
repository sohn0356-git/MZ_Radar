"use client";
import {useEffect,useRef,useState} from "react";
const basePath=process.env.NEXT_PUBLIC_BASE_PATH||"";
export function AppProviders({children}:{children:React.ReactNode}){
 const [waiting,setWaiting]=useState<ServiceWorker|null>(null);
 const [applying,setApplying]=useState(false);
 const [error,setError]=useState("");
 const requested=useRef(false);
 useEffect(()=>{
 if(!("serviceWorker" in navigator))return;
 let alive=true;let reg:ServiceWorkerRegistration|undefined;
 const inspect=()=>{if(alive&&reg?.waiting&&navigator.serviceWorker.controller)setWaiting(reg.waiting);};
 const found=()=>{const worker=reg?.installing;worker?.addEventListener("statechange",inspect);inspect();};
 const changed=()=>{if(requested.current)location.reload();};
 const check=()=>{if(document.visibilityState==="visible")reg?.update().catch(()=>{});};
 navigator.serviceWorker.addEventListener("controllerchange",changed);
 navigator.serviceWorker.register(basePath+"/sw.js",{scope:(basePath||"")+"/",updateViaCache:"none"}).then(r=>{if(!alive)return;reg=r;inspect();r.addEventListener("updatefound",found);found();check();}).catch(()=>{});
 document.addEventListener("visibilitychange",check);const timer=window.setInterval(check,60000);
 return()=>{alive=false;clearInterval(timer);reg?.removeEventListener("updatefound",found);document.removeEventListener("visibilitychange",check);navigator.serviceWorker.removeEventListener("controllerchange",changed);};
 },[]);
 return <>{children}{waiting&&<aside className="manual-update" role="status"><div><b>새 버전이 준비됐어요</b><p>{error||"업데이트를 눌러 최신 버전을 적용하세요."}</p></div><button disabled={applying} onClick={()=>{requested.current=true;setApplying(true);setError("");waiting.postMessage({type:"SKIP_WAITING"});window.setTimeout(()=>{setApplying(false);setError("적용이 지연되고 있어요. 다시 시도해 주세요.");},15000);}}>{applying?"적용 중…":"업데이트"}</button>{!applying&&<button className="update-later" onClick={()=>setWaiting(null)}>나중에</button>}</aside>}</>;
}