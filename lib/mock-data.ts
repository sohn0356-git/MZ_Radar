import type {FeedItem,Meme} from "@/lib/types";
import {curatedVideos} from "./curated-videos";
const records=[["santa-karina","산타 카리나 테스트","2026-11","연인에게 산타 카리나 영상을 봤는지 물어 반응을 살피는 농담.","에스파 팬미팅의 산타 의상 영상이 화제가 되며 파생됐다.","산타 카리나 봤어?","https://www.instablank.com/meme/314","7QIObRjTJUY"],["kungfu-bottle","쿵푸 병 차기","2026-11","쿵푸 동작과 물병을 조합하는 숏폼 챌린지.","Kung Fu Fighting 음악을 활용한 물병 퍼포먼스가 공유됐다.","친구와 안전한 소품으로 동작 패러디하기.","https://www.instablank.com/meme"],["year-recap","올해 한 게 없네?","2026-11","별일 없었다는 말과 달리 한 해의 추억을 차례로 보여주는 영상.","월별 사진을 빠르게 연결하는 연말 회고 포맷으로 소개됐다.","올해 한 게 없네? 하면서 여행 사진 열두 장 공개.","https://www.instablank.com/meme"],["love-condition","연애의 조건 챌린지","2026-11","과거 걸그룹 노래에 맞춰 안무를 재현하는 챌린지.","베스티의 곡이 후배 그룹의 안무 콘텐츠로 다시 주목받았다.","친구와 포인트 안무를 맞춰 촬영하기.","https://yongdev.dev/post/2026%EB%85%84-11%EC%9B%94-%EB%A7%88%EC%A7%80%EB%A7%89-%EC%A3%BC-sns-%ED%8A%B8%EB%A0%8C%EB%93%9C%EB%B0%88-top-10"],["not-cute","NOT CUTE ANYMORE 챌린지","2025-12","모자를 잡힌 듯한 자세에서 다리를 흔드는 영상 포맷.","2025년 SNS 챌린지 결산에 소개된 안무 포맷이다.","친구와 모자 동작을 맞춰 촬영하기.","https://dafanew.com/trend/?bmode=view&idx=169237242"],["pelvis","골반 통신","2025","골반이 계속 움직인다는 설정을 활용한 코믹한 연기.","크리에이터 퐁귀의 시리즈 콘텐츠에서 알려졌다.","음악이 나오자 춤을 멈출 수 없는 상황 패러디.","https://dafanew.com/trend/?bmode=view&idx=169237242","0nqK0oeVf8Q"],["lucky-vicky","럭키비키","2024","불리한 상황에서도 좋은 점을 찾아 행운으로 해석하는 표현.","2023년 9월 13일 아이브 공식 브이로그의 스페인 빵집 일화가 2024년 팬들의 패러디로 확산됐다. 등록 영상은 장원영의 실제 발언을 포함한 연합뉴스TV 보도이며 공식 브이로그 원본은 아니다.","버스를 놓쳐서 산책할 시간이 생겼네. 럭키비키!","https://enews.imbc.com/M/Detail/440384","av0GHHmXoSQ"],["look-check","외모 체크","2024","거울을 보며 자신의 모습을 장난스럽게 점검하는 표현.","엔믹스 해원의 워크돌2 승무원 체험 장면에서 알려졌다.","출근하기 전 외모 체크!","https://enews.imbc.com/M/Detail/440384"],["even","이븐하게","2024","무언가가 균일하게 완성됐는지 평가하는 말의 패러디.","흑백요리사 시즌 1에서 안성재 셰프가 평가절하의 보섭살 스테이크 익힘을 지적한 장면에서 확산됐다.","토스트가 이븐하게 구워졌네.","https://biz.chosun.com/entertainment/enter_general/2024/10/10/PGYDANVUHNY3Y3SGQPBD7QCI24/"]];

