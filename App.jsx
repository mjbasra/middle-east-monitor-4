import { useState, useEffect, useCallback } from "react";
import { Analytics } from "@vercel/analytics/react";

const RSS_FEEDS = [
  { url: "https://www.aljazeera.com/xml/rss/all.xml", source: "Al Jazeera", credibility: "high" },
  { url: "http://feeds.bbci.co.uk/news/world/middle_east/rss.xml", source: "BBC", credibility: "high" },
  { url: "https://rss.nytimes.com/services/xml/rss/nyt/MiddleEast.xml", source: "NY Times", credibility: "high" },
  { url: "https://www.theguardian.com/world/middleeast/rss", source: "The Guardian", credibility: "high" },
  { url: "https://feeds.washingtonpost.com/rss/world", source: "Washington Post", credibility: "high" },
  { url: "https://english.alarabiya.net/tools/rss", source: "Al Arabiya", credibility: "high" },
  { url: "https://www.arabnews.com/rss.xml", source: "Arab News", credibility: "high" },
  { url: "https://www.middleeasteye.net/rss", source: "Middle East Eye", credibility: "high" },
  { url: "https://www.newarab.com/rss", source: "The New Arab", credibility: "medium" },
  { url: "https://www.al-monitor.com/rss", source: "Al-Monitor", credibility: "high" },
  { url: "https://english.aawsat.com/home/article/rss.aspx", source: "Asharq Al-Awsat", credibility: "high" },
  { url: "https://www.jpost.com/rss/rssfeedsfrontpage.aspx", source: "Jerusalem Post", credibility: "high" },
  { url: "https://www.timesofisrael.com/feed/", source: "Times of Israel", credibility: "high" },
  { url: "https://www.iranintl.com/en/feed", source: "Iran Intl", credibility: "medium" },
  { url: "https://www.rudaw.net/english/rss", source: "Rudaw", credibility: "medium" },
  { url: "https://thecradle.co/feed", source: "The Cradle", credibility: "medium" },
  { url: "https://gulfnews.com/rss/uae", source: "Gulf News", credibility: "high" },
  { url: "https://www.egyptindependent.com/feed/", source: "Egypt Independent", credibility: "medium" },
  { url: "https://www.middleeastmonitor.com/feed/", source: "MEMO", credibility: "medium" },
  { url: "https://english.almayadeen.net/rss", source: "Al Mayadeen", credibility: "medium" },
];

const TELEGRAM_CHANNELS = [
  { username: "ClashReport", source: "Clash Report", credibility: "medium" },
  { username: "Middle_East_Spectator", source: "ME Spectator", credibility: "medium" },
];

const RSS_PROXIES = [
  (u) => `https://api.rss2json.com/v1/api.json?rss_url=${encodeURIComponent(u)}`,
  (u) => `https://api.allorigins.win/get?url=${encodeURIComponent(u)}`,
];
const REFRESH_MS = 300000;
const FETCH_TIMEOUT = 10000;

const CK = {
  iraq:["iraq","iraqi","baghdad","basra","kurdistan","mosul","nineveh","erbil","kirkuk","nasiriyah","peshmerga","pkk"],
  iran:["iran","iranian","tehran","fordow","khamenei","irgc","natanz","raisi","pezeshkian"],
  israel:["israel","israeli","palestine","palestinian","gaza","west bank","netanyahu","hamas","tel aviv","jerusalem","idf","jenin","ramallah","nablus","hebron","rafah","khan younis"],
  syria:["syria","syrian","damascus","assad","aleppo","idlib","hts"],
  lebanon:["lebanon","lebanese","beirut","hezbollah","nasrallah"],
  yemen:["yemen","yemeni","houthi","sanaa","aden","ansar allah"],
  uae:["uae","emirates","emirati","abu dhabi","dubai"],
  saudi:["saudi","riyadh","jeddah","mecca","neom","vision 2030","mbs"],
  jordan:["jordan","jordanian","amman","abdullah"],
  egypt:["egypt","egyptian","cairo","sisi","suez","sinai"],
  qatar:["qatar","qatari","doha"],
  bahrain:["bahrain","bahraini","manama"],
  kuwait:["kuwait","kuwaiti"],
};
const TK = {
  conflict:["military","attack","strike","missile","bomb","war","troops","killed","airstrike","drone","weapon","combat","battle","ceasefire","hostage","militant","explosion","shelling","offensive","rocket"],
  politics:["president","minister","election","parliament","government","diplomacy","summit","agreement","treaty","vote","sanction","negotiate","talks","embassy"],
  economics:["economy","economic","oil","trade","investment","market","billion","million","bank","finance","export","currency","budget","gdp","inflation"],
  social:["protest","rally","demonstrat","activist","rights","refugee","humanitarian","crisis","women","education","health"],
};

