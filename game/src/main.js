import { CONFIG } from './config.js';
import { createWorld } from './world.js';
import { createInputHandler } from './input.js';
import { drawWorld } from './render.js';
import { stageShot, SHOT_NAMES } from './shots.js';
import { AudioFX } from './audio.js';

window.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById('gameCanvas');
  const ctx = canvas.getContext('2d');
  const loadingDiv = document.getElementById('loading');
  if (loadingDiv) loadingDiv.style.display = 'none';

  // Parse URL parameters ?shot=<name>&seed=<n>
  const params = new URLSearchParams(window.location.search);
  const shotParam = params.get('shot');
  const seedParam = parseInt(params.get('seed')) || 42;

  let world = createWorld(seedParam);
  let isShotMode = false;

  if (shotParam && SHOT_NAMES.includes(shotParam)) {
    isShotMode = true;
    stageShot(shotParam, world);
  }

  const input = createInputHandler(canvas, () => world);

  // Event listeners
  window.addEventListener('emberwild-mute', () => {
    AudioFX.setMuted(!AudioFX.isMuted());
  });

  window.addEventListener('emberwild-restart', () => {
    world = createWorld(seedParam);
  });

  let lastTime = performance.now();

  function gameLoop(now) {
    const dt = Math.min(0.1, (now - lastTime) / 1000);
    lastTime = now;

    // Step world if playing and not in frozen shot mode
    if (!isShotMode && world.gameStatus === 'playing') {
      world.step(dt, input);
    }

    // Render
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawWorld(ctx, world);

    if (isShotMode) {
      // In shot mode, render once and stop loop
      return;
    }

    requestAnimationFrame(gameLoop);
  }

  requestAnimationFrame(gameLoop);
});
