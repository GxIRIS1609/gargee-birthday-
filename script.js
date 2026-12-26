// ===== EDIT HERE =====
const PHOTOS = ["poto/poto1.jpg","poto/poto2.jpg","poto/poto3.jpg","poto/poto4.jpg","poto/poto5.jpg"];
const SONGS = ["music/song1.mp3","music/song2.mp3","music/song3.mp3"];
const START  = "2025-05-28";   // date the counter starts from
const WORD   = "Gargee";       // letters used to draw the tulips
// =====================
const $ = id => document.getElementById(id);
const rnd = (a,b) => a + Math.random()*(b-a);

// Photo booth: a photo that is missing is simply skipped
const spots = [[3,8,-9],[78,12,8],[5,58,6],[76,62,-7],[42,36,3]];
PHOTOS.forEach((src,i) => {
  const [x,y,r] = spots[i % spots.length], d = document.createElement('div');
  d.className = 'photo';
  d.style.cssText = `left:${x}%;top:${y}%;rotate:${r}deg;animation-delay:${i*3}s`;
  const img = new Image(); img.alt = ''; img.onerror = () => d.remove(); img.src = src;
  d.append(img); $('booth').append(d);
});

// Music playlist
const player = $('player');
let current = 0;
function play(i){
  current = i; player.src = SONGS[i]; player.play().catch(()=>{});
  document.querySelectorAll('#songs button').forEach((b,n)=>b.classList.toggle('on',n===i));
}
SONGS.forEach((s,i) => {
  const li = document.createElement('li'), b = document.createElement('button');
  b.textContent = 'Play song ' + (i+1); b.onclick = () => play(i);
  li.append(b); $('songs').append(li);
});
player.src = SONGS[0];
player.onended = () => play((current+1) % SONGS.length);

// Birthday note
$('noteBtn').onclick = () => {
  $('note').hidden = !$('note').hidden;
  $('noteBtn').textContent = $('note').hidden ? 'Open your birthday note' : 'Close your birthday note';
};

// Counter
setInterval(() => {
  const s = Math.max(0, Math.floor((Date.now() - new Date(START+'T00:00'))/1000));
  $('clock').textContent = `${s/86400|0} days ${s/3600%24|0} hours ${s/60%60|0} minutes ${s%60} seconds`;
}, 1000);

function setup(c){
  const d = devicePixelRatio || 1, W = c.clientWidth, H = c.clientHeight, g = c.getContext('2d');
  c.width = W*d; c.height = H*d; g.setTransform(d,0,0,d,0,0);
  return {g,W,H};
}

// Heart tree
const wishes = ["Hey you 💞","Happy Birthday 🎈","May God bless you 🍀","And give you lots of happiness 💕",
  "Just saying... you're pretty awesome ❤️","Sending good vibes and maybe a wink 😏","Hope you have a great day today ❤️😘"];
let T = setup($('tree')), grown = 0;
function heart(x,y,s,col){
  const g = T.g; g.fillStyle = col; g.beginPath(); g.moveTo(x,y+s);
  g.bezierCurveTo(x-s*1.8,y-s*.2,x-s*.7,y-s*1.5,x,y-s*.4);
  g.bezierCurveTo(x+s*.7,y-s*1.5,x+s*1.8,y-s*.2,x,y+s); g.fill();
}
heart(T.W/2, T.H/2, 34, '#d9466f');
function branch(x,y,a,len,w){
  const g = T.g, x2 = x+Math.cos(a)*len, y2 = y+Math.sin(a)*len;
  g.strokeStyle = '#b98c79'; g.lineWidth = w; g.lineCap = 'round';
  g.beginPath(); g.moveTo(x,y); g.lineTo(x2,y2); g.stroke();
  if (w > 2){ branch(x2,y2,a-rnd(.3,.6),len*.75,w*.65); branch(x2,y2,a+rnd(.3,.6),len*.75,w*.65); }
}
function bloom(){
  // random point inside a heart-shaped crown
  const t = rnd(0,6.283), k = Math.sqrt(Math.random()), s = Math.min(T.W/38, 10);
  const x = T.W/2 + 16*Math.sin(t)**3*s*k;
  const y = 165 - (13*Math.cos(t)-5*Math.cos(2*t)-2*Math.cos(3*t)-Math.cos(4*t))*s*k*.95;
  heart(x, y, rnd(4,9), `hsl(${rnd(330,365)} 80% ${rnd(55,78)}%)`);
  if (++grown < 600) requestAnimationFrame(() => { bloom(); });
}
$('tree').addEventListener('click', () => {
  T.g.clearRect(0,0,T.W,T.H);
  branch(T.W/2, T.H-5, -Math.PI/2, 110, 16);
  for (let i=0;i<3;i++) bloom();
  wishes.forEach((w,i) => setTimeout(() => {
    const d = document.createElement('div'); d.textContent = w; $('lines').append(d);
  }, 1500 + i*1100));
  play(0);
}, {once:true});

// Tulip field
let F, tulips, t0;
function reset(){
  F = setup($('field'));
  const n = Math.floor(F.W/24);
  tulips = Array.from({length:n},(_,i)=>({x:(i+rnd(.2,.8))*F.W/n, h:rnd(.2,.55)*F.H,
    s:rnd(.7,1.3), delay:rnd(0,3), hue:[342,30,285,330][i%4]}));
  t0 = performance.now();
}
function ch(i,x,y,col){ F.g.fillStyle = col; F.g.fillText(WORD[Math.abs(i)%WORD.length],x,y); }
function draw(now){
  const {g,W,H} = F, t = (now-t0)/1000, R = 42, mx = W*.72, my = 90;
  g.clearRect(0,0,W,H); g.textAlign = 'center'; g.font = 'bold 9px monospace';
  for(let y=-R,i=0;y<=R;y+=8) for(let x=-R;x<=R;x+=7,i++)
    if(x*x+y*y<R*R && (x-R*.45)**2+(y+R*.2)**2>R*R*.7) ch(i,mx+x,my+y,'#f6efc9');
  for(const f of tulips){
    const k = Math.min(1,Math.max(0,(t-f.delay)/4)); if(!k) continue;
    const top = H-f.h*k, sway = Math.sin(t*1.2+f.x*.03)*7*k;
    g.font = `bold ${9*f.s}px monospace`;
    for(let y=H,i=0;y>top;y-=8*f.s,i++){ const u=(H-y)/f.h; ch(i,f.x+sway*u*u,y,'#5fbf97'); }
    const w = (5+9*k)*f.s, h = 26*f.s*k;
    for(let r=0;r<h;r+=6*f.s){
      const v = r/h, half = w*Math.sin(Math.PI*(.2+.55*v));
      for(let x=-half,i=0;x<=half;x+=5*f.s,i++){
        if(v>.7 && Math.abs(Math.abs(x)-half*.5)<3*f.s) continue;
        ch(i+(r|0), f.x+sway+x, top-r, `hsl(${f.hue} 85% ${60+v*20}%)`);
      }
    }
  }
  requestAnimationFrame(draw);
}
$('field').onclick = reset;
addEventListener('resize', reset);
reset(); requestAnimationFrame(draw);
