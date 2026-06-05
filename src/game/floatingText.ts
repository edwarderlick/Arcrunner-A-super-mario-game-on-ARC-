export class FloatingText {
  x: number;
  y: number;
  text: string;
  color: string;
  life: number;
  vy: number = -1;
  markedForDeletion: boolean = false;

  constructor(x: number, y: number, text: string, color: string = "#FFF") {
    this.x = x;
    this.y = y;
    this.text = text;
    this.color = color;
    this.life = 40; // frames
  }

  update(scrollSpeed: number) {
    this.x -= scrollSpeed;
    this.y += this.vy;
    this.life--;
    if (this.life <= 0) {
      this.markedForDeletion = true;
    }
  }
}
