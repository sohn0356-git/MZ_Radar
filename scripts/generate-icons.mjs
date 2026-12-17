import { deflateSync } from "node:zlib";
import { mkdirSync, writeFileSync } from "node:fs";

const outDir = new URL("../public/icons/", import.meta.url);
mkdirSync(outDir, { recursive: true });

function crc32(buffer) {
  let crc = 0xffffffff;
  for (const byte of buffer) {
    crc ^= byte;
    for (let bit = 0; bit < 8; bit += 1) {
      crc = (crc >>> 1) ^ (0xedb88320 & -(crc & 1));
    }
  }
  return (crc ^ 0xffffffff) >>> 0;
}

function chunk(type, data) {
  const typeBuffer = Buffer.from(type);
  const length = Buffer.alloc(4);
  length.writeUInt32BE(data.length);
  const crc = Buffer.alloc(4);
  crc.writeUInt32BE(crc32(Buffer.concat([typeBuffer, data])));
  return Buffer.concat([length, typeBuffer, data, crc]);
}

function drawIcon(size) {
const raw=Buffer.alloc((size*4+1)*size);
for(let y=0;y<size;y++)for(let x=0;x<size;x++){
const sums=[0,0,0];for(let sy=0;sy<4;sy++)for(let sx=0;sx<4;sx++){
const X=(x+(sx+.5)/4)*512/size,Y=(y+(sy+.5)/4)*512/size,dx=X-256,dy=Y-256,d=Math.hypot(dx,dy),a=Math.atan2(dy,dx);
let c=[33,27,64];if([55,105,155].some(r=>Math.abs(d-r)<4.5))c=[182,164,255];
if(d<155&&a>=-Math.PI/2&&a<=-Math.PI/6)c=c.map((v,i)=>Math.round(v*.2+[98,70,234][i]*.8));
const q=Math.max(0,Math.min(1,(dx*134.23-dy*77.5)/(155*155)));
if(Math.hypot(dx-q*134.23,dy+q*77.5)<5||d<17||Math.hypot(X-329,Y-151)<18)c=[217,255,115];
for(let i=0;i<3;i++)sums[i]+=c[i];}
const o=y*(size*4+1)+1+x*4;for(let i=0;i<3;i++)raw[o+i]=Math.round(sums[i]/16);raw[o+3]=255;}
  const signature = Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]);
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;
  return Buffer.concat([
    signature,
    chunk("IHDR", ihdr),
    chunk("IDAT", deflateSync(raw, { level: 9 })),
    chunk("IEND", Buffer.alloc(0))
  ]);
}

for (const size of [192, 512]) {
  writeFileSync(new URL(`icon-${size}.png`, outDir), drawIcon(size));
}
