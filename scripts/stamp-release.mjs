import {readFile,writeFile} from "node:fs/promises";
const version=process.argv[2];
if(!/^[a-f0-9]{40}$/.test(version??""))throw new Error("Invalid release SHA");
const html=await readFile("out/index.html","utf8");
if(!html.includes(`name="radar-release" content="${version}"`))throw new Error("Exported HTML has a different release SHA");
const worker=await readFile("out/sw.js","utf8");
if(!worker.includes("mz-radar-shell-v9"))throw new Error("Service worker version marker was not found");
await writeFile("out/sw.js",worker.replace("mz-radar-shell-v9",`mz-radar-shell-${version}`));
await writeFile("out/release.json",JSON.stringify({version})+"\n");
