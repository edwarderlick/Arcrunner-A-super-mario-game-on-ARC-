export class Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  markedForDeletion: boolean = false;

  constructor(
    x: number,
    y: number,
    color: string,
    isExplosion: boolean = false
  ) {
    this.x = x;
    this.y = y;
    if (isExplosion) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 5 + 2;
      this.vx = Math.cos(angle) * speed;
      this.vy = Math.sin(angle) * speed;
      this.maxLife = Math.random() * 20 + 20;
      this.size = Math.random() * 4 + 2;
    } else {
      this.vx = (Math.random() - 0.5) * 2;
      this.vy = Math.random() * -2 - 1;
      this.maxLife = Math.random() * 10 + 10;
      this.size = Math.random() * 3 + 1;
    }
    this.life = this.maxLife;
    this.color = color;
  }

  update(currentScrollSpeed: number) {
    this.x += this.vx - currentScrollSpeed;
    this.y += this.vy;
    this.life--;
    if (this.life <= 0) {
      this.markedForDeletion = true;
    }
  }
}