records.push(["kim-pot","김냄비펌피럽","2025","고양이 이름을 넣어 노래하는 영상 밈.","고양이와 집사의 영상에서 확산된 표현.","고양이 이름으로 노래하기.","https://www.instagram.com/reel/DFy0ziEzBpF/"],["dingding","괜찮아 딩딩딩","2025","괜찮다는 말을 리듬감 있게 반복하는 밈.","인도네시아 스트리머의 방송 클립에서 확산됐다.","실수한 뒤 괜찮다고 장난스럽게 말하기.","https://www.tiktok.com/@trend_sensitive/video/7455024719721434375"]);
records.unshift(...[["villain-pov","POV: 빌런인데","2026-12","멋진 악당처럼 등장했다가 허술한 모습으로 반전을 주는 영상.","12월 숏폼 유행 사례로 소개됐다.","빌런인데 길을 잃었을 때.","https://www.kmeme.co.kr/month/2026-12"],["choco-tteok","초코꿀떡 우유말먹","2026-12","초코 꿀떡을 우유와 함께 먹는 디저트 유행.","12월 음식 트렌드로 소개됐다.","오늘은 초코꿀떡을 우유에 말아 먹자.","https://www.kmeme.co.kr/month/2026-12"],["doll-grow","인형 키우기 챌린지","2026-12","크기가 다른 인형을 순서대로 보여 성장하는 것처럼 연출한다.","12월 릴스 챌린지로 소개됐다.","작은 인형부터 큰 인형까지 보여주기.","https://www.kmeme.co.kr/month/2026-12"],["fun-talk","잼얘","2026-12","재미있는 이야기의 줄임말.","12월 유행어 목록에 소개됐다. 최초 발생 시점은 미확인.","잼얘 하나 해줘.","https://www.kmeme.co.kr/month/2026-12"],["cry-today","어차피 오늘 울려고 했음","2026-12","감동받은 사실을 장난스럽게 부정하는 말.","12월 댓글 유행 사례로 소개됐다.","이 영상 때문은 아니고 어차피 오늘 울려고 했음.","https://www.kmeme.co.kr/month/2026-12"],["louder","라우럴","2026-11","영어 Louder를 독특한 발음으로 따라 하는 표현.","블랙핑크 지수의 무대 발언이 화제가 됐다.","응원 소리 라우럴!","https://www.instablank.com/meme?month=11&sort=view&year=2026"],["fake-mc","존박 투컷 디스랩","2026-11","친분이 거의 없는 상대를 겨냥한 디스랩의 엉뚱함을 즐기는 밈.","존박의 FAKE MC와 투컷의 반응이 화제가 됐다.","만난 적도 없는데 디스곡이라니.","https://www.instablank.com/meme?month=11&sort=view&year=2026"],["kimchi-box","김치통 26시간 사투","2026-11","열리지 않는 김치통을 두고 여러 이용자가 해결책을 제안한 이야기.","스레드에서 김치통 개봉 과정이 공유됐다.","오늘도 김치통과 씨름 중.","https://www.instablank.com/meme?month=11&sort=view&year=2026"],["december-already","벌써 12월이라니","2026-12","옛 방송의 말끝이 잠기는 억양을 흉내 내는 계절 밈.","12월에 다시 공유된 방송 성대모사 포맷이다.","벌써 12월이라니.","https://www.instablank.com/meme?q=%EC%9D%BC&year=2026"]]);
records.unshift(
 ["nicole-kidman-dance","니콜 키드먼 챌린지","2026-12","아델라의 Nicole Kidman에 맞춰 추는 안무 챌린지.","숏폼에서 퍼진 안무다. 링크는 지효의 챌린지 영상이다.","음악에 맞춰 포인트 동작 따라 하기.","https://www.kmeme.co.kr/month/2026-12"],
 ["six-seven","6–7 (식스 세븐)","2025","숫자 6과 7을 리듬감 있게 외치는 해외 밈.","Skrilla의 Doot Doot (6 7)가 농구 편집과 패러디에 쓰이며 확산됐다. 링크는 유래 해설이다.","6–7이라고 말하며 손바닥을 번갈아 들어 올리기.","https://knowyourmeme.com/memes/67-meme-six-seven"]
);
const directVideos: Record<string, {url:string; id:string|null; label:string; type?:string}> = {
 "villain-pov": {url:"https://www.youtube.com/shorts/5sXE-KUIUIk",id:"5sXE-KUIUIk",label:"오디디 O.D.D · 빌런인데, 영어를 인도에서 배웠을 때"},
 "choco-tteok": {url:"https://www.tiktok.com/@chu.berup/video/7709869378765851911",id:null,type:"tiktok",label:"츄베릅JMT · 초코꿀떡 우유말먹"},
 "kungfu-bottle": {url:"https://www.youtube.com/shorts/zvdsmll3sCg",id:"zvdsmll3sCg",label:"Speed Pocket · 쿵푸 물병 쌓기 챌린지"},
 "year-recap": {url:"https://www.instagram.com/reel/DfqnB8nAUve/",id:null,type:"instagram",label:"rosamkate · 월별 연말 회고 릴스"},
 "fun-talk": {url:"https://www.youtube.com/watch?v=MOFcVC4t-dA",id:"MOFcVC4t-dA",label:"진돌 · 잼얘 표현 사용 예시"},
 "cry-today": {url:"https://www.youtube.com/watch?v=9ZKPUX6wjk4",id:"9ZKPUX6wjk4",label:"USPEER OFFICIAL · 제목 속 표현 사용 예시"},
 "louder": {url:"https://www.youtube.com/shorts/PAYBHRdEHlk",id:"PAYBHRdEHlk",label:"돌한스푼 · 지수 라우럴 장면 편집"},
 "fake-mc": {url:"https://www.youtube.com/watch?v=2zoMwpCu4zM",id:"2zoMwpCu4zM",label:"존이냐박이냐 · To. 투컷 공식 음원"},
 "kimchi-box": {url:"https://www.youtube.com/watch?v=qE7RJxC2k8M",id:"qE7RJxC2k8M",label:"SBS 뉴스 · 안 열리는 김치통 보도"},
 "december-already": {url:"https://www.youtube.com/watch?v=EUdwu-78IGc",id:"EUdwu-78IGc",label:"벌써 12월이라니 · 방송 장면 재게시본"},
 "doll-grow": {url:"https://www.youtube.com/shorts/BEVks5AU2Lw",id:"BEVks5AU2Lw",label:"아지먼지 · 점점 커지는 고양이들 (포맷 예시)"},
 "nicole-kidman-dance": {url:"https://www.youtube.com/shorts/1Ovkas6R1Rs",id:"1Ovkas6R1Rs",label:"지효의 니콜 키드먼 챌린지"},
 "love-condition": {url:"https://www.youtube.com/shorts/gWwmeqxl55w",id:"gWwmeqxl55w",label:"베스티 × 리센느 연애의 조건 챌린지"},
 "not-cute": {url:"https://www.youtube.com/watch?v=-tgJECVba9c",id:"-tgJECVba9c",label:"ILLIT 공식 안무 연습 영상"},
 "look-check": {url:"https://www.youtube.com/watch?v=i3rrSbYhPnY",id:"i3rrSbYhPnY",label:"워크돌 공식 승무원 편"},
 "even": {url:"https://www.youtube.com/watch?v=ENJfhNabSqI",id:"ENJfhNabSqI",label:"평가절하의 보섭살 장면 해설"},
 "six-seven": {url:"https://www.youtube.com/shorts/0ZzMS-PNKIs",id:"0ZzMS-PNKIs",label:"6–7 밈 해설 쇼츠"},
 "santa-karina": {url:"https://www.youtube.com/watch?v=7QIObRjTJUY",id:"7QIObRjTJUY",label:"산타 카리나 반응 영상"},
 "pelvis": {url:"https://www.youtube.com/watch?v=0nqK0oeVf8Q",id:"0nqK0oeVf8Q",label:"퐁귀 · 골반이 안 멈추는데 어떡해"},
 "lucky-vicky": {url:"https://www.youtube.com/watch?v=av0GHHmXoSQ",id:"av0GHHmXoSQ",label:"연합뉴스TV · 장원영 발언을 담은 보도"},
};
const curatedById = new Map(curatedVideos.map(video => [video.id, video]));
for (const video of curatedVideos) {
  if (records.some(([id]) => id === video.id) || directVideos[video.id]) {
    throw new Error("Duplicate curated meme: " + video.id);
  }
  records.push([video.id, video.title, video.date, video.description, "확인된 영상은 아래 링크에서 볼 수 있어요.", "", video.source]);
  directVideos[video.id] = {url:video.url,id:video.videoId,label:video.channel+" · 영상 보기"};
}
const photos:Record<string,string>={"santa-karina":"https://i.ytimg.com/vi/7QIObRjTJUY/hqdefault.jpg","not-cute":"https://pic.bstarstatic.com/ugc/65651da9a93d0ff18b5e7f06b7d622e1.jpg","pelvis":"https://i.ytimg.com/vi/Jq40fLDReW8/hqdefault.jpg","look-check":"https://img1.newsis.com/2024/12/13/NISI20241213_0001728320_web.jpg","lucky-vicky":"https://i.ytimg.com/vi/av0GHHmXoSQ/hqdefault.jpg"};
function videoSources(id:string): Meme["sources"] {
 const v=directVideos[id];
 return v ? [{id:id+"-video",sourceType:v.type??"video",sourceUrl:v.url,youtubeVideoId:v.id,youtubeTimestamp:null,title:v.label,description:"영상 제공 플랫폼의 링크",isOriginal:false,isVerified:false,verificationStatus:"reference_only"}] : [];
}
export const mockMemes:Meme[]=records.map(([id,title,date,meaning,origin,example,url])=>({id,slug:id,title,aliases:[],shortDescription:meaning,meaning,originDescription:origin,culturalContext:"공개 자료를 참고해 정리한 밈 아카이브입니다. 현재 인기도는 측정하지 않았습니다.",originDate:date,originPlatform:"SNS / 공개 참고자료",originCreator:"",thumbnailUrl:photos[id]||"",trendStatus:"stable",trendScore:0,trendChange24h:0,toneTags:[],intensity:{},usageContext:{},timeline:[],categories:[(["six-seven","kungfu-bottle","year-recap"].includes(id)||curatedById.get(id)?.region==="global")?"Global Memes":"Korean Communities"],relatedMemeIds:[],sources:[{id:id+"-source",sourceType:"article",sourceUrl:url,youtubeVideoId:null,youtubeTimestamp:null,title:"참고자료",description:"유래 및 사용 맥락 참고",isOriginal:false,isVerified:false,verificationStatus:"reference_only"},...videoSources(id)],usageExamples:example?[{id:id+"-example",situation:"사용 예시 (편집자 작성)",exampleText:example,explanation:meaning,sortOrder:1}]:[],feedItems:[],createdAt:"2026-12-17T00:00:00Z",updatedAt:"2026-12-17T00:00:00Z"}));
export const mockFeedItems:{item:FeedItem;meme:Meme}[]=mockMemes.flatMap(meme=>meme.sources.filter(s=>s.youtubeVideoId||/^https:\/\/www\.(instagram\.com\/reel\/|tiktok\.com\/@[^/]+\/video\/)/.test(s.sourceUrl)).map(s=>({meme,item:{id:s.id,mediaType:"video",mediaUrl:s.sourceUrl,thumbnailUrl:meme.thumbnailUrl,sourceUrl:s.sourceUrl,youtubeVideoId:s.youtubeVideoId,youtubeTimestamp:null,shortCaption:meme.shortDescription,trendScore:0,trendStatus:"stable",publishedAt:meme.originDate.length===4?meme.originDate+"-01-01":meme.originDate.length===7?meme.originDate+"-01":meme.originDate}})));