const T = {
  en:{title:"Middle East Monitor",subtitle:"Live News & Intelligence",search:"Search headlines...",high:"Verified",medium:"Standard",low:"Unverified",readMore:"Tap to read",readLess:"Show less",live:"LIVE",madeBy:"Made by MJ",noResults:"No stories found",noResultsSub:"Try adjusting your filters",lang:"\u0639\u0631\u0628\u064A",briefing:"AI Briefing",briefingFor:"AI Briefing \u2014",allRegion:"Middle East Overview",generating:"Analysing latest developments...",close:"Close",online:"online now",allNews:"Latest",stories:"stories",lastUpdated:"Updated",retry:"Retry",demo:"Showing cached headlines"},
  ar:{title:"\u0645\u0631\u0627\u0642\u0628 \u0627\u0644\u0634\u0631\u0642 \u0627\u0644\u0623\u0648\u0633\u0637",subtitle:"\u0623\u062E\u0628\u0627\u0631 \u0648\u0627\u0633\u062A\u062E\u0628\u0627\u0631\u0627\u062A \u0645\u0628\u0627\u0634\u0631\u0629",search:"\u0628\u062D\u062B \u0641\u064A \u0627\u0644\u0639\u0646\u0627\u0648\u064A\u0646...",high:"\u0645\u0648\u062B\u0642",medium:"\u0639\u0627\u062F\u064A",low:"\u063A\u064A\u0631 \u0645\u0648\u062B\u0642",readMore:"\u0627\u0636\u063A\u0637 \u0644\u0644\u0642\u0631\u0627\u0621\u0629",readLess:"\u0623\u0642\u0644",live:"\u0645\u0628\u0627\u0634\u0631",madeBy:"\u0635\u0646\u0639 \u0628\u0648\u0627\u0633\u0637\u0629 MJ",noResults:"\u0644\u0627 \u062A\u0648\u062C\u062F \u0623\u062E\u0628\u0627\u0631",noResultsSub:"\u062D\u0627\u0648\u0644 \u062A\u063A\u064A\u064A\u0631 \u0627\u0644\u0641\u0644\u0627\u062A\u0631",lang:"EN",briefing:"\u0645\u0644\u062E\u0635 AI",briefingFor:"\u0645\u0644\u062E\u0635 AI \u2014",allRegion:"\u0646\u0638\u0631\u0629 \u0639\u0627\u0645\u0629 \u0639\u0644\u0649 \u0627\u0644\u0634\u0631\u0642 \u0627\u0644\u0623\u0648\u0633\u0637",generating:"\u062C\u0627\u0631\u064A \u062A\u062D\u0644\u064A\u0644 \u0622\u062E\u0631 \u0627\u0644\u062A\u0637\u0648\u0631\u0627\u062A...",close:"\u0625\u063A\u0644\u0627\u0642",online:"\u0645\u062A\u0635\u0644 \u0627\u0644\u0622\u0646",allNews:"\u0622\u062E\u0631 \u0627\u0644\u0623\u062E\u0628\u0627\u0631",stories:"\u062E\u0628\u0631",lastUpdated:"\u0622\u062E\u0631 \u062A\u062D\u062F\u064A\u062B",retry:"\u0625\u0639\u0627\u062F\u0629",demo:"\u0639\u0631\u0636 \u0639\u0646\u0627\u0648\u064A\u0646 \u0645\u062E\u0632\u0646\u0629"},
};

const COUNTRIES=[{id:"all",en:"All",ar:"\u0627\u0644\u0643\u0644",flag:"\uD83C\uDF0D"},{id:"iraq",en:"Iraq",ar:"\u0627\u0644\u0639\u0631\u0627\u0642",flag:"\uD83C\uDDEE\uD83C\uDDF6"},{id:"iran",en:"Iran",ar:"\u0625\u064A\u0631\u0627\u0646",flag:"\uD83C\uDDEE\uD83C\uDDF7"},{id:"israel",en:"Israel / Palestine",ar:"\u0641\u0644\u0633\u0637\u064A\u0646 / \u0625\u0633\u0631\u0627\u0626\u064A\u0644",flag:"\uD83C\uDDEE\uD83C\uDDF1\uD83C\uDDF5\uD83C\uDDF8"},{id:"syria",en:"Syria",ar:"\u0633\u0648\u0631\u064A\u0627",flag:"\uD83C\uDDF8\uD83C\uDDFE"},{id:"lebanon",en:"Lebanon",ar:"\u0644\u0628\u0646\u0627\u0646",flag:"\uD83C\uDDF1\uD83C\uDDE7"},{id:"yemen",en:"Yemen",ar:"\u0627\u0644\u064A\u0645\u0646",flag:"\uD83C\uDDFE\uD83C\uDDEA"},{id:"uae",en:"UAE",ar:"\u0627\u0644\u0625\u0645\u0627\u0631\u0627\u062A",flag:"\uD83C\uDDE6\uD83C\uDDEA"},{id:"saudi",en:"Saudi Arabia",ar:"\u0627\u0644\u0633\u0639\u0648\u062F\u064A\u0629",flag:"\uD83C\uDDF8\uD83C\uDDE6"},{id:"jordan",en:"Jordan",ar:"\u0627\u0644\u0623\u0631\u062F\u0646",flag:"\uD83C\uDDEF\uD83C\uDDF4"},{id:"egypt",en:"Egypt",ar:"\u0645\u0635\u0631",flag:"\uD83C\uDDEA\uD83C\uDDEC"},{id:"qatar",en:"Qatar",ar:"\u0642\u0637\u0631",flag:"\uD83C\uDDF6\uD83C\uDDE6"},{id:"bahrain",en:"Bahrain",ar:"\u0627\u0644\u0628\u062D\u0631\u064A\u0646",flag:"\uD83C\uDDE7\uD83C\uDDED"},{id:"kuwait",en:"Kuwait",ar:"\u0627\u0644\u0643\u0648\u064A\u062A",flag:"\uD83C\uDDF0\uD83C\uDDFC"}];
const TOPICS=[{id:"all",en:"All Topics",ar:"\u0627\u0644\u0643\u0644",icon:"\u25C9"},{id:"conflict",en:"Conflicts",ar:"\u0646\u0632\u0627\u0639\u0627\u062A",icon:"\u2694"},{id:"politics",en:"Politics",ar:"\u0633\u064A\u0627\u0633\u0629",icon:"\uD83C\uDFDB"},{id:"economics",en:"Economics",ar:"\u0627\u0642\u062A\u0635\u0627\u062F",icon:"\uD83D\uDCCA"},{id:"social",en:"Protests",ar:"\u0627\u062D\u062A\u062C\u0627\u062C\u0627\u062A",icon:"\uD83D\uDCE2"}];
const CRC={high:{d:{dot:"#34d399",bg:"rgba(52,211,153,0.08)",t:"#6ee7b7"},l:{dot:"#059669",bg:"rgba(5,150,105,0.06)",t:"#047857"}},medium:{d:{dot:"#fbbf24",bg:"rgba(251,191,36,0.08)",t:"#fcd34d"},l:{dot:"#d97706",bg:"rgba(217,119,6,0.06)",t:"#b45309"}},low:{d:{dot:"#f87171",bg:"rgba(248,113,113,0.08)",t:"#fca5a5"},l:{dot:"#dc2626",bg:"rgba(220,38,38,0.06)",t:"#b91c1c"}}};

