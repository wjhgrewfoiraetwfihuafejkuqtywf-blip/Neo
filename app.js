const games = [
  {name:"Subway Surfers",category:"Runner",icon:"🚇",url:"https://frogiesarcade.net/cdn/projects/subway-surfers/"},
  {name:"Geometry Dash Lite",category:"Platformer",icon:"🟩",url:"https://frogiesarcade.net/stuff/selfhosted/gdlite/"},
  {name:"BitLife",category:"Simulation",icon:"📱",url:"https://crackstuff.pages.dev/games/bitlife/"},
  {name:"Drive Mad",category:"Racing",icon:"🚙",url:"https://frogiesarcade.net/cdn/projects/drive-mad/"},
  {name:"Ragdoll",category:"Physics",icon:"🤸",url:"https://frogiesarcade.net/stuff/selfhosted/ragdoll/index.html"},
  {name:"Bacon May Die",category:"Action",icon:"🥓",url:"https://frogiesarcade.net/stuff/selfhosted/bacon-may-die"},
  {name:"Clustertruck",category:"Platformer",icon:"🚚",url:"https://frogiesarcade.net/stuff/selfhosted/clustertruck/index.html"}
];

const $ = s => document.querySelector(s);
const favorites = new Set(JSON.parse(localStorage.getItem("neoFavorites") || "[]"));
let currentGame = null;
let activeCategory = "All";
const recentGames = JSON.parse(localStorage.getItem("neoRecent") || "[]");
const themes = ["Default","Halloween","Christmas","New Year's","St. Patrick's Day","Valentine's Day","Easter","Fourth of July","Thanksgiving","Memorial Day","Labor Day","Veterans Day","Earth Day","April Fools'","Summer","Winter"];
const themeColors = {"Default":"#5b9cff","Halloween":"#ff8a3d","Christmas":"#43c98b","New Year's":"#b99aff","St. Patrick's Day":"#48cf83","Valentine's Day":"#ff6d9c","Easter":"#c69bff","Fourth of July":"#6c9fff","Thanksgiving":"#d69a4d","Memorial Day":"#6c9fff","Labor Day":"#e6a65b","Veterans Day":"#8da4b7","Earth Day":"#4acb9b","April Fools'":"#f2c94c","Summer":"#f4b84d","Winter":"#9bd9ff"};
function saveFavorites(){localStorage.setItem("neoFavorites",JSON.stringify([...favorites]));}
const thumbColors = {
  "Idle":["#9b6a35","#422b20"],"Puzzle":["#466d9c","#1c2b48"],"Arcade":["#8a4d9d","#27204b"],
  "Board":["#6b7650","#293b2b"],"Action":["#9c4c4c","#3a2028"],"Trivia":["#397e8b","#1a3547"],
  "Racing":["#a65b36","#40252c"],"Platformer":["#4d8b73","#1c3d3b"],"Runner":["#4c83ad","#1c2c4d"],
  "Physics":["#927b50","#3d3025"],"Sports":["#398b70","#193a37"],"Rhythm":["#8c4e9e","#352044"],
  "Creative":["#527f9d","#26314c"],"Challenge":["#a44c4c","#451e29"]
};
function gameCard(g){
  const saved=favorites.has(g.name), colors=thumbColors[g.category]||["#40516c","#172235"];
  const launchText="Play";
  return `<article class="game-card"><div class="game-thumb" style="--thumb-a:${colors[0]};--thumb-b:${colors[1]}"><span>${g.icon}</span></div><div class="game-info"><h3>${g.name}</h3><p>${g.category}</p></div><button class="star-btn ${saved?"saved":""}" data-fav="${g.name}" title="Favorite">${saved?"★":"☆"}</button><button class="play-btn" ${g.officialUrl?`data-info="${g.name}"`:`data-play="${g.name}"`}>${launchText}</button></article>`;
}
function renderFilters(){
  const categories=["All",...new Set(games.map(g=>g.category))];
  $("#categoryFilters").innerHTML=categories.map(c=>`<button class="filter-chip ${activeCategory===c?"active":""}" data-category="${c}">${c}</button>`).join("");
}
function renderGames(){
  const q=($("#gameSearch")?.value||"").toLowerCase();
  const filtered=games.filter(g=>(activeCategory==="All"||g.category===activeCategory)&&(g.name+" "+g.category).toLowerCase().includes(q));
  $("#gamesGrid").innerHTML=filtered.map(gameCard).join("");
  $("#gameCount").textContent=`${filtered.length} GAMES`;
  $("#featuredGrid").innerHTML=games.slice(0,6).map(gameCard).join("");
  const fav=games.filter(g=>favorites.has(g.name));
  $("#favoritesGrid").innerHTML=fav.map(gameCard).join("");
  $("#favoritesEmpty").classList.toggle("hidden",fav.length>0);
  const recent=recentGames.map(n=>games.find(g=>g.name===n)).filter(Boolean);
  $("#recentGrid").innerHTML=recent.slice(0,6).map(gameCard).join("");
  $("#recentEmpty").classList.toggle("hidden",recent.length>0);
  renderFilters();
}
function showPage(page){document.querySelectorAll(".page").forEach(p=>p.classList.remove("active"));const target=$("#page-"+page);if(target)target.classList.add("active");document.querySelectorAll(".nav-link").forEach(b=>b.classList.toggle("active",b.dataset.page===page));$("#addressText").textContent="neo://"+page;window.scrollTo(0,0);}
function playGame(name){
  const g=games.find(x=>x.name===name);if(!g)return;
  if(g.officialUrl){alert(g.note+"\n\nNEO can link to the official information page, but cannot provide a non-Poki embedded browser copy.");window.open(g.officialUrl,"_blank","noopener");return;}
  currentGame=g;
  const direct=g.url;
  recentGames.splice(recentGames.indexOf(g.name),1);recentGames.unshift(g.name);recentGames.splice(8);
  localStorage.setItem("neoRecent",JSON.stringify(recentGames));
  $("#playingTitle").textContent=g.name;$("#frameNote").textContent=g.local?"This game is included in NEO and runs from its own files.":g.name==="Cookie Clicker"?"Cookie Clicker is loading inside NEO from its official DashNet site. If the game area stays blank, the site or browser may prevent embedding; use Open in new tab.":"If the game does not load here, use “Open in new tab”. Some game hosts block iframe playback. If that happens, the game may show an error or blank area.";$("#gameFrame").src=direct;
  $("#openExternal").onclick=()=>window.open(direct,"_blank","noopener");
  $("#playerFavorite").textContent=favorites.has(g.name)?"★":"☆";
  $("#playerFavorite").classList.toggle("saved",favorites.has(g.name));
  showPage("player");renderGames();
}
function toggleFavorite(name){favorites.has(name)?favorites.delete(name):favorites.add(name);saveFavorites();renderGames();if(currentGame?.name===name){$("#playerFavorite").textContent=favorites.has(name)?"★":"☆";$("#playerFavorite").classList.toggle("saved",favorites.has(name));}}
document.addEventListener("click",e=>{const page=e.target.closest("[data-page]");if(page){e.preventDefault();showPage(page.dataset.page);}const play=e.target.closest("[data-play]");if(play)playGame(play.dataset.play);const info=e.target.closest("[data-info]");if(info)playGame(info.dataset.info);const category=e.target.closest("[data-category]");if(category){activeCategory=category.dataset.category;renderGames();}const fav=e.target.closest("[data-fav]");if(fav)toggleFavorite(fav.dataset.fav);});
$("#gameSearch").addEventListener("input",renderGames);
$("#backToGames").addEventListener("click",()=>showPage("games"));
$("#fullscreenGame").addEventListener("click",async()=>{const frame=$("#gameFrame");try{if(frame.requestFullscreen)await frame.requestFullscreen();else alert("Fullscreen is not supported in this browser.");}catch(e){alert("Fullscreen was blocked by the browser. Try opening the game in a new tab.");}});
$("#playerFavorite").addEventListener("click",()=>currentGame&&toggleFavorite(currentGame.name));
$("#loadSoundcloud").addEventListener("click",()=>{const raw=$("#soundcloudUrl").value.trim();if(!/^https?:\/\/(www\.)?soundcloud\.com\//i.test(raw)){alert("Paste a valid SoundCloud track or playlist URL.");return;}const src="https://w.soundcloud.com/player/?url="+encodeURIComponent(raw)+"&color=%235b9cff&auto_play=false&hide_related=false&show_comments=true&show_user=true&show_reposts=false&visual=true";$("#soundcloudPlayer").innerHTML=`<iframe title="SoundCloud player" scrolling="no" allow="autoplay" src="${src}"></iframe>`;});
function holidayTheme(){const d=new Date(),m=d.getMonth()+1,day=d.getDate();if(m===10&&day>=15)return"Halloween";if(m===12)return"Christmas";if(m===1&&day<=2)return"New Year's";if(m===3&&day>=10&&day<=18)return"St. Patrick's Day";if(m===2&&day>=10&&day<=15)return"Valentine's Day";if(m===7&&day<=5)return"Fourth of July";if(m===11&&day>=20&&day<=30)return"Thanksgiving";if(m===4&&day>=18&&day<=24)return"Earth Day";if(m>=6&&m<=8)return"Summer";if(m===12||m<=2)return"Winter";return"Default";}
function applyTheme(name){
  const accents=themeColors[name]||themeColors.Default;
  document.documentElement.style.setProperty("--accent",accents);
  document.documentElement.style.setProperty("--accent2",accents);
  const wallpapers={
    "Default":"radial-gradient(ellipse at 65% -20%,#17243a 0,transparent 48%)",
    "Halloween":"radial-gradient(ellipse at 80% 0%,#49230f 0,transparent 48%),radial-gradient(ellipse at 10% 90%,#25133d 0,transparent 42%)",
    "Christmas":"radial-gradient(ellipse at 75% -10%,#123d32 0,transparent 48%),radial-gradient(ellipse at 5% 90%,#3b1720 0,transparent 40%)",
    "New Year's":"radial-gradient(ellipse at 80% 0%,#35215e 0,transparent 48%),radial-gradient(ellipse at 0% 90%,#182e4a 0,transparent 45%)",
    "St. Patrick's Day":"radial-gradient(ellipse at 75% 0%,#164a2c 0,transparent 48%)",
    "Valentine's Day":"radial-gradient(ellipse at 75% 0%,#4b1c38 0,transparent 48%)",
    "Easter":"radial-gradient(ellipse at 75% 0%,#3e2857 0,transparent 48%)",
    "Fourth of July":"radial-gradient(ellipse at 75% 0%,#1d315b 0,transparent 48%),radial-gradient(ellipse at 0% 100%,#4b1c29 0,transparent 45%)",
    "Thanksgiving":"radial-gradient(ellipse at 75% 0%,#503017 0,transparent 48%)",
    "Memorial Day":"radial-gradient(ellipse at 75% 0%,#1d315b 0,transparent 48%)",
    "Labor Day":"radial-gradient(ellipse at 75% 0%,#4b2b18 0,transparent 48%)",
    "Veterans Day":"radial-gradient(ellipse at 75% 0%,#263c48 0,transparent 48%)",
    "Earth Day":"radial-gradient(ellipse at 75% 0%,#16463d 0,transparent 48%)",
    "April Fools'":"radial-gradient(ellipse at 75% 0%,#4c3d18 0,transparent 48%)",
    "Summer":"radial-gradient(ellipse at 75% 0%,#514018 0,transparent 48%)",
    "Winter":"radial-gradient(ellipse at 75% 0%,#1d3c58 0,transparent 48%)"
  };
  document.documentElement.style.setProperty("--wallpaper",wallpapers[name]||wallpapers.Default);
  localStorage.setItem("neoTheme",name);document.querySelectorAll(".theme-choice").forEach(b=>b.classList.toggle("active",b.dataset.theme===name));}
function buildThemes(){const saved=localStorage.getItem("neoTheme")||"Default";$("#themeList").innerHTML=themes.map(t=>`<button class="theme-choice ${t===saved?"active":""}" data-theme="${t}">${t}</button>`).join("");$("#autoTheme").checked=localStorage.getItem("neoAutoTheme")!=="false";applyTheme($("#autoTheme").checked?holidayTheme():saved);}
$("#themeButton").addEventListener("click",()=>$("#themeModal").classList.remove("hidden"));
$("#closeTheme").addEventListener("click",()=>$("#themeModal").classList.add("hidden"));
$("#themeModal").addEventListener("click",e=>{if(e.target.id==="themeModal")$("#themeModal").classList.add("hidden");});
$("#themeList").addEventListener("click",e=>{const b=e.target.closest("[data-theme]");if(!b)return;$("#autoTheme").checked=false;localStorage.setItem("neoAutoTheme","false");applyTheme(b.dataset.theme);});
$("#autoTheme").addEventListener("change",()=>{localStorage.setItem("neoAutoTheme",String($("#autoTheme").checked));applyTheme($("#autoTheme").checked?holidayTheme():(localStorage.getItem("neoTheme")||"Default"));});
$("#clockLabel").textContent=new Date().toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"}).toUpperCase();
renderGames();buildThemes();


// NEO custom loading screen messages. Saved locally in this browser.
const neoDefaultMessages = ["Booting up the arcade...","Waking up the pixels...","Asking the games to behave...","Loading the good stuff...","Reticulating polygons...","Checking the high-score board..."];
let neoLoadingMessages = JSON.parse(localStorage.getItem("neoLoadingMessages") || "null") || [...neoDefaultMessages];
const neoLoader = document.getElementById("neoLoader");
if (neoLoader) {
  document.getElementById("loaderMessage").textContent = neoLoadingMessages[Math.floor(Math.random()*neoLoadingMessages.length)] || neoDefaultMessages[0];
  window.addEventListener("load",()=>setTimeout(()=>neoLoader.classList.add("finished"),850));
}
function renderNeoLoadingMessages(){
  const list=document.getElementById("customMessageList"); if(!list)return; list.innerHTML="";
  neoLoadingMessages.forEach((message,index)=>{
    const row=document.createElement("div"), label=document.createElement("span"), remove=document.createElement("button");
    label.textContent=message; remove.textContent="Remove"; remove.type="button";
    remove.addEventListener("click",()=>{neoLoadingMessages.splice(index,1);saveNeoLoadingMessages();});
    row.append(label,remove);list.append(row);
  });
}
function saveNeoLoadingMessages(){localStorage.setItem("neoLoadingMessages",JSON.stringify(neoLoadingMessages));renderNeoLoadingMessages();}
const addNeoMessage=document.getElementById("addLoadingMessage");
if(addNeoMessage){addNeoMessage.addEventListener("click",()=>{const input=document.getElementById("loadingMessageInput"),value=input.value.trim();if(!value)return;neoLoadingMessages.push(value);input.value="";saveNeoLoadingMessages();});}
const neoMessageInput=document.getElementById("loadingMessageInput");
if(neoMessageInput)neoMessageInput.addEventListener("keydown",e=>{if(e.key==="Enter")addNeoMessage.click();});
renderNeoLoadingMessages();

// EmulatorJS integration for the NEO Emulation page. Game files are read locally in the browser.
(()=>{
  const systemSelect=document.getElementById("emulatorSystem");
  const gameInput=document.getElementById("emulatorGameFile");
  const biosInput=document.getElementById("emulatorBiosFile");
  const launchButton=document.getElementById("launchEmulator");
  const status=document.getElementById("emulatorStatus");
  const fileName=document.getElementById("emulatorFileName");
  const stage=document.getElementById("neoEmulator");
  if(!systemSelect||!gameInput||!launchButton||!stage)return;

  gameInput.addEventListener("change",()=>{
    fileName.textContent=gameInput.files&&gameInput.files[0]?gameInput.files[0].name:"No game file selected";
  });

  launchButton.addEventListener("click",()=>{
    const gameFile=gameInput.files&&gameInput.files[0];
    const core=systemSelect.value;
    if(!gameFile){status.textContent="Choose a game file first.";return;}
    if(core==="ppsspp"&&(!window.crossOriginIsolated||typeof SharedArrayBuffer==="undefined")){
      status.textContent="PSP needs cross-origin isolation (SharedArrayBuffer), which this NEO site has not enabled. Other systems can still run.";
      return;
    }
    status.textContent="Starting EmulatorJS… The first load may take a little while.";
    launchButton.disabled=true;
    launchButton.textContent="Loading…";
    stage.innerHTML='<div id="game" style="width:100%;min-height:420px"></div>';

    // Remove a previous loader script before starting another session.
    document.querySelectorAll('script[data-neo-emulator="true"]').forEach(script=>script.remove());
    ["EJS_player","EJS_gameName","EJS_gameUrl","EJS_core","EJS_pathtodata","EJS_startOnLoaded","EJS_biosUrl","EJS_threads","EJS_onGameStart"].forEach(key=>{try{delete window[key];}catch(_){window[key]=undefined;}});

    window.EJS_player="#game";
    window.EJS_gameName=gameFile.name.replace(/\.[^.]+$/,"");
    window.EJS_gameUrl=gameFile;
    window.EJS_core=core;
    window.EJS_pathtodata="https://cdn.emulatorjs.org/stable/data/";
    window.EJS_startOnLoaded=true;
    window.EJS_biosUrl=biosInput.files&&biosInput.files[0]?biosInput.files[0]:"";
    window.EJS_threads=core==="ppsspp";
    window.EJS_onGameStart=()=>{status.textContent="Game started. Use the emulator controls to play.";launchButton.disabled=false;launchButton.innerHTML='Load Game <span>→</span>';};

    const loader=document.createElement("script");
    loader.src="https://cdn.emulatorjs.org/stable/data/loader.js";
    loader.async=true;
    loader.dataset.neoEmulator="true";
    loader.onload=()=>{status.textContent="EmulatorJS engine loaded. The game core is starting…";launchButton.disabled=false;launchButton.innerHTML='Load Game <span>→</span>';};
    loader.onerror=()=>{status.textContent="EmulatorJS could not load. Check your internet connection or try again later.";launchButton.disabled=false;launchButton.innerHTML='Load Game <span>→</span>';};
    document.body.appendChild(loader);
  });
})();


// Lightweight NEO floating-particle background.
(()=>{
  const canvas=document.getElementById("neoParticles");
  if(!canvas||window.matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  const ctx=canvas.getContext("2d");
  if(!ctx)return;
  let width=0,height=0,particles=[];
  const count=()=>Math.min(48,Math.max(22,Math.round(width/32)));
  function resize(){
    const dpr=Math.min(window.devicePixelRatio||1,1.5);
    width=window.innerWidth;height=window.innerHeight;
    canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);
    ctx.setTransform(dpr,0,0,dpr,0,0);
    particles=Array.from({length:count()},()=>({
      x:Math.random()*width,y:Math.random()*height,
      r:1+Math.random()*1.8,
      vx:(Math.random()-.5)*.22,
      vy:-.12-Math.random()*.24,
      alpha:.18+Math.random()*.38
    }));
  }
  function draw(){
    ctx.clearRect(0,0,width,height);
    for(const p of particles){
      p.x+=p.vx;p.y+=p.vy;
      if(p.y<-8){p.y=height+8;p.x=Math.random()*width;}
      if(p.x<-8)p.x=width+8;
      if(p.x>width+8)p.x=-8;
      ctx.beginPath();
      ctx.arc(p.x,p.y,p.r,0,Math.PI*2);
      ctx.fillStyle=`rgba(116,145,255,${p.alpha})`;
      ctx.fill();
    }
    requestAnimationFrame(draw);
  }
  resize();
  window.addEventListener("resize",resize,{passive:true});
  document.addEventListener("visibilitychange",()=>{if(!document.hidden)resize();});
  draw();
})();
