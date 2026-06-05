import { CANVAS_WIDTH, CANVAS_HEIGHT } from "./constants";
import { Rect } from "../types";

export class Platform {
  x: number;
  y: number;
  width: number;
  height: number;
  markedForDeletion: boolean = false;

  constructor(x: number, y: number, width: number) {
    this.x = x;
    this.y = y;
    this.width = width;
    this.height = CANVAS_HEIGHT - y;
  }

  update(scrollSpeed: number) {
    this.x -= scrollSpeed;
    if (this.x + this.width < 0) {
      this.markedForDeletion = true;
    }
  }

  getRect(): Rect {
    return { x: this.x, y: this.y, width: this.width, height: this.height };
  }
}

export function generateInitialPlatforms(): Platform[] {
  return [new Platform(0, CANVAS_HEIGHT - 40, CANVAS_WIDTH + 200)];
}