const DEMO=[
  {id:"d1",headline:"Gaza ceasefire negotiations resume as diplomatic pressure mounts",summary:"International mediators convened emergency talks in Cairo to broker a renewed ceasefire between Israel and Hamas.",country:"israel",topic:"conflict",source:"Al Jazeera",credibility:"high",link:"#",pubDate:new Date(Date.now()-3600000).toISOString(),time:{en:"1h ago",ar:"\u0645\u0646\u0630 1 \u0633"},isTelegram:false},
  {id:"d2",headline:"BREAKING: IDF confirms major operation in northern Gaza",summary:"The Israeli military launched a large-scale ground operation in the Jabalia area with heavy clashes reported.",country:"israel",topic:"conflict",source:"Clash Report",credibility:"medium",link:"#",pubDate:new Date(Date.now()-5400000).toISOString(),time:{en:"1h ago",ar:"\u0645\u0646\u0630 1 \u0633"},isTelegram:true},
  {id:"d3",headline:"Saudi Arabia unveils $100B tech fund under Vision 2030",summary:"MBS announced a massive tech investment initiative targeting AI, semiconductors, and renewable energy.",country:"saudi",topic:"economics",source:"BBC",credibility:"high",link:"#",pubDate:new Date(Date.now()-7200000).toISOString(),time:{en:"2h ago",ar:"\u0645\u0646\u0630 2 \u0633"},isTelegram:false},
  {id:"d4",headline:"Iran nuclear talks face new hurdles as IAEA raises concerns",summary:"IAEA reported Iran accelerated enrichment at Fordow, complicating negotiations.",country:"iran",topic:"politics",source:"NY Times",credibility:"high",link:"#",pubDate:new Date(Date.now()-10800000).toISOString(),time:{en:"3h ago",ar:"\u0645\u0646\u0630 3 \u0633"},isTelegram:false},
  {id:"d5",headline:"Hezbollah launches rocket barrage at northern Israel",summary:"Over 150 rockets targeted military installations in the Galilee after Israeli strikes in Beirut.",country:"lebanon",topic:"conflict",source:"ME Spectator",credibility:"medium",link:"#",pubDate:new Date(Date.now()-12600000).toISOString(),time:{en:"3h ago",ar:"\u0645\u0646\u0630 3 \u0633"},isTelegram:true},
  {id:"d6",headline:"Lebanon forms new government after months of deadlock",summary:"A new cabinet was announced with a mandate to address the economic crisis and banking reforms.",country:"lebanon",topic:"politics",source:"Al Arabiya",credibility:"high",link:"#",pubDate:new Date(Date.now()-14400000).toISOString(),time:{en:"4h ago",ar:"\u0645\u0646\u0630 4 \u0633"},isTelegram:false},
  {id:"d7",headline:"Houthi forces strike vessel in Red Sea with anti-ship missiles",summary:"Ansar Allah claimed responsibility for attacking a cargo ship in Bab el-Mandeb strait.",country:"yemen",topic:"conflict",source:"Clash Report",credibility:"medium",link:"#",pubDate:new Date(Date.now()-16200000).toISOString(),time:{en:"4h ago",ar:"\u0645\u0646\u0630 4 \u0633"},isTelegram:true},
  {id:"d8",headline:"Iraq oil exports reach record high amid OPEC+ adjustments",summary:"Iraq's Oil Ministry reported a surge in crude exports through the Basra terminal.",country:"iraq",topic:"economics",source:"Arab News",credibility:"high",link:"#",pubDate:new Date(Date.now()-18000000).toISOString(),time:{en:"5h ago",ar:"\u0645\u0646\u0630 5 \u0633"},isTelegram:false},
  {id:"d9",headline:"Syria reconstruction gains momentum with Arab state funding",summary:"A coalition of Arab states pledged financial support for rebuilding Syrian infrastructure.",country:"syria",topic:"politics",source:"Middle East Eye",credibility:"high",link:"#",pubDate:new Date(Date.now()-21600000).toISOString(),time:{en:"6h ago",ar:"\u0645\u0646\u0630 6 \u0633"},isTelegram:false},
  {id:"d10",headline:"Egyptian military launches anti-terror operation in Sinai",summary:"Operation Sinai Shield deployed special forces targeting militant hideouts in northern Sinai.",country:"egypt",topic:"conflict",source:"The Guardian",credibility:"high",link:"#",pubDate:new Date(Date.now()-25200000).toISOString(),time:{en:"7h ago",ar:"\u0645\u0646\u0630 7 \u0633"},isTelegram:false},
  {id:"d11",headline:"IRGC conducts missile tests near Strait of Hormuz",summary:"Iran's Revolutionary Guards carried out ballistic missile exercises in the Persian Gulf.",country:"iran",topic:"conflict",source:"ME Spectator",credibility:"medium",link:"#",pubDate:new Date(Date.now()-28800000).toISOString(),time:{en:"8h ago",ar:"\u0645\u0646\u0630 8 \u0633"},isTelegram:true},
  {id:"d12",headline:"Qatar mediates new hostage negotiations between Israel and Hamas",summary:"Doha-based mediators facilitated indirect talks on a phased hostage release framework.",country:"qatar",topic:"politics",source:"Washington Post",credibility:"high",link:"#",pubDate:new Date(Date.now()-32400000).toISOString(),time:{en:"9h ago",ar:"\u0645\u0646\u0630 9 \u0633"},isTelegram:false},
  {id:"d13",headline:"Jordan hosts emergency summit on regional water scarcity",summary:"King Abdullah convened leaders to address the water shortage affecting the Jordan River basin.",country:"jordan",topic:"social",source:"Al-Monitor",credibility:"high",link:"#",pubDate:new Date(Date.now()-36000000).toISOString(),time:{en:"10h ago",ar:"\u0645\u0646\u0630 10 \u0633"},isTelegram:false},
  {id:"d14",headline:"UAE and Turkey sign landmark defense cooperation agreement",summary:"Abu Dhabi and Ankara finalized a military cooperation pact covering exercises and intelligence sharing.",country:"uae",topic:"politics",source:"Gulf News",credibility:"high",link:"#",pubDate:new Date(Date.now()-39600000).toISOString(),time:{en:"11h ago",ar:"\u0645\u0646\u0630 11 \u0633"},isTelegram:false},
  {id:"d15",headline:"Kuwait elections see record turnout amid reform demands",summary:"Citizens voted in unprecedented numbers with opposition candidates on anti-corruption platforms.",country:"kuwait",topic:"politics",source:"Times of Israel",credibility:"high",link:"#",pubDate:new Date(Date.now()-43200000).toISOString(),time:{en:"12h ago",ar:"\u0645\u0646\u0630 12 \u0633"},isTelegram:false},
];

