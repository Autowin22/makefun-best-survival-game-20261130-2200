export const CONFIG = {
  canvasWidth: 1280,
  canvasHeight: 720,
  dayDuration: 120, // seconds per full day (dawn -> noon -> dusk -> night -> dawn)
  worldWidth: 3200,
  worldHeight: 2400,
  
  // Item types
  ITEM_WOOD: 'wood',
  ITEM_STONE: 'stone',
  ITEM_BERRY: 'berry',
  ITEM_HERB: 'herb',
  ITEM_TORCH: 'torch',

  // Crafting recipes
  RECIPES: {
    1: { id: 'campfire', name: 'CAMPFIRE', wood: 3, stone: 2, berry: 0, herb: 0, desc: 'Warm light at night; wolves fear it' },
    2: { id: 'leanto', name: 'LEAN-TO', wood: 4, stone: 0, berry: 0, herb: 1, desc: 'Restores health & slows hunger at night' },
    3: { id: 'torch', name: 'TORCH', wood: 1, stone: 0, berry: 0, herb: 1, desc: 'Held light & weapon (Space to swing)' },
    4: { id: 'snare', name: 'SNARE', wood: 2, stone: 0, berry: 0, herb: 0, desc: 'Catches a rabbit overnight (+3 food)' }
  },

  COLORS: {
    bg: '#181b22',
    grass: '#36452f',
    grassAlt: '#2e3b27',
    path: '#4a3b2c',
    wood: '#85583b',
    stone: '#71717a',
    berry: '#ef4444',
    herb: '#10b981',
    torch: '#f59e0b',
    hudWood: '#b45309',
    hudStone: '#52525b',
    hudBerry: '#dc2626',
    hudHerb: '#059669',
    hudTorch: '#d97706'
  }
};
