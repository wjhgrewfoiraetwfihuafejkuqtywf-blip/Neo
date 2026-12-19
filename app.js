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
const safeReadList = key => { try { const value = JSON.parse(localStorage.getItem(key) || "[]"); return Array.isArray(value) ? value : []; } catch (_) { return []; } };
const favorites = new Set(safeReadList("neoFavorites"));
let currentGame = null;
let activeCategory = "All";
const recentGames = safeReadList("neoRecent");
const monoAccent = "#ffffff";
document.documentElement.style.setProperty("--accent", monoAccent);
document.documentElement.style.setProperty("--accent2", monoAccent);
document.documentElement.style.setProperty("--wallpaper", "#000000");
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
function applyTheme(){
  document.documentElement.style.setProperty("--accent", "#ffffff");
  document.documentElement.style.setProperty("--accent2", "#ffffff");
  document.documentElement.style.setProperty("--wallpaper", "#000000");
}
function buildThemes(){ applyTheme(); }
$("#clockLabel").textContent=new Date().toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"}).toUpperCase();
renderGames();buildThemes();


// NEO custom loading screen messages. Saved locally in this browser.
const neoDefaultMessages = ["Booting up the arcade...","Waking up the pixels...","Asking the games to behave...","Loading the good stuff...","Reticulating polygons...","Checking the high-score board..."];
let neoLoadingMessages = (() => { try { const value = JSON.parse(localStorage.getItem("neoLoadingMessages") || "null"); return Array.isArray(value) && value.length ? value : [...neoDefaultMessages]; } catch (_) { return [...neoDefaultMessages]; } })();
const neoLoader = document.getElementById("neoLoader");
if (neoLoader) {
  document.getElementById("loaderMessage").textContent = neoLoadingMessages[Math.floor(Math.random()*neoLoadingMessages.length)] || neoDefaultMessages[0];
  const dismissNeoLoader = () => setTimeout(() => neoLoader.classList.add("finished"), 500);
  if (document.readyState === "complete") dismissNeoLoader();
  else window.addEventListener("load", dismissNeoLoader, { once: true });
  // Safety fallback: never leave the page covered by the loading screen.
  setTimeout(() => neoLoader.classList.add("finished"), 5000);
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
