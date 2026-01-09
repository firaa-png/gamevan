// Word Search game — clean, single file
const GRID_ROWS = 10;
const GRID_COLS = 10;
const WORDS = ["SARIAYU", "PURBASARI", "WARDAH", "EMINA"];
const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";

const gridEl = document.getElementById('grid');
const wordsEl = document.getElementById('words');
const overlay = document.getElementById('overlay');

let grid = [];
let placements = [];
let selecting = null;
let activePointerId = null;

function createEmptyGrid(){
  return Array.from({length: GRID_ROWS}, () => Array.from({length: GRID_COLS}, () => ' '));
}

function placeWords(){
  grid = createEmptyGrid();
  placements = [];
  const dirs = [[0,1],[1,0],[0,-1],[-1,0],[1,1],[-1,1],[1,-1],[-1,-1]];
  for(const word of WORDS){
    const w = word.toUpperCase();
    let placed = false, attempts = 0;
    while(!placed && attempts++ < 2000){
      const dir = dirs[Math.floor(Math.random()*dirs.length)];
      const len = w.length;
      const r0 = Math.floor(Math.random()*GRID_ROWS);
      const c0 = Math.floor(Math.random()*GRID_COLS);
      const rEnd = r0 + dir[0]*(len-1);
      const cEnd = c0 + dir[1]*(len-1);
      if(rEnd < 0 || rEnd >= GRID_ROWS || cEnd < 0 || cEnd >= GRID_COLS) continue;
      let ok = true; const coords = [];
      for(let i=0;i<len;i++){
        const r = r0 + dir[0]*i, c = c0 + dir[1]*i;
        const ch = grid[r][c];
        if(ch !== ' ' && ch !== w[i]){ ok = false; break; }
        coords.push({r,c});
      }
      if(!ok) continue;
      for(let i=0;i<len;i++){ const r = r0 + dir[0]*i, c = c0 + dir[1]*i; grid[r][c] = w[i]; }
      placements.push({word:w, coords, found:false}); placed = true;
    }
    if(!placed) console.warn('Could not place', word);
  }
  // fill rest
  for(let r=0;r<GRID_ROWS;r++) for(let c=0;c<GRID_COLS;c++) if(grid[r][c] === ' ') grid[r][c] = ALPHABET[Math.floor(Math.random()*ALPHABET.length)];
}

function renderGrid(){
  gridEl.innerHTML = '';
  gridEl.style.gridTemplateColumns = `repeat(${GRID_COLS}, 1fr)`;
  for(let r=0;r<GRID_ROWS;r++){
    for(let c=0;c<GRID_COLS;c++){
      const cell = document.createElement('div');
      cell.className = 'cell';
      cell.dataset.r = r; cell.dataset.c = c;
      cell.textContent = grid[r][c];
      gridEl.appendChild(cell);
    }
  }
  renderWordList();
}

function renderWordList(){
  wordsEl.innerHTML = '';
  for(const p of placements){
    const li = document.createElement('li');
    li.textContent = p.word;
    if(p.found) li.className = 'found';
    wordsEl.appendChild(li);
  }
}

function pointerDown(e){
  // only primary pointer
  if(e.button && e.button !== 0) return;
  activePointerId = e.pointerId;
  const el = e.target.closest('.cell'); if(!el) return;
  const r = +el.dataset.r, c = +el.dataset.c;
  selecting = {start:{r,c}, last:{r,c}, coords:[`${r},${c}`]};
  updateSelection();
  document.addEventListener('pointermove', pointerMove);
  document.addEventListener('pointerup', pointerUp);
}

function pointerMove(e){
  if(e.pointerId !== activePointerId) return;
  const under = document.elementFromPoint(e.clientX, e.clientY);
  if(!under) return;
  const cell = under.closest('.cell'); if(!cell) return;
  const r = +cell.dataset.r, c = +cell.dataset.c;
  const step = getStep(r - selecting.start.r, c - selecting.start.c);
  if(!step) return;
  const coords = [];
  let rr = selecting.start.r, cc = selecting.start.c;
  while(true){ coords.push(`${rr},${cc}`); if(rr===r && cc===c) break; rr+=step[0]; cc+=step[1]; if(rr<0||rr>=GRID_ROWS||cc<0||cc>=GRID_COLS) break; }
  selecting.coords = coords; selecting.last = {r,c}; updateSelection();
}

function pointerUp(e){
  if(e.pointerId !== activePointerId) return;
  document.removeEventListener('pointermove', pointerMove);
  document.removeEventListener('pointerup', pointerUp);
  finalizeSelection(); activePointerId = null;
}

function getStep(dr,dc){
  if(dr===0 && dc===0) return null;
  if(dr===0) return [0, dc>0?1:-1];
  if(dc===0) return [dr>0?1:-1, 0];
  if(Math.abs(dr)===Math.abs(dc)) return [dr/Math.abs(dr), dc/Math.abs(dc)];
  return null;
}

function updateSelection(){
  document.querySelectorAll('.cell').forEach(el=>el.classList.remove('selected'));
  if(!selecting) return;
  for(const s of selecting.coords){ const [r,c] = s.split(',').map(Number); const el = document.querySelector(`.cell[data-r=\"${r}\"][data-c=\"${c}\"]`); if(el) el.classList.add('selected'); }
}

function finalizeSelection(){
  if(!selecting) return;
  const word = selecting.coords.map(s=>{ const [r,c] = s.split(',').map(Number); return grid[r][c]; }).join('');
  const rev = word.split('').reverse().join('');
  for(const p of placements){
    if(!p.found && (p.word===word || p.word===rev) && p.coords.length===selecting.coords.length){
      p.found = true;
      for(const pos of p.coords){ const el = document.querySelector(`.cell[data-r=\"${pos.r}\"][data-c=\"${pos.c}\"]`); if(el) el.classList.add('found'); }
    }
  }
  selecting = null; updateSelection(); renderWordList(); if(placements.every(p=>p.found)) overlay.classList.remove('hidden');
}

function startGame(){ placeWords(); renderGrid(); overlay.classList.add('hidden'); }

gridEl.addEventListener('pointerdown', pointerDown);
document.getElementById('restart').addEventListener('click', startGame);
document.getElementById('overlay-restart').addEventListener('click', startGame);

startGame();
