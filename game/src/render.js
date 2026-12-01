import { CONFIG } from './config.js';
import { KIND_TREE, KIND_ROCK, KIND_BUSH, KIND_HERB } from './world.js';

export function drawWorld(ctx, state) {
  const { canvas } = ctx;
  ctx.save();

  // Camera offset centered on player
  const camX = state.player.x - canvas.width / 2;
  const camY = state.player.y - canvas.height / 2;

  // Time & lighting calculations
  const hour = (state.time / 3600) % 24;
  const isNight = hour >= 21 || hour < 5;
  const isDusk = hour >= 18 && hour < 21;
  const isDawn = hour >= 5 && hour < 7;

  // Background ground
  ctx.fillStyle = CONFIG.COLORS.grass;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.save();
  ctx.translate(-camX, -camY);

  // Draw World Bounds & Terrain Details
  ctx.strokeStyle = '#2d3748';
  ctx.lineWidth = 8;
  ctx.strokeRect(0, 0, CONFIG.worldWidth, CONFIG.worldHeight);

  // Ground grid / autumn leaves pattern
  for (let x = 100; x < CONFIG.worldWidth; x += 400) {
    for (let y = 100; y < CONFIG.worldHeight; y += 400) {
      ctx.fillStyle = 'rgba(180, 83, 9, 0.08)';
      ctx.beginPath();
      ctx.arc(x, y, 60, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Draw Nodes (Trees, Rocks, Bushes, Herbs)
  for (let node of state.nodes) {
    if (node.type === KIND_TREE) {
      // Pine tree
      ctx.fillStyle = '#1e3a2f';
      ctx.beginPath();
      ctx.arc(node.x, node.y - 10, node.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#2d5a43';
      ctx.beginPath();
      ctx.arc(node.x, node.y - 15, node.radius * 0.7, 0, Math.PI * 2);
      ctx.fill();
      // Trunk
      ctx.fillStyle = CONFIG.COLORS.wood;
      ctx.fillRect(node.x - 4, node.y, 8, 16);
    } else if (node.type === KIND_ROCK) {
      ctx.fillStyle = CONFIG.COLORS.stone;
      ctx.beginPath();
      ctx.roundRect(node.x - 14, node.y - 10, 28, 20, 6);
      ctx.fill();
      ctx.fillStyle = '#a1a1aa';
      ctx.beginPath();
      ctx.arc(node.x - 4, node.y - 4, 4, 0, Math.PI * 2);
      ctx.fill();
    } else if (node.type === KIND_BUSH) {
      ctx.fillStyle = '#14532d';
      ctx.beginPath();
      ctx.arc(node.x, node.y, 16, 0, Math.PI * 2);
      ctx.fill();
      if (node.amount > 0) {
        ctx.fillStyle = CONFIG.COLORS.berry;
        ctx.beginPath();
        ctx.arc(node.x - 6, node.y - 4, 4, 0, Math.PI * 2);
        ctx.arc(node.x + 6, node.y + 2, 4, 0, Math.PI * 2);
        ctx.arc(node.x + 2, node.y - 8, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (node.type === KIND_HERB) {
      ctx.fillStyle = CONFIG.COLORS.herb;
      ctx.beginPath();
      ctx.arc(node.x, node.y, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#6ee7b7';
      ctx.beginPath();
      ctx.arc(node.x, node.y, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Draw Structures (Campfires, Lean-tos, Snares)
  for (let st of state.structures) {
    if (st.type === 'campfire') {
      ctx.fillStyle = CONFIG.COLORS.stone;
      ctx.beginPath();
      ctx.arc(st.x, st.y, st.radius, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = CONFIG.COLORS.wood;
      ctx.fillRect(st.x - 8, st.y - 4, 16, 8);
      if (st.active) {
        ctx.fillStyle = CONFIG.COLORS.torch;
        ctx.beginPath();
        ctx.arc(st.x + (Math.random() - 0.5) * 4, st.y + (Math.random() - 0.5) * 4, 12, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#fef08a';
        ctx.beginPath();
        ctx.arc(st.x, st.y, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (st.type === 'leanto') {
      ctx.fillStyle = '#78350f';
      ctx.beginPath();
      ctx.moveTo(st.x - 20, st.y + 15);
      ctx.lineTo(st.x, st.y - 20);
      ctx.lineTo(st.x + 20, st.y + 15);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#b45309';
      ctx.fillRect(st.x - 16, st.y + 10, 32, 6);
    } else if (st.type === 'snare') {
      ctx.strokeStyle = '#a1a1aa';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(st.x, st.y, 12, 0, Math.PI * 2);
      ctx.stroke();
    }
  }

  // Draw Animals (Deer & Rabbits)
  for (let anim of state.animals) {
    ctx.fillStyle = anim.type === 'deer' ? '#b45309' : '#d4d4d8';
    ctx.beginPath();
    ctx.arc(anim.x, anim.y, anim.radius, 0, Math.PI * 2);
    ctx.fill();
    // Eyes
    ctx.fillStyle = '#000';
    ctx.fillRect(anim.x + 4, anim.y - 4, 2, 2);
  }

  // Draw Wolves
  for (let w of state.wolves) {
    ctx.fillStyle = '#3f3f46';
    ctx.beginPath();
    ctx.arc(w.x, w.y, w.radius, 0, Math.PI * 2);
    ctx.fill();
    // Glowing amber eyes
    ctx.fillStyle = '#fbbf24';
    ctx.beginPath();
    ctx.arc(w.x - 4, w.y - 4, 3, 0, Math.PI * 2);
    ctx.arc(w.x + 4, w.y - 4, 3, 0, Math.PI * 2);
    ctx.fill();
  }

  // Draw Player (Wren - hooded forager)
  const p = state.player;
  ctx.fillStyle = '#b91c1c'; // Cloak
  ctx.beginPath();
  ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#991b1b'; // Hood
  ctx.beginPath();
  ctx.arc(p.x, p.y - 4, p.radius * 0.7, 0, Math.PI * 2);
  ctx.fill();

  if (p.holdingTorch) {
    ctx.fillStyle = CONFIG.COLORS.torch;
    ctx.beginPath();
    ctx.arc(p.x + 12, p.y + 4, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  if (p.swinging) {
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(p.x, p.y, 30, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Draw Particles
  for (let pt of state.particles.particles) {
    ctx.fillStyle = pt.color;
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, pt.size, 0, Math.PI * 2);
    ctx.fill();
  }

  ctx.restore(); // restore camera transform

  // Lighting & Night Overlay
  ctx.save();
  if (isNight) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.85)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  } else if (isDusk) {
    ctx.fillStyle = 'rgba(194, 65, 12, 0.35)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  } else if (isDawn) {
    ctx.fillStyle = 'rgba(251, 191, 36, 0.2)';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  // Campfire and Torch radial light holes at night
  if (isNight || isDusk) {
    ctx.globalCompositeOperation = 'destination-out';
    for (let st of state.structures) {
      if (st.type === 'campfire' && st.active) {
        let screenX = st.x - camX;
        let screenY = st.y - camY;
        let grad = ctx.createRadialGradient(screenX, screenY, 20, screenX, screenY, 220);
        grad.addColorStop(0, 'rgba(0,0,0,1)');
        grad.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(screenX, screenY, 220, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (state.player.holdingTorch) {
      let screenX = state.player.x - camX;
      let screenY = state.player.y - camY;
      let grad = ctx.createRadialGradient(screenX, screenY, 10, screenX, screenY, 130);
      grad.addColorStop(0, 'rgba(0,0,0,1)');
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(screenX, screenY, 130, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalCompositeOperation = 'source-over';
  }
  ctx.restore();

  // DRAW HUD
  drawHUD(ctx, state);

  // Draw Overlays (Title, Pause, GameOver, Win)
  if (state.gameStatus === 'title') {
    drawOverlay(ctx, 'EMBERWILD', 'Last Light of the Vale', 'Click anywhere or press any key to begin foraging.\nSurvive 3 days. Guard the fire.');
  } else if (state.gameStatus === 'paused') {
    drawOverlay(ctx, 'PAUSED', '', 'Press P to resume');
  } else if (state.gameStatus === 'gameover') {
    drawOverlay(ctx, 'THE VALE CLAIMS ANOTHER', `Survived ${state.day} days`, 'Press R to restart');
  } else if (state.gameStatus === 'win') {
    drawOverlay(ctx, 'DAWN OF DAY 4', 'YOU SURVIVED THE VALE', `Final Score: ${state.score}\nPress R to play again`);
  }
}

function drawHUD(ctx, state) {
  const { canvas } = ctx;
  ctx.save();

  // Wooden plank background panels for HUD
  // Top-Left: Health & Hunger Bars
  ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
  ctx.strokeStyle = '#78350f';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.roundRect(20, 20, 260, 70, 8);
  ctx.fill();
  ctx.stroke();

  // Health bar
  ctx.fillStyle = '#7f1d1d';
  ctx.fillRect(35, 32, 220, 16);
  ctx.fillStyle = '#ef4444';
  ctx.fillRect(35, 32, 220 * (state.player.health / state.player.maxHealth), 16);
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 11px Courier New';
  ctx.fillText(`HEALTH: ${Math.ceil(state.player.health)}/${state.player.maxHealth}`, 42, 45);

  // Hunger bar
  ctx.fillStyle = '#78350f';
  ctx.fillRect(35, 58, 220, 16);
  ctx.fillStyle = '#f59e0b';
  ctx.fillRect(35, 58, 220 * (state.player.hunger / state.player.maxHunger), 16);
  ctx.fillStyle = '#fff';
  ctx.fillText(`HUNGER: ${Math.ceil(state.player.hunger)}/${state.player.maxHunger}`, 42, 71);

  // Top-Centre: Day Counter & Time Dial
  ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
  ctx.beginPath();
  ctx.roundRect(canvas.width / 2 - 130, 20, 260, 55, 8);
  ctx.fill();
  ctx.stroke();

  const hour = (state.time / 3600) % 24;
  const hourStr = String(Math.floor(hour)).padStart(2, '0') + ':00';
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 16px Courier New';
  ctx.textAlign = 'center';
  ctx.fillText(`DAY ${state.day} — ${hourStr}`, canvas.width / 2, 44);
  ctx.font = '11px Courier New';
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText(hour >= 21 || hour < 5 ? 'NIGHT (Wolves Prowl)' : (hour >= 18 ? 'DUSK' : 'DAYTIME'), canvas.width / 2, 63);

  // Top-Right: Score & Objective Card
  ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
  ctx.beginPath();
  ctx.roundRect(canvas.width - 280, 20, 260, 65, 8);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'right';
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 14px Courier New';
  ctx.fillText(`SCORE: ${state.score}`, canvas.width - 40, 42);
  ctx.font = '11px Courier New';
  ctx.fillStyle = '#e2e8f0';
  ctx.fillText(`Objective: Survive to Day 4`, canvas.width - 40, 64);

  // Bottom Inventory Strip
  ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
  ctx.beginPath();
  ctx.roundRect(canvas.width / 2 - 220, canvas.height - 75, 440, 60, 8);
  ctx.fill();
  ctx.stroke();

  ctx.textAlign = 'left';
  ctx.font = 'bold 12px Courier New';
  const inv = state.inventory;
  let invText = `🪵Wood:${inv.wood}  🪨Stone:${inv.stone}  🍓Berry:${inv.berry}  🌿Herb:${inv.herb}  🔥Torch:${inv.torch}`;
  ctx.fillStyle = '#fef08a';
  ctx.fillText(invText, canvas.width / 2 - 200, canvas.height - 40);

  // Bottom-Left Crafting Hint (1-4)
  ctx.fillStyle = 'rgba(30, 41, 59, 0.85)';
  ctx.beginPath();
  ctx.roundRect(20, canvas.height - 95, 340, 80, 8);
  ctx.fill();
  ctx.stroke();

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '11px Courier New';
  ctx.fillText('Craft: [1] Campfire (3w,2s) [2] Lean-to (4w,1h)', 32, canvas.height - 70);
  ctx.fillText('       [3] Torch (1w,1h) [4] Snare (2w)', 32, canvas.height - 50);
  ctx.fillText('Eat: [B] Berry (+25H)  [H] Herb (+20HP)', 32, canvas.height - 30);

  // Notification Banner
  if (state.notifTimer > 0) {
    ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
    ctx.beginPath();
    ctx.roundRect(canvas.width / 2 - 300, 95, 600, 36, 6);
    ctx.fill();
    ctx.strokeStyle = '#fbbf24';
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#fbbf24';
    ctx.font = 'bold 13px Courier New';
    ctx.fillText(state.notification, canvas.width / 2, 118);
  }

  ctx.restore();
}

function drawOverlay(ctx, title, subtitle, footer) {
  const { canvas } = ctx;
  ctx.save();
  ctx.fillStyle = 'rgba(15, 23, 42, 0.88)';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  ctx.textAlign = 'center';
  ctx.fillStyle = '#fbbf24';
  ctx.font = 'bold 42px Courier New';
  ctx.fillText(title, canvas.width / 2, canvas.height / 2 - 60);

  if (subtitle) {
    ctx.fillStyle = '#e2e8f0';
    ctx.font = '22px Courier New';
    ctx.fillText(subtitle, canvas.width / 2, canvas.height / 2 - 10);
  }

  if (footer) {
    ctx.fillStyle = '#94a3b8';
    ctx.font = '15px Courier New';
    let lines = footer.split('\n');
    let startY = canvas.height / 2 + 40;
    for (let line of lines) {
      ctx.fillText(line, canvas.width / 2, startY);
      startY += 26;
    }
  }

  ctx.restore();
}