function classify(text,map){const l=text.toLowerCase();let b=null,s=0;for(const[id,kw]of Object.entries(map)){let sc=0;for(const k of kw)if(l.includes(k))sc++;if(sc>s){s=sc;b=id;}}return b;}
function timeAgo(d){const m=Math.floor((Date.now()-new Date(d).getTime())/60000);if(m<1)return{en:"Just now",ar:"\u0627\u0644\u0622\u0646"};if(m<60)return{en:`${m}m ago`,ar:`\u0645\u0646\u0630 ${m} \u062F`};const h=Math.floor(m/60);if(h<24)return{en:`${h}h ago`,ar:`\u0645\u0646\u0630 ${h} \u0633`};const dy=Math.floor(h/24);return{en:`${dy}d ago`,ar:`\u0645\u0646\u0630 ${dy} \u064A`};}
function strip(h){if(!h)return"";return h.replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g,"$1").replace(/<[^>]*>/g,"").replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;/g,'"').replace(/&#0?39;/g,"'").replace(/&apos;/g,"'").replace(/&nbsp;/g," ").trim();}
function fetchT(url,ms){const c=new AbortController();const t=setTimeout(()=>c.abort(),ms);return fetch(url,{signal:c.signal}).finally(()=>clearTimeout(t));}

async function tryRSS(feedUrl,source,credibility){
  const items=[];
  try{const r=await fetchT(RSS_PROXIES[0](feedUrl),FETCH_TIMEOUT);if(r.ok){const d=await r.json();if(d.status==="ok"&&d.items?.length>0){for(const it of d.items){const ti=strip(it.title||""),de=strip(it.description||"");const co=classify(`${ti} ${de}`,CK);if(!co)continue;items.push({id:it.guid||it.link||Math.random().toString(36),headline:ti,summary:de.length>300?de.slice(0,300)+"...":de,country:co,topic:classify(`${ti} ${de}`,TK)||"politics",source,credibility,link:it.link,pubDate:it.pubDate,time:timeAgo(it.pubDate),isTelegram:false});}if(items.length>0)return items;}}}catch{}
  try{const r=await fetchT(RSS_PROXIES[1](feedUrl),FETCH_TIMEOUT);if(r.ok){const d=await r.json();const xml=d.contents||"";const re=/<item[\s>]([\s\S]*?)<\/item>/gi;let m;while((m=re.exec(xml))!==null){const b=m[1];const g=(tag)=>{const x=b.match(new RegExp(`<${tag}[^>]*>([\\s\\S]*?)<\\/${tag}>`,"i"));return x?strip(x[1]):"";};const ti=g("title"),de=g("description"),link=g("link"),pd=g("pubDate");const co=classify(`${ti} ${de}`,CK);if(!co)continue;items.push({id:link||Math.random().toString(36),headline:ti,summary:de.length>300?de.slice(0,300)+"...":de,country:co,topic:classify(`${ti} ${de}`,TK)||"politics",source,credibility,link,pubDate:pd,time:timeAgo(pd),isTelegram:false});}}}catch{}
  return items;
}

async function fetchTG(username,source,credibility){
  const items=[];
  try{
    const url=`https://api.allorigins.win/get?url=${encodeURIComponent(`https://t.me/s/${username}`)}`;
    const r=await fetchT(url,FETCH_TIMEOUT);if(!r.ok)return items;
    const d=await r.json();const html=d.contents||"";
    const re=/class="tgme_widget_message_text[^"]*"[^>]*>([\s\S]*?)<\/div>/gi;
    const dre=/datetime="([^"]*)"/gi;const texts=[];const dates=[];let sm;
    while((sm=re.exec(html))!==null)texts.push(strip(sm[1]));
    while((sm=dre.exec(html))!==null)dates.push(sm[1]);
    for(let i=0;i<texts.length;i++){
      const raw=texts[i];if(!raw||raw.length<20)continue;
      const ds=dates[i]||new Date().toISOString();
      const co=classify(raw,CK);if(!co)continue;
      items.push({id:`tg-${username}-${i}`,headline:raw.length>150?raw.slice(0,150)+"...":raw,summary:raw.length>300?raw.slice(0,300)+"...":raw,country:co,topic:classify(raw,TK)||"conflict",source,credibility,link:`https://t.me/s/${username}`,pubDate:ds,time:timeAgo(ds),isTelegram:true});
    }
  }catch{}
  return items;
}

async function fetchAll(){
  const rss=RSS_FEEDS.map(f=>tryRSS(f.url,f.source,f.credibility));
  const tg=TELEGRAM_CHANNELS.map(c=>fetchTG(c.username,c.source,c.credibility));
  const res=await Promise.allSettled([...rss,...tg]);
  const all=res.filter(r=>r.status==="fulfilled").flatMap(r=>r.value);
  all.sort((a,b)=>new Date(b.pubDate)-new Date(a.pubDate));
  const seen=new Set();return all.filter(i=>{const k=i.headline.toLowerCase().slice(0,60);if(seen.has(k))return false;seen.add(k);return true;});
}

