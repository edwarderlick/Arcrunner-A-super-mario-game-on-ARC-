import { Rect } from "../types";

export type ObstacleType = "spike" | "bat";

export class Obstacle {
  x: number;
  y: number;
  width: number = 30;
  height: number = 30;
  type: ObstacleType;
  markedForDeletion: boolean = false;
  startY: number;

  constructor(x: number, y: number, type: ObstacleType) {
    this.x = x;
    this.y = y;
    this.type = type;
    this.startY = y;
  }

  update(scrollSpeed: number, time: number) {
    this.x -= scrollSpeed;
    if (this.type === "bat") {
      this.y = this.startY + Math.sin(time / 300) * 50;
    }
    if (this.x + this.width < 0) {
      this.markedForDeletion = true;
    }
  }

  getRect(): Rect {
    return { x: this.x, y: this.y, width: this.width, height: this.height };
  }
}
