// Simple Flappy-style game — single-file gameplay
(() => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  // internal resolution for consistent physics
  const W = 480, H = 640;
  canvas.width = W; canvas.height = H;

  // UI
  const scoreEl = document.getElementById('score');
  const bestEl = document.getElementById('best');

  // game state
  let bird, pipes, frame, score, best, running, gameOver;

  function reset(){
    bird = { x: 90, y: H/2, vy: 0, radius: 14 };
    pipes = [];
    frame = 0;
    score = 0;
    running = true;
    gameOver = false;
    best = parseInt(localStorage.getItem('flappy_best') || '0', 10);
    updateUI();
  }

  function updateUI(){
    scoreEl.textContent = 'Score: ' + score;
    bestEl.textContent = 'Best: ' + best;
  }

  function spawnPipe(){
    const gap = 140; // gap height
    const minY = 90, maxY = H - 90 - gap;
    const topY = Math.floor(Math.random() * (maxY - minY + 1)) + minY;
    pipes.push({ x: W + 20, top: topY, gap });
  }

  function flap(){
    if(gameOver){ reset(); return; }
    bird.vy = -9;
  }

  function update(){
    if(!running) return;
    frame++;
    // physics
    bird.vy += 0.5; // gravity
    bird.y += bird.vy;

    // spawn pipes every ~90 frames
    if(frame % 90 === 0) spawnPipe();

    // move pipes
    for(let i = pipes.length -1; i >=0; i--){
      const p = pipes[i];
      p.x -= 2.6 + Math.min(2, Math.floor(frame/600));
      // passed bird
      if(!p.passed && p.x + 40 < bird.x){ p.passed = true; score++; if(score>best){best=score; localStorage.setItem('flappy_best',best);} updateUI(); }
      // remove offscreen
      if(p.x < -80) pipes.splice(i,1);
    }

    // collision with ground or ceiling
    if(bird.y + bird.radius > H || bird.y - bird.radius < 0){
      endGame();
    }

    // collision with pipes
    for(const p of pipes){
      const pipeW = 48;
      // pipe rects
      const topRect = { x: p.x, y: 0, w: pipeW, h: p.top };
      const botRect = { x: p.x, y: p.top + p.gap, w: pipeW, h: H - (p.top + p.gap) };
      if(circleRectCollision(bird, topRect) || circleRectCollision(bird, botRect)){
        endGame();
      }
    }
  }

  function endGame(){
    if(gameOver) return;
    gameOver = true;
    running = false;
    updateUI();
  }

  function circleRectCollision(c, r){
    // nearest point on rect to circle center
    const nx = Math.max(r.x, Math.min(c.x, r.x + r.w));
    const ny = Math.max(r.y, Math.min(c.y, r.y + r.h));
    const dx = c.x - nx, dy = c.y - ny;
    return (dx*dx + dy*dy) < (c.radius * c.radius);
  }

  function draw(){
    // clear
    ctx.clearRect(0,0,W,H);
    // background sky gradient
    const g = ctx.createLinearGradient(0,0,0,H);
    g.addColorStop(0,'#9fe7ff'); g.addColorStop(1,'#67baff');
    ctx.fillStyle = g; ctx.fillRect(0,0,W,H);

    // draw pipes
    ctx.fillStyle = '#2d8a3a';
    for(const p of pipes){
      const pw = 48;
      // top
      ctx.fillRect(p.x, 0, pw, p.top);
      // bottom
      ctx.fillRect(p.x, p.top + p.gap, pw, H - (p.top + p.gap));
      // simple outline
      ctx.strokeStyle = 'rgba(0,0,0,.12)';
      ctx.strokeRect(p.x, 0, pw, p.top);
      ctx.strokeRect(p.x, p.top + p.gap, pw, H - (p.top + p.gap));
    }

    // draw bird
    ctx.save();
    ctx.translate(bird.x, bird.y);
    const rot = Math.max(-0.6, Math.min(0.6, bird.vy / 12));
    ctx.rotate(rot);
    // body
    ctx.beginPath(); ctx.fillStyle = '#ffd54a'; ctx.arc(0,0,bird.radius,0,Math.PI*2); ctx.fill();
    // eye
    ctx.beginPath(); ctx.fillStyle='#000'; ctx.arc(6,-4,3,0,Math.PI*2); ctx.fill();
    // beak
    ctx.beginPath(); ctx.fillStyle='#ff8a00'; ctx.moveTo(bird.radius,0); ctx.lineTo(bird.radius+10,-6); ctx.lineTo(bird.radius+10,6); ctx.closePath(); ctx.fill();
    ctx.restore();

    // game over overlay
    if(gameOver){
      ctx.fillStyle = 'rgba(0,0,0,0.35)'; ctx.fillRect(0,0,W,H);
      ctx.fillStyle = '#fff'; ctx.font = '28px sans-serif'; ctx.textAlign='center';
      ctx.fillText('Game Over', W/2, H/2 - 8);
      ctx.font = '16px sans-serif'; ctx.fillText('Click or press Space to restart', W/2, H/2 + 20);
    }
  }

  function loop(){
    update(); draw();
    requestAnimationFrame(loop);
  }

  // input
  window.addEventListener('keydown', (e) => {
    if(e.code === 'Space'){
      e.preventDefault(); flap();
    }
  });
  canvas.addEventListener('mousedown', () => flap());
  canvas.addEventListener('touchstart', (e) => { e.preventDefault(); flap(); }, {passive:false});

  // init
  reset();
  loop();

})();
