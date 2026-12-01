import { CONFIG } from './config.js';
import { createRNG } from './random.js';
import { ParticleSystem } from './particles.js';
import { AudioFX } from './audio.js';

export const KIND_TREE = 'tree';
export const KIND_ROCK = 'rock';
export const KIND_BUSH = 'bush';
export const KIND_HERB = 'herb';

export function createWorld(seed = 42) {
  const rng = createRNG(seed);
  const particles = new ParticleSystem();

  const world = {
    seed,
    rng,
    particles,
    
    // Player
    player: {
      x: CONFIG.worldWidth / 2,
      y: CONFIG.worldHeight / 2,
      vx: 0,
      vy: 0,
      speed: 160,
      runMultiplier: 1.6,
      radius: 16,
      health: 100,
      maxHealth: 100,
      hunger: 100,
      maxHunger: 100,
      facing: 'down',
      running: false,
      holdingTorch: false,
      torchTimer: 0,
      swinging: false,
      swingTimer: 0
    },

    // Inventory
    inventory: {
      wood: 4,
      stone: 2,
      berry: 3,
      herb: 1,
      torch: 0
    },

    // Time & Score
    time: 6 * 3600, // seconds from midnight (06:00 dawn start)
    day: 1,
    score: 0,
    gameStatus: 'playing', // playing, paused, win, gameover, title

    // Entities
    nodes: [],
    animals: [],
    wolves: [],
    structures: [], // campfires, leantos, snares

    // Gathering interaction
    gathering: {
      active: false,
      targetNode: null,
      progress: 0,
      duration: 1.2
    },

    // Stats / Notifications
    notification: 'Welcome to Emberwild. Gather wood and stone by day.',
    notifTimer: 5.0,

    init() {
      // Spawn nodes
      for (let i = 0; i < 70; i++) {
        this.nodes.push({
          id: i,
          type: rng.chance(0.6) ? KIND_TREE : (rng.chance(0.5) ? KIND_ROCK : (rng.chance(0.6) ? KIND_BUSH : KIND_HERB)),
          x: rng.range(200, CONFIG.worldWidth - 200),
          y: rng.range(200, CONFIG.worldHeight - 200),
          amount: rng.int(3, 5),
          radius: 24
        });
      }

      // Spawn deer & rabbits
      for (let i = 0; i < 12; i++) {
        this.animals.push({
          type: rng.chance(0.4) ? 'deer' : 'rabbit',
          x: rng.range(300, CONFIG.worldWidth - 300),
          y: rng.range(300, CONFIG.worldHeight - 300),
          vx: rng.range(-30, 30),
          vy: rng.range(-30, 30),
          timer: rng.range(2, 5),
          radius: 14
        });
      }

      // Initial unlit campfire nearby for starting shot or tutorial
      this.structures.push({
        type: 'campfire',
        x: CONFIG.worldWidth / 2 + 60,
        y: CONFIG.worldHeight / 2,
        active: true,
        fuel: 120,
        radius: 20
      });
    },

    setNotification(msg, duration = 4.0) {
      this.notification = msg;
      this.notifTimer = duration;
    },

    eat(itemType) {
      if (itemType === 'berry' && this.inventory.berry > 0) {
        this.inventory.berry--;
        this.player.hunger = Math.min(this.player.maxHunger, this.player.hunger + 25);
        this.score += 20;
        AudioFX.playEat();
        this.setNotification('Ate sweet berries. Hunger restored.');
      } else if (itemType === 'herb' && this.inventory.herb > 0) {
        this.inventory.herb--;
        this.player.health = Math.min(this.player.maxHealth, this.player.health + 20);
        this.score += 30;
        AudioFX.playEat();
        this.setNotification('Chewed bitter herbs. Health restored.');
      }
    },

    craft(recipeKey) {
      const recipe = CONFIG.RECIPES[recipeKey];
      if (!recipe) return;

      if (
        this.inventory.wood >= recipe.wood &&
        this.inventory.stone >= recipe.stone &&
        this.inventory.berry >= recipe.berry &&
        this.inventory.herb >= recipe.herb
      ) {
        this.inventory.wood -= recipe.wood;
        this.inventory.stone -= recipe.stone;
        this.inventory.berry -= recipe.berry;
        this.inventory.herb -= recipe.herb;

        AudioFX.playCraft();
        this.score += 100;

        if (recipe.id === 'campfire') {
          this.structures.push({
            type: 'campfire',
            x: this.player.x + Math.sin(this._facingAngle()) * 40,
            y: this.player.y + Math.cos(this._facingAngle()) * 40,
            active: true,
            fuel: 180,
            radius: 20
          });
          this.setNotification('Built Campfire! Warm light keeps wolves away.');
        } else if (recipe.id === 'leanto') {
          this.structures.push({
            type: 'leanto',
            x: this.player.x + Math.sin(this._facingAngle()) * 40,
            y: this.player.y + Math.cos(this._facingAngle()) * 40,
            radius: 24
          });
          this.setNotification('Built Lean-to shelter. Safe resting place at night.');
        } else if (recipe.id === 'torch') {
          this.player.holdingTorch = true;
          this.inventory.torch = 1;
          this.setNotification('Crafted Torch! Press Space to swing.');
        } else if (recipe.id === 'snare') {
          this.structures.push({
            type: 'snare',
            x: this.player.x + Math.sin(this._facingAngle()) * 40,
            y: this.player.y + Math.cos(this._facingAngle()) * 40,
            triggered: false,
            radius: 16
          });
          this.setNotification('Placed Snare trap. May catch a rabbit overnight.');
        }
      } else {
        this.setNotification('Not enough resources to craft ' + recipe.name + '!');
      }
    },

    _facingAngle() {
      switch (this.player.facing) {
        case 'up': return 0;
        case 'right': return Math.PI / 2;
        case 'down': return Math.PI;
        case 'left': return Math.PI * 1.5;
        default: return 0;
      }
    },

    step(dt, input) {
      if (this.gameStatus !== 'playing') return;

      // 1. Clock & Time
      const daySeconds = CONFIG.dayDuration;
      this.time += (dt / daySeconds) * 86400; // 24h = 86400s
      if (this.time >= 86400) {
        this.time -= 86400;
        this.day++;
        this.score += 500;
        this.setNotification(`Day ${this.day} begins in the vale.`);
        if (this.day >= 4) {
          this.gameStatus = 'win';
          return;
        }
      }

      const hour = (this.time / 3600) % 24;
      const isNight = hour >= 21 || hour < 5;
      const isDusk = (hour >= 18 && hour < 21);

      // Fire crackle audio update
      let activeFireNear = false;
      for (let st of this.structures) {
        if (st.type === 'campfire' && st.active) {
          st.fuel -= dt;
          if (st.fuel <= 0) st.active = false;
          let dist = Math.hypot(this.player.x - st.x, this.player.y - st.y);
          if (dist < 250) activeFireNear = true;
        }
      }
      AudioFX.updateFireCrackle(activeFireNear);

      // 2. Player movement
      let dx = 0;
      let dy = 0;
      if (input.keys.w || input.keys.ArrowUp) dy -= 1;
      if (input.keys.s || input.keys.ArrowDown) dy += 1;
      if (input.keys.a || input.keys.ArrowLeft) dx -= 1;
      if (input.keys.d || input.keys.ArrowRight) dx += 1;

      // Click to move support
      if (input.mouse.clickX !== null && input.mouse.clickY !== null) {
        let mdx = input.mouse.clickX - this.player.x;
        let mdy = input.mouse.clickY - this.player.y;
        let mdist = Math.hypot(mdx, mdy);
        if (mdist > 5) {
          dx = mdx / mdist;
          dy = mdy / mdist;
        } else {
          input.mouse.clickX = null;
          input.mouse.clickY = null;
        }
      }

      this.player.running = input.keys.ShiftLeft || input.keys.ShiftRight;
      let currentSpeed = this.player.speed * (this.player.running ? this.player.runMultiplier : 1.0);

      if (dx !== 0 || dy !== 0) {
        let len = Math.hypot(dx, dy);
        dx /= len;
        dy /= len;
        this.player.vx = dx * currentSpeed;
        this.player.vy = dy * currentSpeed;
        if (Math.abs(dx) > Math.abs(dy)) {
          this.player.facing = dx > 0 ? 'right' : 'left';
        } else {
          this.player.facing = dy > 0 ? 'down' : 'up';
        }
        // Cancel gathering if moving
        if (this.gathering.active) {
          this.gathering.active = false;
        }
      } else {
        this.player.vx = 0;
        this.player.vy = 0;
      }

      this.player.x += this.player.vx * dt;
      this.player.y += this.player.vy * dt;

      // World boundaries
      this.player.x = Math.max(50, Math.min(CONFIG.worldWidth - 50, this.player.x));
      this.player.y = Math.max(50, Math.min(CONFIG.worldHeight - 50, this.player.y));

      // 3. Torch Swing (Space)
      if (this.player.swinging) {
        this.player.swingTimer -= dt;
        if (this.player.swingTimer <= 0) {
          this.player.swinging = false;
        }
      }
      if (input.keys.Space && this.player.holdingTorch && !this.player.swinging) {
        this.player.swinging = true;
        this.player.swingTimer = 0.3;
        AudioFX.playChop();
        // Repel wolves in range
        for (let w of this.wolves) {
          let d = Math.hypot(this.player.x - w.x, this.player.y - w.y);
          if (d < 80) {
            w.fleeTimer = 3.0;
            w.vx += (w.x - this.player.x) * 4;
            w.vy += (w.y - this.player.y) * 4;
          }
        }
      }

      // 4. Hunger & Survival stats
      let hungerDrain = 0.5 * dt;
      if (this.player.running) hungerDrain *= 1.8;
      if (isNight) hungerDrain *= 1.3;
      this.player.hunger = Math.max(0, this.player.hunger - hungerDrain);

      // Near shelter or fire check
      let inSafeZone = false;
      for (let st of this.structures) {
        let dist = Math.hypot(this.player.x - st.x, this.player.y - st.y);
        if (st.type === 'campfire' && st.active && dist < 220) {
          inSafeZone = true;
        }
        if (st.type === 'leanto' && dist < 60) {
          inSafeZone = true;
          this.player.health = Math.min(this.player.maxHealth, this.player.health + 2 * dt);
        }
      }

      if (this.player.hunger <= 0) {
        this.player.health -= 3 * dt;
        if (Math.random() < 0.05) AudioFX.playHurt();
      }

      if (isNight && !inSafeZone) {
        this.player.health -= 4 * dt; // freezing
        if (Math.random() < 0.05) AudioFX.playHurt();
        if (Math.random() < 0.1) {
          this.particles.add({
            x: this.player.x + (Math.random() - 0.5) * 20,
            y: this.player.y + (Math.random() - 0.5) * 20,
            vx: 10, vy: -20, life: 0.8, color: '#93c5fd', type: 'ember'
          });
        }
      }

      if (this.player.health <= 0) {
        this.gameStatus = 'gameover';
        return;
      }

      // 5. Gathering interaction (E key or click node)
      let nearestNode = null;
      let minDist = 60;
      for (let node of this.nodes) {
        let d = Math.hypot(this.player.x - node.x, this.player.y - node.y);
        if (d < minDist) {
          minDist = d;
          nearestNode = node;
        }
      }

      if (input.keys.KeyE || (input.mouse.targetNode && minDist < 80)) {
        let target = input.mouse.targetNode || nearestNode;
        if (target && target.amount > 0) {
          if (!this.gathering.active || this.gathering.targetNode !== target) {
            this.gathering.active = true;
            this.gathering.targetNode = target;
            this.gathering.progress = 0;
          }
        }
        input.mouse.targetNode = null;
      }

      if (this.gathering.active && this.gathering.targetNode) {
        let tn = this.gathering.targetNode;
        let d = Math.hypot(this.player.x - tn.x, this.player.y - tn.y);
        if (d > 80) {
          this.gathering.active = false;
        } else {
          this.gathering.progress += dt;
          if (Math.random() < 0.3) {
            AudioFX.playChop();
            this.particles.add({
              x: tn.x + (Math.random() - 0.5) * 20,
              y: tn.y + (Math.random() - 0.5) * 20,
              vx: (Math.random() - 0.5) * 50,
              vy: -30 - Math.random() * 30,
              life: 0.5,
              color: tn.type === KIND_TREE ? '#85583b' : '#a1a1aa',
              type: 'ember'
            });
          }
          if (this.gathering.progress >= this.gathering.duration) {
            // Gather completed!
            this.gathering.active = false;
            tn.amount--;
            this.score += 50;
            AudioFX.playPickup();

            if (tn.type === KIND_TREE) {
              this.inventory.wood += 2;
              this.setNotification('Gathered +2 Wood.');
            } else if (tn.type === KIND_ROCK) {
              this.inventory.stone += 2;
              this.setNotification('Gathered +2 Stone.');
            } else if (tn.type === KIND_BUSH) {
              this.inventory.berry += 2;
              this.setNotification('Gathered +2 Berries.');
            } else if (tn.type === KIND_HERB) {
              this.inventory.herb += 1;
              this.setNotification('Gathered +1 Herb.');
            }

            if (tn.amount <= 0) {
              // respawn / relocate node
              tn.x = rng.range(200, CONFIG.worldWidth - 200);
              tn.y = rng.range(200, CONFIG.worldHeight - 200);
              tn.amount = rng.int(3, 5);
            }
          }
        }
      }

      // 6. Animals wander
      for (let anim of this.animals) {
        anim.timer -= dt;
        if (anim.timer <= 0) {
          anim.timer = rng.range(2, 6);
          anim.vx = rng.range(-30, 30);
          anim.vy = rng.range(-30, 30);
        }
        anim.x += anim.vx * dt;
        anim.y += anim.vy * dt;
        anim.x = Math.max(100, Math.min(CONFIG.worldWidth - 100, anim.x));
        anim.y = Math.max(100, Math.min(CONFIG.worldHeight - 100, anim.y));
      }

      // 7. Wolves spawn & AI at night / dusk
      if ((isNight || isDusk) && this.wolves.length < 5 && Math.random() < 0.02) {
        let angle = rng.range(0, Math.PI * 2);
        let spawnDist = 900;
        this.wolves.push({
          x: this.player.x + Math.cos(angle) * spawnDist,
          y: this.player.y + Math.sin(angle) * spawnDist,
          speed: 110,
          radius: 16,
          fleeTimer: 0
        });
        AudioFX.playHowl();
        this.setNotification('Wolves are prowling at the treeline...');
      }

      for (let i = this.wolves.length - 1; i >= 0; i--) {
        let w = this.wolves[i];
        if (w.fleeTimer > 0) {
          w.fleeTimer -= dt;
          let angle = Math.atan2(w.y - this.player.y, w.x - this.player.x);
          w.x += Math.cos(angle) * w.speed * 1.5 * dt;
          w.y += Math.sin(angle) * w.speed * 1.5 * dt;
        } else {
          // Stalk player or circle fire
          let targetX = this.player.x;
          let targetY = this.player.y;

          // Check nearest active campfire
          let nearestFire = null;
          let fireDist = 9999;
          for (let st of this.structures) {
            if (st.type === 'campfire' && st.active) {
              let d = Math.hypot(w.x - st.x, w.y - st.y);
              if (d < fireDist) {
                fireDist = d;
                nearestFire = st;
              }
            }
          }

          if (nearestFire && fireDist < 200) {
            // Circle firelight edge
            let angleToFire = Math.atan2(w.y - nearestFire.y, w.x - nearestFire.x);
            angleToFire += 0.5 * dt; // orbit
            targetX = nearestFire.x + Math.cos(angleToFire) * 180;
            targetY = nearestFire.y + Math.sin(angleToFire) * 180;
          }

          let angle = Math.atan2(targetY - w.y, targetX - w.x);
          w.x += Math.cos(angle) * w.speed * dt;
          w.y += Math.sin(angle) * w.speed * dt;

          // Attack player if close and outside firelight
          let pDist = Math.hypot(this.player.x - w.x, this.player.y - w.y);
          if (pDist < 24) {
            this.player.health -= 25 * dt;
            AudioFX.playHurt();
          }
        }

        // Despawn wolves at daytime
        if (!isNight && !isDusk) {
          this.wolves.splice(i, 1);
        }
      }

      // 8. Snares catch rabbits
      for (let st of this.structures) {
        if (st.type === 'snare' && !st.triggered && isNight && Math.random() < 0.001) {
          st.triggered = true;
          this.inventory.berry += 3; // rabbit meat / food
          this.setNotification('Your snare caught a rabbit! +3 food.');
        }
      }

      // Notifications timer
      if (this.notifTimer > 0) {
        this.notifTimer -= dt;
      }

      // Particles update
      this.particles.update(dt);
    }
  };

  world.init();
  return world;
}
