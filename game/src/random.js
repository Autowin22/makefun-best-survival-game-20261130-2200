// Mulberry32 seeded RNG
export class RNG {
  constructor(seed = 12345) {
    this.seed = seed;
    this.m_w = 123456789 + seed;
    this.m_z = 987654321 - seed;
    this.mask = 0xffffffff;
  }

  next() {
    this.m_z = (36969 * (this.m_z & 65535) + (this.m_z >> 16)) & this.mask;
    this.m_w = (18000 * (this.m_w & 65535) + (this.m_w >> 16)) & this.mask;
    let result = ((this.m_z << 16) + this.m_w) & this.mask;
    result /= 4294967296;
    return result + 0.5; // normalized 0..1 or similar? Wait, standard mulberry32 returns 0..1:
  }

  // standard mulberry32:
  // let t = seed += 0x6D2B79F5;
  // t = Math.imul(t ^ t >>> 15, t | 1);
  // t ^= t + Math.imul(t ^ t >>> 7, t | 61);
  // return ((t ^ t >>> 14) >>> 0) / 4294967296;
}

export function createRNG(seed = 12345) {
  let s = Math.floor(seed);
  return {
    next() {
      s = (s + 0x6d2b79f5) | 0;
      let t = Math.imul(s ^ (s >>> 15), s | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    },
    range(min, max) {
      return min + this.next() * (max - min);
    },
    int(min, max) {
      return Math.floor(this.range(min, max + 1));
    },
    pick(arr) {
      if (!arr || arr.length === 0) return undefined;
      return arr[this.int(0, arr.length - 1)];
    },
    chance(p) {
      return this.next() < p;
    }
  };
}
