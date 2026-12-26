// ===== EDIT HERE =====
const PHOTOS = [1,2,3,4,5].map(n => `poto/poto${n}.jpg`);
const SONGS = [   // change each title and cover picture as you like
  {title:"Gulnava",   file:"music/song1.mp3", cover:"poto/1.jpg"},
  {title:"Mai Dur Hu Toh Kya Hua?",   file:"music/song2.mp3", cover:"poto/2.jpg"},
  {title:"Irrady", file:"music/song3.mp3", cover:"poto/3.jpg"}
];
const START = "2005-09-16";
// =====================
const $ = id => document.getElementById(id);
const rnd = (a,b) => a + Math.random()*(b-a);
const add = (parent, tag, cls) => { const e = document.createElement(tag); if (cls) e.className = cls; parent.append(e); return e; };

// Photo booth
const spots = [[3,8,-9],[72,12,8],[5,58,6],[70,62,-7],[38,36,3]];
PHOTOS.forEach((src,i) => {
  const [x,y,r] = spots[i], d = add($('booth'),'div','photo');
  d.style.cssText = `left:${x}%;top:${y}%;rotate:${r}deg;animation-delay:${i*3}s`;
  const img = add(d,'img'); img.alt = ''; img.onerror = () => d.remove(); img.src = src;
});

// Heart tree
const c = $('tree'), g = c.getContext('2d'), dpr = devicePixelRatio || 1;
const W = c.clientWidth, H = c.clientHeight;
c.width = W*dpr; c.height = H*dpr; g.scale(dpr,dpr);
const cx = W/2, cy = 160, R = Math.min(W*.37, 115);
function heart(x,y,s,col){
  g.fillStyle = col; g.beginPath(); g.moveTo(x,y+s);
  g.bezierCurveTo(x-s*1.8,y-s*.2,x-s*.7,y-s*1.5,x,y-s*.4);
  g.bezierCurveTo(x+s*.7,y-s*1.5,x+s*1.8,y-s*.2,x,y+s); g.fill();
}
heart(cx, H/2, 36, '#e0527a');
function limb(x1,y1,qx,qy,x2,y2,w){
  g.strokeStyle = '#b98c79'; g.lineCap = 'round'; g.lineWidth = w;
  g.beginPath(); g.moveTo(x1,y1); g.quadraticCurveTo(qx,qy,x2,y2); g.stroke();
}
// evenly spread points inside a true heart shape
const leaves = [];
while (leaves.length < 650){
  const x = rnd(-1.2,1.2), y = rnd(-1.1,1.3);
  if ((x*x+y*y-1)**3 - x*x*y**3 < 0) leaves.push([cx+x*R, cy-y*R]);
}
c.addEventListener('click', () => {
  g.clearRect(0,0,W,H);
  limb(cx,H-4, cx-10,H-70, cx,cy+R*.7, 18);
  [[-.7,-.4],[.7,-.4],[-.45,.15],[.45,.15],[0,-.55]].forEach(([x,y]) =>
    limb(cx,cy+R*.75, cx+x*R*.2,cy+y*R*.3, cx+x*R,cy+y*R, 7));
  let n = 0;
  (function bloom(){
    leaves.slice(n, n+=6).forEach(([x,y]) => heart(x,y,rnd(5,9),`hsl(${rnd(335,362)} 78% ${rnd(58,76)}%)`));
    if (n < leaves.length) requestAnimationFrame(bloom);
  })();
  ["Hey you 💞","Happy Birthday 🎈","May God bless you 🍀","And give you lots of happiness 💕",
   "Just saying... you're pretty awesome ❤️","Sending good vibes and maybe a wink 😏","Hope you have a great day today ❤️😘"]
   .forEach((w,i) => setTimeout(() => add($('lines'),'div').textContent = w, 1200+i*1000));
  load(0); player.play().catch(()=>{});
}, {once:true});

// Tulips
const garden = $('garden'), colours = [['#ff9bb8','#d9466f'],['#ffd39a','#ee8f5a'],['#dcc0ff','#9a6fd0'],['#fff3f6','#f0a6c0']];
const count = Math.floor(garden.clientWidth/22);
for (let i=0;i<count;i++){
  const t = add(garden,'div','tulip'), [a,b] = colours[i%4];
  t.style.cssText = `left:${(i+.5)*100/count}%;--h:${rnd(90,200)}px;--d:${rnd(0,1.2)}s;--c1:${a};--c2:${b}`;
  add(t,'b'); const head = add(t,'div','head'); for (let p=0;p<3;p++) add(head,'i');
}
new IntersectionObserver(e => { if (e[0].isIntersecting) garden.classList.add('grown'); }, {threshold:.4}).observe(garden);

// Vinyl player
const player = $('player'); let current = 0;
function load(i){
  current = (i+SONGS.length) % SONGS.length;
  const s = SONGS[current];
  player.src = s.file; $('cover').src = $('sleeve').src = s.cover; $('title').textContent = s.title;
  [...$('songs').children].forEach((b,n) => b.classList.toggle('on', n===current));
}
const start = i => { load(i); player.play().catch(()=>{}); };
SONGS.forEach((s,i) => { const b = add($('songs'),'button'); b.textContent = s.title; b.onclick = () => start(i); });
load(0);
$('play').onclick = () => player.paused ? player.play() : player.pause();
$('prev').onclick = () => start(current-1);
$('next').onclick = () => start(current+1);
player.onended = () => start(current+1);
const state = () => {
  $('play').textContent = player.paused ? '▶︎' : '❚❚';
  $('play').ariaLabel = player.paused ? 'Play' : 'Pause';
};
player.onplay = player.onpause = state;
player.ontimeupdate = () => $('seek').value = player.currentTime/player.duration*100 || 0;
$('seek').oninput = () => { if (player.duration) player.currentTime = $('seek').value/100*player.duration; };

