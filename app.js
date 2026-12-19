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
const monoAccent = "#ffffff";
document.documentElement.style.setProperty("--accent", monoAccent);
document.documentElement.style.setProperty("--accent2", monoAccent);
document.documentElement.style.setProperty("--wallpaper", "#000000");
$("#themeButton").addEventListener("click",()=>$("#themeModal").classList.remove("hidden"));
$("#closeTheme").addEventListener("click",()=>$("#themeModal").classList.add("hidden"));
$("#themeModal").addEventListener("click",e=>{if(e.target.id==="themeModal")$("#themeModal").classList.add("hidden");});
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
