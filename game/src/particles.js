export class ParticleSystem {
  constructor() {
    this.particles = [];
  }

  add(p) {
    this.particles.push({
      x: p.x || 0,
      y: p.y || 0,
      vx: p.vx || 0,
      vy: p.vy || 0,
      life: p.life || 1.0,
      maxLife: p.life || 1.0,
      color: p.color || '#fff',
      size: p.size || 3,
      type: p.type || 'ember' // ember, smoke, leaf, sparkle
    });
  }

  update(dt) {
    for (let i = this.particles.length - 1; i >= 0; i--) {
      let p = this.particles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.life -= dt;
      if (p.type === 'ember') {
        p.vy -= 10 * dt; // float up
        p.vx += (Math.random() - 0.5) * 20 * dt;
      } else if (p.type === 'leaf') {
        p.vx += Math.sin(p.life * 5) * 30 * dt;
        p.vy += 15 * dt;
      }
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      }
    }
  }

  clear() {
    this.particles = [];
  }
}
