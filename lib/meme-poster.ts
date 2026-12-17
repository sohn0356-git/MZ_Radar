const glyphs = {
  speech:"M-56-35h112v62H6l-29 26V27h-33z M-30-5h3m24 0h3m24 0h3",
  cat:"M-30-18l-15-28-8 48c0 25 22 41 53 41s53-16 53-41l-8-48-15 28c-20-9-40-9-60 0z M-24 6h3m42 0h3M-8 23l8 4 8-4",
  star:"M0-56l17 34 38 6-28 28 7 38-34-18-34 18 7-38-28-28 38-6z",
  tree:"M0-56l-37 43h17l-34 39h44v22h20V26h44L20-13h17z M-16 7h3m24 2h3",
  bottle:"M-11-50h22v16l17 16v58H-28v-58l17-16z M-28 2h56m-56 18h56",
  calendar:"M-49-33h98v78h-98z M-49-8h98m-72-40v25m46-25v25M-22 12h3m37 0h3m-43 17h3m37 0h3",
  music:"M-12 29v-68l55-14v67 M-12-20l55-14 M-12 29c0 13-34 18-34 5s34-18 34-5z M43 14c0 13-34 18-34 5s34-18 34-5z",
  heart:"M0 47L-44 5c-26-26 9-61 31-37L0-19l13-13c22-24 57 11 31 37z",
  dish:"M-53 7h106c-5 21-23 37-53 37S-48 28-53 7z M-31 3c-10-10 8-15 1-26m28 26c-10-10 8-20 1-34m26 34c-10-10 8-15 1-26",
  gift:"M-48-12h96v59h-96z M-55-20h110v22H-55z M0-18v65m0-65c-20-4-34-10-30-21s26-5 30 21c20-4 34-10 30-21s-26-5-30 21",
  bolt:"M7-56l-47 65H-1l-6 47 47-65H1z",
  tears:"M-31-45c-8 15-21 27-21 43a21 21 0 0 0 42 0c0-16-13-28-21-43z M29-15C21 0 8 12 8 28a21 21 0 0 0 42 0C50 12 37 0 29-15z",
  mic:"M-13-47a13 13 0 0 1 26 0v48a13 13 0 0 1-26 0z M-29-9V3a29 29 0 0 0 58 0V-9M0 32v19m-19 0h38",
  box:"M-47-15h94v58h-94z M-52-29h104v18H-52z M-16 5h32",
  brush:"M-53 23l65-41 10 16-65 41z M10-19l34-21 10 16-33 22z M18-23l-7-11m19 4-7-11m19 4-7-11",
  taxi:"M-51 11l13-30h76l13 30v22h-102z M-51 11h102m-84 22v10m66-10v10m-69-24h9m54 0h9M-12-19v-15h24v15",
  cinema:"M-50-19h100v67H-50z M-50-21l96-25 6 21-95 27z M-9 4l25 12-25 13z",
  mirror:"M-41-36h82v61H-41z M0 25v25m-20 0h40m-38-39 32-32m-11 26 18-18",
  cap:"M-54 4L0-35 54 4 0 29z M-34 14v19c19 14 49 14 68 0V14",
  pong:"M-41-31a30 30 0 0 1 44 41l21 21-14 14L-11 24a30 30 0 0 1-30-55z M33-33h3",
  strength:"M-53-15v30m12-34v38m82-38v38m12-34v30M-41-5h82m-82 10h82",
  glass:"M-37-44h74l-9 88h-56z M-32-6c17-10 38 12 64 0",
  chair:"M-28-48v45h58v24h-58zm0 69v26m58-26v26",
} as const;

type Glyph = keyof typeof glyphs;
const byId: Record<string, Glyph> = {
  "santa-karina":"gift", "my-tree":"tree", "kungfu-bottle":"bottle", "year-recap":"calendar",
  "love-condition":"heart", "not-cute":"star", pelvis:"music", "lucky-vicky":"star",
  "look-check":"mirror", even:"dish", "kim-pot":"cat", dingding:"music",
  "villain-pov":"cinema", "choco-tteok":"glass", "brush-split":"brush", "doll-grow":"cat",
  "fun-talk":"speech", "cry-today":"tears", louder:"mic", "fake-mc":"mic",
  "kimchi-box":"box", "december-already":"calendar", "nicole-kidman-dance":"music", "six-seven":"speech",
  "sulky-beef":"dish", "bathroom-dream":"cinema", "where-taxi":"taxi", "stereo-love-funk":"music",
  "stop-stop-dance":"bolt", "cortis-redred":"bolt", "yang-euiji":"pong", "pretty-girl":"star",
  illitarrest:"cinema", "frozen-cat":"cat", "tom-jerry-twist":"cat", "for-best-friend":"heart",
  "louis-funny-moments":"cinema", "scared-amaira":"cap", "fake-chair-prank":"chair", "half-reps":"strength",
};
const palettes = [
  ["#251742", "#7247c5", "#e5d9ff", "#e0ff7d"],
  ["#08232d", "#206e73", "#abf2ea", "#f9e58f"],
  ["#34192b", "#a14667", "#ffe1eb", "#ffbd90"],
  ["#172543", "#386ab6", "#dfeeff", "#f4d9ff"],
  ["#322217", "#aa663a", "#ffeedc", "#fbf393"],
  ["#18312d", "#458d64", "#dff9b4", "#bbffe4"],
  ["#312048", "#865195", "#ffeaff", "#fbe68d"],
] as const;

export function memePoster(id: string): string {
  let n=0;
  for(const c of id) n=(Math.imul(n,31)+c.charCodeAt(0))>>>0;
  const [bg,light,ink,accent]=palettes[n%palettes.length];
  const glyph=glyphs[byId[id]||"speech"];
  const rotate=(n%15)-7;
  const svg=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 360">
    <defs><linearGradient id="g" x1="0" y1="1" x2="1" y2="0" gradientUnits="objectBoundingBox"><stop stop-color="${bg}"/><stop offset="1" stop-color="${light}"/></linearGradient></defs>
    <path d="M0 0h480v360H0z" fill="url(#g)"/>
    <g fill="none" stroke="${ink}" opacity=".22" stroke-width="2"><circle cx="395" cy="20" r="112"/><circle cx="395" cy="20" r="144"/><circle cx="395" cy="20" r="177"/><path d="M0 302h480M0 316h480M0 330h480"/></g>
    <circle cx="240" cy="180" r="119" fill="${bg}" opacity=".54" stroke="${ink}" stroke-width="2"/>
    <circle cx="240" cy="180" r="99" fill="none" stroke="${ink}" stroke-dasharray="4 8" opacity=".45" stroke-width="2"/>
    <path d="M106 223v38h38m192-162h38v38" fill="none" stroke="${accent}" stroke-width="5" stroke-linecap="round"/>
    <circle cx="341" cy="106" r="7" fill="${accent}"/><circle cx="119" cy="109" r="4" fill="${ink}"/><circle cx="354" cy="254" r="5" fill="${ink}"/>
    <g fill="none" stroke="${ink}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" transform="translate(240 180) rotate(${rotate}) scale(1.43)"><path d="${glyph}"/></g>
  </svg>`;
  return "data:image/svg+xml;charset=utf-8,"+encodeURIComponent(svg);
}
