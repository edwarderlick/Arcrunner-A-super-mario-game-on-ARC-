import {
  CANVAS_HEIGHT,
  GRAVITY,
  JUMP_FORCE,
  PLAYER_START_X,
  PLAYER_SIZE,
} from "./constants";
import { Rect } from "../types";

export class Player {
  x: number = PLAYER_START_X;
  y: number = 200;
  width: number = PLAYER_SIZE;
  height: number = PLAYER_SIZE;
  vy: number = 0;
  isGrounded: boolean = false;
  jumpsLeft: number = 2; // double jump
  state: "idle" | "run" | "jump" | "dead" = "run";
  lives: number = 3;
  animFrame: number = 0;

  // Powerup active states
  invincibleTimer: number = 0;
  speedTimer: number = 0;
  starTimer: number = 0;

  constructor() {
    this.reset();
  }

  reset() {
    this.x = PLAYER_START_X;
    this.y = 200;
    this.vy = 0;
    this.isGrounded = false;
    this.jumpsLeft = 2;
    this.state = "run";
    this.lives = 3;
    this.invincibleTimer = 0;
    this.speedTimer = 0;
    this.starTimer = 0;
  }

  jump() {
    if (this.state === "dead") return;
    if (this.jumpsLeft > 0) {
      this.vy = JUMP_FORCE;
      this.isGrounded = false;
      this.jumpsLeft--;
      this.state = "jump";
    }
  }

  update(deltaTime: number, scrollSpeed: number) {
    if (this.state === "dead") {
      this.vy += GRAVITY;
      this.y += this.vy;
      return;
    }

    if (this.x < PLAYER_START_X) {
      this.x += scrollSpeed * 0.5 * deltaTime * 60; // catch up slightly
      if (this.x > PLAYER_START_X) this.x = PLAYER_START_X;
    }

    this.vy += GRAVITY;
    this.y += this.vy;

    // Powerup tick
    if (this.invincibleTimer > 0) this.invincibleTimer -= deltaTime;
    if (this.speedTimer > 0) this.speedTimer -= deltaTime;
    if (this.starTimer > 0) this.starTimer -= deltaTime;

    // Anim frame
    this.animFrame += scrollSpeed * deltaTime * 0.1;

    // Death by falling
    if (this.y > CANVAS_HEIGHT + 100) {
      this.die();
    }
  }

  getRect(): Rect {
    return { x: this.x, y: this.y, width: this.width, height: this.height };
  }

  die() {
    this.state = "dead";
    this.vy = -10; // bounce up
    this.lives--;
  }

  respawn() {
    if (this.lives > 0) {
      this.x = PLAYER_START_X;
      this.y = 100;
      this.vy = 0;
      this.state = "jump";
      this.invincibleTimer = 3; // 3 sec invuln
    }
  }
}
