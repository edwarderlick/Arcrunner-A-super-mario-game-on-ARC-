import { Rect, PowerupType } from "../types";

export class Powerup {
  x: number;
  y: number;
  radius: number = 15;
  type: PowerupType;
  markedForDeletion: boolean = false;
  animOffset: number = 0;

  constructor(x: number, y: number, type: PowerupType) {
    this.x = x;
    this.y = y;
    this.type = type;
  }

  update(scrollSpeed: number, time: number) {
    this.x -= scrollSpeed;
    this.animOffset = Math.sin(time / 150) * 8;
    if (this.x + this.radius * 2 < 0) {
      this.markedForDeletion = true;
    }
  }

  getRect(): Rect {
    return {
      x: this.x - this.radius,
      y: this.y - this.radius + this.animOffset,
      width: this.radius * 2,
      height: this.radius * 2,
    };
  }
}