const Logo=({dark,size=28})=>{const blue=dark?"#0a84ff":"#007aff";return(<div style={{width:size,height:size,position:"relative",flexShrink:0}}><svg width={size} height={size} viewBox="0 0 40 40" fill="none" style={{position:"absolute",top:0,left:0}}><circle cx="20" cy="20" r="18" stroke={blue} strokeWidth="1.5" opacity="0.3"/><circle cx="20" cy="20" r="12" stroke={blue} strokeWidth="1.5" opacity="0.5"/><circle cx="20" cy="20" r="6" fill={blue} opacity="0.15"/><circle cx="20" cy="20" r="2.5" fill={blue}/><circle cx="26" cy="14" r="1.5" fill="#34d399" style={{animation:"pulse 2s infinite"}}/><circle cx="13" cy="24" r="1.5" fill="#fbbf24" style={{animation:"pulse 2.5s infinite 0.5s"}}/></svg><div style={{position:"absolute",top:0,left:0,width:"100%",height:"100%",animation:"spin 4s linear infinite"}}><svg width={size} height={size} viewBox="0 0 40 40" fill="none"><line x1="20" y1="20" x2="20" y2="3" stroke={blue} strokeWidth="1.5" strokeLinecap="round" opacity="0.7"/></svg></div></div>);};
const CB=({level,lang,dark})=>{const c=dark?CRC[level].d:CRC[level].l;return<span style={{display:"inline-flex",alignItems:"center",gap:3,fontSize:10,fontWeight:600,padding:"2px 6px",borderRadius:6,background:c.bg,color:c.t}}><span style={{width:4,height:4,borderRadius:"50%",background:c.dot}}/>{T[lang][level]}</span>;};
const TGBadge=({dark})=><span style={{display:"inline-flex",alignItems:"center",gap:3,fontSize:10,fontWeight:600,padding:"2px 6px",borderRadius:6,background:dark?"rgba(0,136,204,0.12)":"rgba(0,136,204,0.08)",color:dark?"#5bc8f5":"#0088cc"}}><svg width="10" height="10" viewBox="0 0 24 24" fill="currentColor"><path d="M11.944 0A12 12 0 0 0 0 12a12 12 0 0 0 12 12 12 12 0 0 0 12-12A12 12 0 0 0 12 0a12 12 0 0 0-.056 0zm4.962 7.224c.1-.002.321.023.465.14a.506.506 0 0 1 .171.325c.016.093.036.306.02.472-.18 1.898-.962 6.502-1.36 8.627-.168.9-.499 1.201-.82 1.23-.696.065-1.225-.46-1.9-.902-1.056-.693-1.653-1.124-2.678-1.8-1.185-.78-.417-1.21.258-1.91.177-.184 3.247-2.977 3.307-3.23.007-.032.014-.15-.056-.212s-.174-.041-.249-.024c-.106.024-1.793 1.14-5.061 3.345-.48.33-.913.49-1.302.48-.428-.008-1.252-.241-1.865-.44-.752-.245-1.349-.374-1.297-.789.027-.216.325-.437.893-.663 3.498-1.524 5.83-2.529 6.998-3.014 3.332-1.386 4.025-1.627 4.476-1.635z"/></svg>TG</span>;
const Skel=({dark})=><div style={{padding:20}}>{[0,1,2,3,4,5].map(i=><div key={i} style={{marginBottom:20,opacity:0.5}}><div style={{height:8,width:80,borderRadius:6,marginBottom:10,background:dark?"rgba(255,255,255,0.05)":"rgba(0,0,0,0.05)",animation:"pulse 1.8s ease-in-out infinite",animationDelay:`${i*150}ms`}}/><div style={{height:13,width:"95%",borderRadius:6,marginBottom:6,background:dark?"rgba(255,255,255,0.05)":"rgba(0,0,0,0.05)",animation:"pulse 1.8s ease-in-out infinite",animationDelay:`${i*150+50}ms`}}/><div style={{height:13,width:"60%",borderRadius:6,marginBottom:10,background:dark?"rgba(255,255,255,0.05)":"rgba(0,0,0,0.05)",animation:"pulse 1.8s ease-in-out infinite",animationDelay:`${i*150+100}ms`}}/></div>)}</div>;