// Petals fall where you tap in the music section
$('music').addEventListener('pointerdown', e => {
  for (let i=0;i<9;i++){
    const p = add(document.body,'span','petal');
    p.style.left = e.clientX+'px'; p.style.top = e.clientY+'px';
    p.animate([{transform:'none',opacity:1},
      {transform:`translate(${rnd(-90,90)}px,${rnd(160,340)}px) rotate(${rnd(-360,360)}deg)`,opacity:0}],
      {duration:rnd(1400,2600),easing:'ease-in'}).onfinish = () => p.remove();
  }
});

$('noteBtn').onclick = () => {
  $('note').hidden = !$('note').hidden;
  $('noteBtn').textContent = $('note').hidden ? 'Open your birthday note' : 'Close your birthday note';
};
setInterval(() => {
  const s = Math.max(0, Math.floor((Date.now() - new Date(START+'T00:00'))/1000));
  $('clock').textContent = `${s/86400|0} days ${s/3600%24|0} hours ${s/60%60|0} minutes ${s%60} seconds`;
}, 1000);

// Record turns with the song; drag it to wind (one full turn = 10 seconds)
const disc = $('disc'); let drag = null;
const angle = e => { const r = disc.getBoundingClientRect(); return Math.atan2(e.clientY-r.top-r.height/2, e.clientX-r.left-r.width/2)*180/Math.PI; };
disc.onpointerdown = e => { disc.setPointerCapture(e.pointerId); drag = {last:angle(e), moved:0, time:player.currentTime}; };
disc.onpointermove = e => {
  if (!drag) return;
  const a = angle(e), d = ((a-drag.last+540)%360)-180;
  drag.last = a; drag.moved += Math.abs(d);
  drag.time = Math.min(player.duration || 0, Math.max(0, drag.time + d/36));
  if (drag.moved > 6) player.currentTime = drag.time;
};
disc.onpointerup = () => { if (drag && drag.moved <= 6) $('play').click(); drag = null; };
disc.onpointercancel = () => drag = null;
(function spin(){
  const t = player.currentTime;
  // while dragging, 36 degrees per second follows the finger; while playing, 200 is 33 rpm
  disc.style.rotate = (drag ? drag.time*36 : t*200) % 360 + 'deg';
  const done = t/player.duration || 0;
  document.querySelector('.arm').style.rotate = (player.paused && !t ? -6 : 18 + done*20) + 'deg';
  requestAnimationFrame(spin);
})();

// put the photo wall after the wishes
document.querySelector('main section').after($('booth'));
$('booth').removeAttribute('aria-hidden');

;{
  const font = add(document.head,'link');
  font.rel = 'stylesheet';
  font.href = 'https://fonts.googleapis.com/css2?family=Great+Vibes&display=swap';
  document.querySelector('h1').innerHTML = '<span>Happy Birthday,</span><span>Gargee</span>';

  const hint = [...document.querySelectorAll('body *')].find(e => e.textContent.trim() === 'Tap the heart');
  c.addEventListener('click', () => hint?.remove(), {once:true});

  const roam = el => {
    const spot = () => `translate(${rnd(0,innerWidth-30)}px,${rnd(0,innerHeight-30)}px)`;
    let from = spot();
    (function move(){
      const to = spot();
      el.animate([{transform:from},{transform:to}], {duration:rnd(5000,11000), easing:'ease-in-out', fill:'forwards'}).onfinish = move;
      from = to;
    })();
  };
  for (let i=0;i<25;i++){
    const f = add(document.body,'span','fly');
    roam(f);
    f.animate([{opacity:.2},{opacity:1}], {duration:rnd(700,1800), iterations:Infinity, direction:'alternate'});
  }
  for (let i=0;i<6;i++){
    const b = add(document.body,'span','bfly');
    add(b,'i').textContent = '🦋';
    roam(b);
  }
}

;{
  $('note').append($('booth'));

  const wrap = document.createElement('div');
  wrap.className = 'treewrap';
  wrap.style.width = c.offsetWidth + 'px';
  c.before(wrap);
  wrap.append(c);

  [['🌷',0,58],['🌸',9,73],['🌼',0,87],['🌺',0,58],['🌷',9,73],['🌸',0,87]].forEach(([face,x,y],i) => {
    const f = add(wrap,'button','side');
    f.textContent = face;
    f.ariaLabel = 'Flower';
    f.style[i<3 ? 'left' : 'right'] = x+'%';
    f.style.top = y+'%';
    f.style.animationDelay = -i*.6+'s';
    f.onclick = () => {
      f.animate([{scale:1},{scale:1.8},{scale:1}], {duration:600});
      const r = f.getBoundingClientRect();
      for (let n=0;n<10;n++){
        const p = add(document.body,'span');
        p.textContent = n%2 ? '💗' : face;
        p.style.cssText = `position:fixed;left:${r.left}px;top:${r.top}px;pointer-events:none;z-index:60`;
        p.animate([{transform:'none',opacity:1},{transform:`translate(${rnd(-110,110)}px,${rnd(-140,100)}px) rotate(${rnd(-180,180)}deg)`,opacity:0}], {duration:rnd(900,1600),easing:'ease-out',fill:'forwards'}).onfinish = () => p.remove();
      }
    };
  });
}
