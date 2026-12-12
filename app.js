const defaultMessages = ["Warming up the arcade...", "Loading a fresh batch of pixels...", "Asking the high scores for advice...", "Polishing the leaderboard...", "Finding the good buttons..."];
const savedMessages = JSON.parse(localStorage.getItem("neoMessages") || "null");
let messages = savedMessages || [...defaultMessages];
const loader = document.getElementById("loader");
document.getElementById("loadingMessage").textContent = messages[Math.floor(Math.random()*messages.length)];
setTimeout(()=>loader.classList.add("done"), 1550);

const savedTheme = localStorage.getItem("neoTheme") || "violet";
setTheme(savedTheme);
function setTheme(theme){
  document.body.dataset.theme = theme;
  localStorage.setItem("neoTheme",theme);
  document.querySelectorAll(".theme-choice").forEach(b=>b.classList.toggle("active",b.dataset.theme===theme));
}
document.querySelectorAll(".theme-choice").forEach(b=>b.addEventListener("click",()=>setTheme(b.dataset.theme)));
document.getElementById("quickTheme").addEventListener("click",()=>{
  const themes=["violet","ocean","ember","mint"];
  setTheme(themes[(themes.indexOf(document.body.dataset.theme)+1)%themes.length]);
});
const input=document.getElementById("messageInput"), list=document.getElementById("messageList");
function renderMessages(){
  list.innerHTML="";
  messages.forEach((msg,i)=>{
    const li=document.createElement("li"), span=document.createElement("span"), del=document.createElement("button");
    span.textContent=msg; del.textContent="Remove"; del.addEventListener("click",()=>{messages.splice(i,1);saveMessages();});
    li.append(span,del);list.append(li);
  });
}
function saveMessages(){localStorage.setItem("neoMessages",JSON.stringify(messages));renderMessages();}
document.getElementById("addMessage").addEventListener("click",()=>{
  const value=input.value.trim();if(!value)return;
  messages.push(value);input.value="";saveMessages();
});
input.addEventListener("keydown",e=>{if(e.key==="Enter")document.getElementById("addMessage").click();});
renderMessages();

const modal=document.getElementById("gameModal"), content=document.getElementById("gameContent");
document.querySelectorAll("[data-game]").forEach(btn=>btn.addEventListener("click",()=>{
  modal.classList.remove("hidden");content.innerHTML="";
  const name=btn.dataset.game;
  document.getElementById("gameTitle").textContent=({snake:"Neon Snake","2048":"2048",memory:"Memory Match",clicker:"Star Clicker"})[name];
  NeoGames[name](content);
}));
function closeGame(){modal.classList.add("hidden");content.innerHTML="";}
document.getElementById("closeGame").addEventListener("click",closeGame);
modal.addEventListener("click",e=>{if(e.target===modal)closeGame();});
document.addEventListener("keydown",e=>{if(e.key==="Escape")closeGame();});