const Brief=({dark,lang,t,countryId,articles,onClose})=>{const[content,setContent]=useState(null);const[ld,setLd]=useState(true);const isR=lang==="ar";const co=COUNTRIES.find(c=>c.id===countryId);const lb=countryId==="all"?t.allRegion:(co?.[lang]||"");useEffect(()=>{setLd(true);setContent(null);const rel=countryId==="all"?articles.slice(0,20):articles.filter(a=>a.country===countryId).slice(0,12);if(!rel.length){setContent([{title:"No data",body:"No articles for this region."}]);setLd(false);return;}const hl=rel.map((a,i)=>`${i+1}. [${a.source}] ${a.headline}`).join("\n");fetch("https://api.anthropic.com/v1/messages",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:1000,messages:[{role:"user",content:`You are a senior Middle East intelligence analyst. Based on these headlines, write a concise daily briefing with 3-4 key points. Each point has a short title and 1-2 sentence analysis. ${lang==="ar"?"Write in Arabic.":"Write in English."}\n\nFormat: JSON array [{"title":"...","body":"..."},...]\nRespond ONLY with JSON, no markdown.\n\nHeadlines:\n${hl}`}]})}).then(r=>r.json()).then(d=>{try{const tx=d.content?.find(b=>b.type==="text")?.text||"[]";setContent(JSON.parse(tx.replace(/```json|```/g,"").trim()));}catch{setContent([{title:"Summary",body:d.content?.[0]?.text||"Could not parse."}]);}setLd(false);}).catch(()=>{setContent([{title:"Unavailable",body:"AI briefing could not be generated."}]);setLd(false);});},[countryId,articles.length,lang]);return(<div style={{position:"fixed",inset:0,zIndex:100,display:"flex",alignItems:"flex-end",justifyContent:"center",background:"rgba(0,0,0,0.5)",backdropFilter:"blur(8px)",animation:"fadeIn 0.2s ease"}} onClick={onClose}><div style={{width:"100%",maxWidth:680,maxHeight:"80vh",overflow:"auto",background:dark?"#1c1c1e":"#fff",borderRadius:"16px 16px 0 0",animation:"slideUp 0.3s ease"}} onClick={e=>e.stopPropagation()} dir={isR?"rtl":"ltr"}><div style={{display:"flex",justifyContent:"center",padding:"8px 0 0"}}><div style={{width:36,height:4,borderRadius:2,background:dark?"rgba(255,255,255,0.15)":"rgba(0,0,0,0.12)"}}/></div><div style={{padding:"12px 20px 8px",display:"flex",alignItems:"center",justifyContent:"space-between"}}><div style={{display:"flex",alignItems:"center",gap:8}}><span style={{fontSize:20}}>🤖</span><div><h2 style={{fontSize:15,fontWeight:700,color:dark?"#fff":"#000"}}>{t.briefingFor} {lb}</h2><p style={{fontSize:11,color:"#8e8e93",marginTop:1}}>{new Date().toLocaleDateString(lang==="ar"?"ar-EG":"en-GB",{weekday:"long",day:"numeric",month:"long"})}</p></div></div><button onClick={onClose} style={{fontSize:13,fontWeight:600,padding:"6px 14px",borderRadius:20,border:"none",cursor:"pointer",background:dark?"rgba(255,255,255,0.08)":"rgba(0,0,0,0.05)",color:dark?"#0a84ff":"#007aff"}}>{t.close}</button></div>{ld?<div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:10,padding:"48px 0"}}><div style={{width:18,height:18,border:`2.5px solid ${dark?"rgba(10,132,255,0.25)":"rgba(0,122,255,0.2)"}`,borderTopColor:dark?"#0a84ff":"#007aff",borderRadius:"50%",animation:"spin 0.7s linear infinite"}}/><span style={{fontSize:13,color:"#8e8e93"}}>{t.generating}</span></div>:<div style={{padding:"8px 20px 24px"}}>{(content||[]).map((it,i)=><div key={i} style={{padding:"14px 0",borderBottom:i<(content||[]).length-1?`1px solid ${dark?"rgba(255,255,255,0.06)":"rgba(0,0,0,0.06)"}`:"none"}}><div style={{display:"flex",gap:12,alignItems:"flex-start"}}><span style={{fontSize:20,fontWeight:800,color:dark?"#2c2c2e":"#e5e5ea",fontFamily:"Georgia,serif",flexShrink:0,width:28,textAlign:"center",lineHeight:"1.3"}}>{i+1}</span><div style={{flex:1}}><h3 style={{fontSize:14,fontWeight:700,color:dark?"#f5f5f7":"#1d1d1f",lineHeight:1.35}}>{it.title}</h3><p style={{fontSize:13,color:dark?"#8e8e93":"#6e6e73",lineHeight:1.65,marginTop:4}}>{it.body}</p></div></div></div>)}</div>}</div></div>);};

const Card=({a,dark,lang,t,i:idx})=>{const[exp,setExp]=useState(false);const co=COUNTRIES.find(c=>c.id===a.country);const isR=lang==="ar";return(<div onClick={()=>setExp(!exp)} style={{padding:"14px 20px",cursor:"pointer",transition:"background 0.15s",borderBottom:`1px solid ${dark?"rgba(255,255,255,0.04)":"rgba(0,0,0,0.04)"}`,animation:"fadeSlideIn 0.35s ease both",animationDelay:`${Math.min(idx,20)*35}ms`}} dir={isR?"rtl":"ltr"} onMouseEnter={e=>e.currentTarget.style.background=dark?"rgba(255,255,255,0.02)":"rgba(0,0,0,0.015)"} onMouseLeave={e=>e.currentTarget.style.background="transparent"}><div style={{display:"flex",alignItems:"center",gap:6,marginBottom:6,flexWrap:"wrap",flexDirection:isR?"row-reverse":"row"}}><span style={{fontSize:12,color:"#8e8e93"}}>{co?.flag} {co?.[lang]}</span><span style={{fontSize:10,color:dark?"#3a3a3c":"#d1d1d6"}}>·</span><span style={{fontSize:11,color:dark?"#48484a":"#aeaeb2"}}>{a.time[lang]}</span></div><h3 style={{fontSize:15,fontWeight:700,lineHeight:1.4,marginBottom:6,color:dark?"#f5f5f7":"#1d1d1f",fontFamily:isR?"'Noto Sans Arabic',sans-serif":"'Newsreader',Georgia,serif",letterSpacing:isR?0:"-0.01em"}}>{a.headline}</h3><div style={{maxHeight:exp?500:0,opacity:exp?1:0,overflow:"hidden",transition:"all 0.3s ease"}}><p style={{fontSize:13,lineHeight:1.7,marginBottom:8,color:dark?"#8e8e93":"#6e6e73"}}>{a.summary}</p>{a.link&&a.link!=="#"&&<a href={a.link} target="_blank" rel="noopener noreferrer" onClick={e=>e.stopPropagation()} style={{fontSize:12,fontWeight:600,color:dark?"#0a84ff":"#007aff",textDecoration:"none"}}>Read full article →</a>}</div><div style={{display:"flex",alignItems:"center",gap:8,marginTop:4,flexDirection:isR?"row-reverse":"row"}}><span style={{fontSize:11,fontWeight:600,color:dark?"#636366":"#8e8e93"}}>{a.source}</span>{a.isTelegram&&<TGBadge dark={dark}/>}<CB level={a.credibility} lang={lang} dark={dark}/><span style={{fontSize:11,color:dark?"#3a3a3c":"#c7c7cc",[isR?"marginRight":"marginLeft"]:"auto"}}>{exp?`${t.readLess} \u2191`:`${t.readMore} \u2193`}</span></div></div>);};

