window.NeoGames = {
  snake(root){
    root.innerHTML='<p class="score" id="snakeScore">SCORE: 0</p><canvas width="400" height="400" id="snakeCanvas"></canvas><p class="hint">Use the arrow keys or WASD. Press Space to restart after a crash.</p>';
    const canvas=root.querySelector("canvas"),ctx=canvas.getContext("2d"),scoreEl=root.querySelector("#snakeScore");
    const size=20, cells=20;let snake,dir,food,score,timer,dead;
    function reset(){snake=[{x:9,y:10},{x:8,y:10},{x:7,y:10}];dir={x:1,y:0};food={x:14,y:10};score=0;dead=false;scoreEl.textContent="SCORE: 0";clearInterval(timer);draw();timer=setInterval(tick,115);}
    function draw(){ctx.fillStyle="#090d12";ctx.fillRect(0,0,400,400);ctx.fillStyle="#9b7bff";snake.forEach(p=>ctx.fillRect(p.x*size+2,p.y*size+2,16,16));ctx.fillStyle="#ffca65";ctx.beginPath();ctx.arc(food.x*size+10,food.y*size+10,7,0,Math.PI*2);ctx.fill();}
    function tick(){const h={x:snake[0].x+dir.x,y:snake[0].y+dir.y};if(h.x<0||h.y<0||h.x>=cells||h.y>=cells||snake.some(p=>p.x===h.x&&p.y===h.y)){dead=true;clearInterval(timer);scoreEl.textContent="GAME OVER — SCORE: "+score+" (Space to restart)";return;}snake.unshift(h);if(h.x===food.x&&h.y===food.y){score++;scoreEl.textContent="SCORE: "+score;food={x:Math.floor(Math.random()*cells),y:Math.floor(Math.random()*cells)};}else snake.pop();draw();}
    document.onkeydown=e=>{const map={ArrowUp:[0,-1],w:[0,-1],ArrowDown:[0,1],s:[0,1],ArrowLeft:[-1,0],a:[-1,0],ArrowRight:[1,0],d:[1,0]};if(e.code==="Space"&&dead){reset();return;}const v=map[e.key];if(v&&!(v[0]===-dir.x&&v[1]===-dir.y)){dir={x:v[0],y:v[1]};e.preventDefault();}};
    reset();
  },
  "2048"(root){
    root.innerHTML='<p class="score">Use arrow keys or WASD to move tiles.</p><div class="tile-board" id="board"></div><p class="score" id="tileScore">SCORE: 0</p><button id="new2048">New game</button>';
    const board=root.querySelector("#board"),scoreEl=root.querySelector("#tileScore");let cells,score;
    function add(){let empty=cells.map((v,i)=>v?null:i).filter(v=>v!==null);if(empty.length)cells[empty[Math.floor(Math.random()*empty.length)]]=Math.random()<.9?2:4;}
    function draw(){board.innerHTML="";cells.forEach(v=>{const d=document.createElement("div");d.className="tile"+(v?" filled":"");d.textContent=v||"";if(v>=8)d.style.filter="brightness("+(1+Math.min(v/128,.5))+")";board.append(d);});scoreEl.textContent="SCORE: "+score;}
    function reset(){cells=Array(16).fill(0);score=0;add();add();draw();}
    function move(key){let changed=false;for(let line=0;line<4;line++){let ids=[];for(let j=0;j<4;j++){let r,c;if(key==="ArrowLeft"||key==="a"){r=line;c=j;}else if(key==="ArrowRight"||key==="d"){r=line;c=3-j;}else if(key==="ArrowUp"||key==="w"){r=j;c=line;}else{r=3-j;c=line;}ids.push(r*4+c);}let vals=ids.map(i=>cells[i]).filter(Boolean),out=[];for(let j=0;j<vals.length;j++){if(vals[j]===vals[j+1]){out.push(vals[j]*2);score+=vals[j]*2;j++;}else out.push(vals[j]);}while(out.length<4)out.push(0);ids.forEach((id,j)=>{if(cells[id]!==out[j])changed=true;cells[id]=out[j];});}if(changed){add();draw();}}
    document.onkeydown=e=>{if(["ArrowLeft","ArrowRight","ArrowUp","ArrowDown","a","d","w","s"].includes(e.key)){e.preventDefault();move(e.key);}};
    root.querySelector("#new2048").onclick=reset;reset();
  },
  memory(root){
    root.innerHTML='<p class="score" id="memoryScore">Find all 8 pairs.</p><div class="memory-board" id="memoryBoard"></div><button id="memoryAgain">Shuffle cards</button>';
    const symbols=["✦","☾","♢","♡","☀","♧","⚡","★"];const board=root.querySelector("#memoryBoard");let first=null,lock=false,matches=0,turns=0;
    function start(){board.innerHTML="";first=null;lock=false;matches=0;turns=0;root.querySelector("#memoryScore").textContent="Find all 8 pairs.";let deck=[...symbols,...symbols].sort(()=>Math.random()-.5);deck.forEach((s,i)=>{const b=document.createElement("button");b.className="memory-card";b.textContent="?";b.dataset.symbol=s;b.onclick=()=>{if(lock||b.classList.contains("revealed"))return;b.textContent=s;b.classList.add("revealed");if(!first){first=b;return;}turns++;if(first.dataset.symbol===s){matches++;first=null;root.querySelector("#memoryScore").textContent=matches===8?`You matched every pair in ${turns} turns!`:`Pairs: ${matches}/8 · Turns: ${turns}`;}else{lock=true;const prev=first;first=null;setTimeout(()=>{b.textContent="?";prev.textContent="?";b.classList.remove("revealed");prev.classList.remove("revealed");lock=false;root.querySelector("#memoryScore").textContent=`Pairs: ${matches}/8 · Turns: ${turns}`;},700);}};board.append(b);});}
    root.querySelector("#memoryAgain").onclick=start;start();
  },
  clicker(root){
    root.innerHTML='<p class="score">Click the star to collect points.</p><div class="big-score" id="starScore">0</div><button class="click-target" id="starButton">✦</button><p class="hint">Every click adds one star. How high can you get?</p><button id="starReset">Reset score</button>';
    let score=0;const scoreEl=root.querySelector("#starScore");root.querySelector("#starButton").onclick=()=>{score++;scoreEl.textContent=score;};root.querySelector("#starReset").onclick=()=>{score=0;scoreEl.textContent=0;};
  }
};
