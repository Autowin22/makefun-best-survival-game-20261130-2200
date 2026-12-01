import { CONFIG } from './config.js';

export const SHOT_NAMES = ['start', 'play', 'night', 'craft'];

export function stageShot(name, world) {
  if (name === 'start') {
    world.gameStatus = 'title';
    world.day = 1;
    world.time = 6 * 3600; // 06:00 dawn
    world.score = 0;
    world.player.health = 100;
    world.player.maxHealth = 100;
    world.player.hunger = 100;
    world.player.maxHunger = 100;
    world.inventory = { wood: 2, stone: 1, berry: 2, herb: 0, torch: 0 };
    world.wolves = [];
    world.structures = [{
      type: 'campfire',
      x: world.player.x + 50,
      y: world.player.y,
      active: false,
      fuel: 0,
      radius: 20
    }];
  } else if (name === 'play') {
    world.gameStatus = 'playing';
    world.day = 1;
    world.time = 10 * 3600 + 24 * 60; // 10:24
    world.score = 480;
    world.player.health = 92;
    world.player.hunger = 78;
    world.inventory = { wood: 6, stone: 4, berry: 3, herb: 1, torch: 0 };
    world.wolves = [];
    world.animals = [{ type: 'deer', x: world.player.x + 200, y: world.player.y - 120, radius: 14 }];
    // Add chopping particles / wood chips flying
    for (let i = 0; i < 5; i++) {
      world.particles.add({
        x: world.player.x + 30 + (Math.random() - 0.5) * 20,
        y: world.player.y + (Math.random() - 0.5) * 20,
        vx: 40 + Math.random() * 30,
        vy: -40 - Math.random() * 20,
        life: 0.8,
        color: '#85583b',
        type: 'ember'
      });
    }
  } else if (name === 'night') {
    world.gameStatus = 'playing';
    world.day = 2;
    world.time = 23 * 3600 + 10 * 60; // 23:10
    world.score = 1860;
    world.player.health = 76;
    world.player.hunger = 41;
    world.player.holdingTorch = true;
    world.inventory = { wood: 3, stone: 2, berry: 1, herb: 1, torch: 1 };
    world.structures = [
      {
        type: 'campfire',
        x: world.player.x,
        y: world.player.y - 60,
        active: true,
        fuel: 150,
        radius: 20
      },
      {
        type: 'leanto',
        x: world.player.x - 60,
        y: world.player.y - 60,
        radius: 24
      }
    ];
    world.wolves = [
      { x: world.player.x - 180, y: world.player.y - 180, radius: 16, fleeTimer: 0 },
      { x: world.player.x + 200, y: world.player.y - 160, radius: 16, fleeTimer: 0 },
      { x: world.player.x + 40, y: world.player.y - 240, radius: 16, fleeTimer: 0 }
    ];
  } else if (name === 'craft') {
    world.gameStatus = 'playing';
    world.day = 2;
    world.time = 17 * 3600 + 40 * 60; // 17:40 dusk
    world.score = 1150;
    world.player.health = 85;
    world.player.hunger = 62;
    world.player.holdingTorch = true;
    world.inventory = { wood: 8, stone: 5, berry: 4, herb: 2, torch: 1 };
    world.structures = [
      {
        type: 'campfire',
        x: world.player.x + 40,
        y: world.player.y,
        active: true,
        fuel: 200,
        radius: 20
      }
    ];
    world.wolves = [
      { x: world.player.x + 350, y: world.player.y - 200, radius: 16, fleeTimer: 0 }
    ];
  }
}
