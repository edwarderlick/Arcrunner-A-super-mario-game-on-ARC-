import { Rect } from "../types";

export class Coin {
  x: number;
  y: number;
  radius: number = 10;
  isGold: boolean;
  markedForDeletion: boolean = false;
  animOffset: number = 0;

  constructor(x: number, y: number, isGold: boolean = false) {
    this.x = x;
    this.y = y;
    this.isGold = isGold;
  }

  update(scrollSpeed: number, time: number) {
    this.x -= scrollSpeed;
    this.animOffset = Math.sin(time / 200) * 5;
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
