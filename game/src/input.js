export function createInputHandler(canvas, worldCallback) {
  const input = {
    keys: {},
    mouse: {
      x: 0,
      y: 0,
      worldX: 0,
      worldY: 0,
      clickX: null,
      clickY: null,
      targetNode: null
    }
  };

  window.addEventListener('keydown', (e) => {
    input.keys[e.code] = true;

    // Hotkeys for crafting & eating & pause / mute / restart
    if (['Digit1', 'Digit2', 'Digit3', 'Digit4'].includes(e.code)) {
      const num = e.code.replace('Digit', '');
      if (worldCallback && worldCallback().gameStatus === 'playing') {
        worldCallback().craft(num);
      }
    }
    if (e.code === 'KeyE') {
      // E handled in world step / input
    }
    if (e.code === 'KeyR') {
      if (worldCallback) {
        const w = worldCallback();
        if (w.gameStatus === 'gameover' || w.gameStatus === 'win') {
          // Restart handled in main
          window.dispatchEvent(new CustomEvent('emberwild-restart'));
        }
      }
    }
    if (e.code === 'KeyP') {
      if (worldCallback) {
        const w = worldCallback();
        if (w.gameStatus === 'playing') w.gameStatus = 'paused';
        else if (w.gameStatus === 'paused') w.gameStatus = 'playing';
      }
    }
    if (e.code === 'KeyM') {
      window.dispatchEvent(new CustomEvent('emberwild-mute'));
    }
    if (e.code === 'KeyB') {
      if (worldCallback) {
        let w = worldCallback();
        if (w.inventory.berry > 0) w.eat('berry');
      }
    }
    if (e.code === 'KeyH') {
      if (worldCallback) {
        let w = worldCallback();
        if (w.inventory.herb > 0) w.eat('herb');
      }
    }
  });

  window.addEventListener('keyup', (e) => {
    input.keys[e.code] = false;
  });

  canvas.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    input.mouse.x = (e.clientX - rect.left) * scaleX;
    input.mouse.y = (e.clientY - rect.top) * scaleY;
  });

  canvas.addEventListener('click', (e) => {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    input.mouse.x = (e.clientX - rect.left) * scaleX;
    input.mouse.y = (e.clientY - rect.top) * scaleY;

    if (worldCallback) {
      const w = worldCallback();
      // Camera offset mapping
      const camX = w.player.x - canvas.width / 2;
      const camY = w.player.y - canvas.height / 2;
      input.mouse.worldX = input.mouse.x + camX;
      input.mouse.worldY = input.mouse.y + camY;

      // Check if clicking a node
      let clickedNode = null;
      for (let node of w.nodes) {
        let d = Math.hypot(input.mouse.worldX - node.x, input.mouse.worldY - node.y);
        if (d < node.radius + 15) {
          clickedNode = node;
          break;
        }
      }

      if (clickedNode) {
        input.mouse.targetNode = clickedNode;
        input.mouse.clickX = null;
        input.mouse.clickY = null;
      } else {
        input.mouse.targetNode = null;
        input.mouse.clickX = input.mouse.worldX;
        input.mouse.clickY = input.mouse.worldY;
      }

      if (w.gameStatus === 'title') {
        w.gameStatus = 'playing';
      }
    }
  });

  return input;
}