export default function App(){
  const[dark,setDark]=useState(true);const[lang,setLang]=useState("en");const[country,setCountry]=useState("all");const[topic,setTopic]=useState("all");const[query,setQuery]=useState("");const[articles,setArticles]=useState([]);const[loading,setLoading]=useState(true);const[isDemo,setIsDemo]=useState(false);const[lastFetch,setLastFetch]=useState(null);const[showBrief,setShowBrief]=useState(false);const[online,setOnline]=useState(247);const[srcCount,setSrcCount]=useState(0);
  const t=T[lang];const isR=lang==="ar";
  useEffect(()=>{const i=setInterval(()=>setOnline(c=>Math.max(180,Math.min(400,c+Math.floor(Math.random()*11)-5))),4000);return()=>clearInterval(i);},[]);
  const load=useCallback(async()=>{try{const items=await fetchAll();if(items.length>0){setArticles(items);setIsDemo(false);setLastFetch(new Date());setSrcCount(new Set(items.map(i=>i.source)).size);}else{setArticles(DEMO);setIsDemo(true);setLastFetch(new Date());setSrcCount(0);}}catch{setArticles(DEMO);setIsDemo(true);setLastFetch(new Date());setSrcCount(0);}setLoading(false);},[]);
  useEffect(()=>{load();const i=setInterval(load,REFRESH_MS);return()=>clearInterval(i);},[load]);
  const filtered=articles.filter(a=>{if(country!=="all"&&a.country!==country)return false;if(topic!=="all"&&a.topic!==topic)return false;if(query){const q=query.toLowerCase();return a.headline.toLowerCase().includes(q)||a.summary.toLowerCase().includes(q);}return true;});
  const cnt=id=>id==="all"?articles.length:articles.filter(a=>a.country===id).length;
  const iOS={bg:dark?"#000":"#f2f2f7",card:dark?"#1c1c1e":"#fff",hdr:dark?"rgba(0,0,0,0.85)":"rgba(242,242,247,0.85)",sep:dark?"rgba(255,255,255,0.04)":"rgba(0,0,0,0.04)",t1:dark?"#f5f5f7":"#1d1d1f",t2:"#8e8e93",t3:dark?"#48484a":"#aeaeb2",blue:dark?"#0a84ff":"#007aff",pill:dark?"rgba(255,255,255,0.06)":"rgba(0,0,0,0.04)",pb:dark?"rgba(255,255,255,0.08)":"rgba(0,0,0,0.06)"};

  return(<div style={{minHeight:"100vh",background:iOS.bg,color:iOS.t1}}>
    <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800;900&family=Newsreader:opsz,wght@6..72,600;6..72,700&family=Noto+Sans+Arabic:wght@400;500;600;700&display=swap');@keyframes pulse{0%,100%{opacity:1}50%{opacity:.35}}@keyframes fadeSlideIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:translateY(0)}}@keyframes spin{to{transform:rotate(360deg)}}@keyframes fadeIn{from{opacity:0}to{opacity:1}}@keyframes slideUp{from{transform:translateY(100%)}to{transform:translateY(0)}}*{font-family:'DM Sans','Noto Sans Arabic',-apple-system,BlinkMacSystemFont,sans-serif;-webkit-font-smoothing:antialiased;margin:0;box-sizing:border-box}::-webkit-scrollbar{height:0;width:0}input:focus{outline:none}button{font-family:inherit}`}</style>

    <header style={{background:iOS.hdr,backdropFilter:"blur(20px)",WebkitBackdropFilter:"blur(20px)",borderBottom:`0.5px solid ${iOS.sep}`,position:"sticky",top:0,zIndex:50}}>
      <div style={{maxWidth:680,margin:"0 auto",padding:"10px 16px",display:"flex",alignItems:"center",justifyContent:"space-between"}} dir={isR?"rtl":"ltr"}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <Logo dark={dark} size={32}/>
          <div>
            <h1 style={{fontSize:17,fontWeight:800,letterSpacing:"-0.02em",color:iOS.t1,fontFamily:isR?"'Noto Sans Arabic',sans-serif":"'DM Sans',sans-serif",lineHeight:1.1}}>{t.title}</h1>
            <div style={{display:"flex",alignItems:"center",gap:6,marginTop:2}}>
              <div style={{display:"flex",alignItems:"center",gap:3}}><div style={{width:5,height:5,borderRadius:"50%",background:"#30d158",animation:"pulse 2s infinite"}}/><span style={{fontSize:10,fontWeight:700,color:"#30d158"}}>{t.live}</span></div>
              <span style={{fontSize:10,color:iOS.t3}}>·</span>
              <span style={{fontSize:10,color:iOS.t2,fontWeight:500}}>{srcCount>0?`${srcCount} sources`:t.subtitle}</span>
            </div>
          </div>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:6}}>
          <button onClick={()=>setShowBrief(true)} style={{fontSize:11,fontWeight:700,padding:"5px 10px",borderRadius:20,border:"none",cursor:"pointer",background:dark?"rgba(10,132,255,0.15)":"rgba(0,122,255,0.1)",color:iOS.blue,display:"flex",alignItems:"center",gap:4}}>🤖 {t.briefing}</button>
          <button onClick={()=>setLang(lang==="en"?"ar":"en")} style={{fontSize:11,fontWeight:700,padding:"5px 10px",borderRadius:20,border:`1px solid ${iOS.pb}`,background:"transparent",color:iOS.t2,cursor:"pointer"}}>{t.lang}</button>
          <button onClick={()=>setDark(!dark)} style={{width:28,height:28,display:"flex",alignItems:"center",justifyContent:"center",borderRadius:"50%",border:"none",background:iOS.pill,color:iOS.t2,cursor:"pointer",fontSize:13}}>{dark?"☀":"☾"}</button>
        </div>
      </div>
      <div style={{maxWidth:680,margin:"0 auto",padding:"0 16px 10px"}} dir={isR?"rtl":"ltr"}>
        <div style={{position:"relative",marginBottom:8}}>
          <svg style={{position:"absolute",[isR?"right":"left"]:10,top:"50%",transform:"translateY(-50%)",color:iOS.t3}} width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><circle cx="11" cy="11" r="7"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <input value={query} onChange={e=>setQuery(e.target.value)} placeholder={t.search} style={{width:"100%",fontSize:13,padding:"8px 12px",borderRadius:10,paddingLeft:isR?12:32,paddingRight:isR?32:12,textAlign:isR?"right":"left",background:iOS.pill,border:`1px solid ${iOS.pb}`,color:iOS.t1,caretColor:iOS.blue}}/>
        </div>
        <div style={{display:"flex",gap:5,overflowX:"auto",paddingBottom:2}}>
          {COUNTRIES.map(c=><button key={c.id} onClick={()=>setCountry(c.id)} style={{whiteSpace:"nowrap",fontSize:12,padding:"5px 10px",borderRadius:20,cursor:"pointer",flexShrink:0,fontWeight:600,transition:"all 0.15s",background:country===c.id?iOS.blue:iOS.pill,color:country===c.id?"#fff":iOS.t2,border:country===c.id?`1px solid ${iOS.blue}`:`1px solid ${iOS.pb}`}}>{c.flag} {c[lang]}{cnt(c.id)>0&&country!==c.id?<span style={{fontSize:10,opacity:0.6}}> ({cnt(c.id)})</span>:null}</button>)}
        </div>
        <div style={{display:"flex",gap:5,overflowX:"auto",paddingBottom:2,marginTop:6}}>
          {TOPICS.map(tp=><button key={tp.id} onClick={()=>setTopic(tp.id)} style={{whiteSpace:"nowrap",fontSize:12,padding:"5px 10px",borderRadius:20,cursor:"pointer",flexShrink:0,fontWeight:600,transition:"all 0.15s",background:topic===tp.id?"#ff9f0a":iOS.pill,color:topic===tp.id?"#fff":iOS.t2,border:topic===tp.id?"1px solid #ff9f0a":`1px solid ${iOS.pb}`}}>{tp.icon} {tp[lang]}</button>)}
        </div>
      </div>
    </header>

    <div style={{maxWidth:680,margin:"0 auto",padding:"12px 16px 32px"}}>
      {isDemo&&<div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:6,padding:"8px 12px",marginBottom:10,borderRadius:10,background:dark?"rgba(255,159,10,0.1)":"rgba(255,159,10,0.08)",border:"1px solid rgba(255,159,10,0.2)"}}><span style={{fontSize:12}}>📡</span><span style={{fontSize:12,fontWeight:600,color:"#ff9f0a"}}>{t.demo}</span><button onClick={()=>{setLoading(true);load();}} style={{fontSize:11,fontWeight:700,padding:"3px 10px",borderRadius:12,border:"none",cursor:"pointer",background:"rgba(255,159,10,0.2)",color:"#ff9f0a",marginLeft:4}}>{t.retry}</button></div>}
      <div style={{background:iOS.card,borderRadius:14,overflow:"hidden",border:`0.5px solid ${iOS.sep}`}}>
        <div style={{padding:"14px 20px 6px",display:"flex",alignItems:"center",justifyContent:"space-between"}} dir={isR?"rtl":"ltr"}>
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            <span style={{fontSize:14,fontWeight:700,color:iOS.t1}}>{t.allNews}</span>
            {lastFetch&&<span style={{fontSize:10,color:iOS.t3}}>{t.lastUpdated} {lastFetch.toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"})}</span>}
          </div>
          <div style={{display:"flex",alignItems:"center",gap:6}}>
            <span style={{fontSize:11,fontWeight:500,color:iOS.t3,fontVariantNumeric:"tabular-nums"}}>{filtered.length} {t.stories}</span>
            <button onClick={()=>{setLoading(true);load();}} style={{fontSize:10,fontWeight:600,padding:"3px 8px",borderRadius:6,border:"none",cursor:"pointer",background:dark?"rgba(255,255,255,0.06)":"rgba(0,0,0,0.04)",color:iOS.blue}}>↻</button>
          </div>
        </div>
        {loading?<Skel dark={dark}/>:filtered.length===0?<div style={{textAlign:"center",padding:"56px 0"}} dir={isR?"rtl":"ltr"}><p style={{fontSize:28,marginBottom:8}}>🔍</p><p style={{fontSize:14,fontWeight:600,color:iOS.t2}}>{t.noResults}</p><p style={{fontSize:12,marginTop:4,color:iOS.t3}}>{t.noResultsSub}</p></div>:filtered.map((a,i)=><Card key={a.id} a={a} dark={dark} lang={lang} t={t} i={i}/>)}
      </div>
    </div>

    <footer style={{borderTop:`0.5px solid ${iOS.sep}`,padding:"16px 0 28px",textAlign:"center"}}>
      <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:6,marginBottom:4}}><Logo dark={dark} size={16}/><span style={{fontSize:11,fontWeight:600,color:iOS.t3,letterSpacing:"-0.01em"}}>{t.title}</span></div>
      <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:10}}><span style={{fontSize:11,fontWeight:500,color:iOS.t3}}>{t.madeBy}</span><a href="https://x.com/Mjbasrai" target="_blank" rel="noopener noreferrer" style={{display:"inline-flex",alignItems:"center",gap:4,fontSize:11,fontWeight:500,color:iOS.t2,textDecoration:"none"}}><svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>@Mjbasrai</a></div>
      <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:3,marginTop:4}}><div style={{width:5,height:5,borderRadius:"50%",background:iOS.blue,animation:"pulse 3s infinite"}}/><span style={{fontSize:10,color:iOS.t2}}>{online.toLocaleString()} {t.online}</span></div>
      <p style={{fontSize:9,marginTop:6,color:dark?"#2c2c2e":"#d1d1d6"}}>Middle East Monitor © 2026 — v3.0</p>
    </footer>
    {showBrief&&<Brief dark={dark} lang={lang} t={t} countryId={country} articles={articles} onClose={()=>setShowBrief(false)}/>}
    <Analytics />
  </div>);
}
