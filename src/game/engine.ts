import { Player } from "./player";
import { Platform, generateInitialPlatforms } from "./platform";
import { Coin } from "./coin";
import { Obstacle } from "./obstacle";
import { Powerup } from "./powerup";
import { Renderer } from "./renderer";
import { FloatingText } from "./floatingText";
import { Particle } from "./particle";
import { audio } from "./audio";
import {
  CANVAS_WIDTH,
  CANVAS_HEIGHT,
  SCROLL_ACCEL_PER_300,
  INITIAL_SCROLL_SPEED,
} from "./constants";
import { PowerupType } from "../types";

export class GameEngine {
  canvas: HTMLCanvasElement;
  ctx: CanvasRenderingContext2D;
  renderer: Renderer;

  player: Player;
  platforms: Platform[] = [];
  coins: Coin[] = [];
  obstacles: Obstacle[] = [];
  powerups: Powerup[] = [];
  floatingTexts: FloatingText[] = [];
  particles: Particle[] = [];

  score: number = 0;
  coinsCollected: number = 0;
  powerupsUsed: number = 0;
  durationSeconds: number = 0;

  scrollSpeed: number = INITIAL_SCROLL_SPEED;
  bgOffset: number = 0;

  isRunning: boolean = false;
  isGameOver: boolean = false;

  lastTime: number = 0;
  startTime: number = 0;
  spawnTimer: number = 0;
  accumulator: number = 0;
  animationId: number = 0;

  onGameOver?: (
    score: number,
    coins: number,
    duration: number,
    powerups: number
  ) => void;
  onHUDUpdate?: (
    score: number,
    lives: number,
    coins: number,
    speedTimer: number,
    starTimer: number
  ) => void;
  onLifeLost?: (livesRemaining: number, duration: number) => void;

  constructor(canvas: HTMLCanvasElement) {
    this.canvas = canvas;
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("Canvas 2D not supported");
    this.ctx = ctx;
    this.renderer = new Renderer(this.ctx);
    this.player = new Player();
    this.reset();
  }

  reset() {
    this.player.reset();
    this.platforms = generateInitialPlatforms();
    this.coins = [];
    this.obstacles = [];
    this.powerups = [];
    this.floatingTexts = [];
    this.particles = [];
    this.score = 0;
    this.coinsCollected = 0;
    this.powerupsUsed = 0;
    this.durationSeconds = 0;
    this.scrollSpeed = INITIAL_SCROLL_SPEED;
    this.accumulator = 0;
    this.bgOffset = 0;
    this.isRunning = false;
    this.isGameOver = false;
    this.lastTime = 0;
    this.spawnTimer = 0;
  }

  resume() {
    if (this.isRunning || this.isGameOver) return;
    audio.init();
    this.isRunning = true;
    this.lastTime = performance.now();
    this.animationId = requestAnimationFrame((t) => this.loop(t));
  }

  start() {
    if (this.isRunning) return;
    audio.init();
    this.reset();
    this.isRunning = true;
    this.startTime = performance.now();
    this.lastTime = performance.now();
    this.animationId = requestAnimationFrame((t) => this.loop(t));
  }

  stop() {
    this.isRunning = false;
    if (this.animationId) cancelAnimationFrame(this.animationId);
  }

  handleInput(action: "jump") {
    if (!this.isRunning || this.isGameOver) return;
    if (this.player.isGrounded) {
      this.player.jump();
      audio.playJump();
      // Jump particles
      for (let i = 0; i < 5; i++) {
        this.particles.push(
          new Particle(
            this.player.x + this.player.width / 2,
            this.player.y + this.player.height,
            "#FFF"
          )
        );
      }
    } else {
      if (this.player.jumpsLeft > 0) {
        audio.playJump();
      }
      this.player.jump();
    }
  }

  loop(timestamp: number) {
    if (!this.isRunning) return;

    const deltaMs = Math.min(timestamp - this.lastTime, 100); // cap dt at 100ms
    const timeMs = timestamp;
    this.lastTime = timestamp;
    this.durationSeconds = (timestamp - this.startTime) / 1000;
    this.renderer.time = timeMs;

    this.accumulator += deltaMs;
    const TIME_STEP = 1000 / 60; // Fixed 60 FPS update logic

    while (this.accumulator >= TIME_STEP) {
      this.update(TIME_STEP / 1000, timeMs);
      this.accumulator -= TIME_STEP;
    }

    this.draw();

    if (!this.isGameOver) {
      this.animationId = requestAnimationFrame((t) => this.loop(t));
    }
  }

  update(dt: number, timeMs: number) {
    if (this.player.state === "dead" && this.player.lives <= 0) {
      this.triggerGameOver();
      return;
    }

    // Wait to respawn
    if (
      this.player.state === "dead" &&
      this.player.y > this.canvas.height + 200
    ) {
      if (this.onLifeLost) {
        this.stop();
        this.onLifeLost(
          this.player.lives,
          Math.floor((performance.now() - this.startTime) / 1000)
        );
      }

      this.player.respawn();
      // Clear obstacles and coins so we don't spawn into danger
      this.coins = [];
      this.obstacles = [];
      this.powerups = [];
      // Reset platforms to give a safe starting ground
      this.platforms = [
        new Platform(
          this.player.x - 50,
          CANVAS_HEIGHT - 40,
          CANVAS_WIDTH + 200
        ),
      ];
      return; // wait to resume
    }

    const currentScrollSpeed =
      this.scrollSpeed * (this.player.speedTimer > 0 ? 1.5 : 1);
    const speedMultiplier = Math.floor(this.score / 300) * SCROLL_ACCEL_PER_300;
    this.scrollSpeed = INITIAL_SCROLL_SPEED + speedMultiplier;

    this.bgOffset -= currentScrollSpeed;
    this.player.update(dt, currentScrollSpeed);

    if (this.player.state !== "dead") {
      this.score +=
        currentScrollSpeed * 0.1 * (this.player.starTimer > 0 ? 2 : 1);
    }

    // Platform generation
    this.spawnTimer += dt * currentScrollSpeed * 60;
    if (this.spawnTimer > 150) {
      this.spawnTimer = 0;
      this.spawnWorld();
    }

    // Update and prune entities
    this.platforms.forEach((p) => p.update(currentScrollSpeed));
    this.coins.forEach((c) => c.update(currentScrollSpeed, timeMs));
    this.obstacles.forEach((o) => o.update(currentScrollSpeed, timeMs));
    this.powerups.forEach((p) => p.update(currentScrollSpeed, timeMs));
    this.floatingTexts.forEach((ft) => ft.update(currentScrollSpeed));
    this.particles.forEach((p) => p.update(currentScrollSpeed));

    this.platforms = this.platforms.filter((p) => !p.markedForDeletion);
    this.coins = this.coins.filter((c) => !c.markedForDeletion);
    this.obstacles = this.obstacles.filter((o) => !o.markedForDeletion);
    this.powerups = this.powerups.filter((p) => !p.markedForDeletion);
    this.floatingTexts = this.floatingTexts.filter(
      (ft) => !ft.markedForDeletion
    );
    this.particles = this.particles.filter((p) => !p.markedForDeletion);

    // Collisions
    if (this.player.state !== "dead") {
      this.checkCollisions();
    }

    if (this.onHUDUpdate) {
      this.onHUDUpdate(
        Math.floor(this.score),
        this.player.lives,
        this.coinsCollected,
        this.player.speedTimer,
        this.player.starTimer
      );
    }
  }

  spawnWorld() {
    const lastPlatform = this.platforms[this.platforms.length - 1];
    let nextX = CANVAS_WIDTH;
    if (lastPlatform) {
      const gap = Math.random() * 60 + 40 + Math.min(this.score / 20, 50); // Max gap ~150
      nextX = Math.max(CANVAS_WIDTH, lastPlatform.x + lastPlatform.width + gap);
    }

    const w = Math.random() * 200 + 100;
    const y = CANVAS_HEIGHT - 30 - Math.random() * 80;
    const p = new Platform(nextX, y, w);
    this.platforms.push(p);

    // Spawn coins
    if (Math.random() > 0.3) {
      for (let i = 0; i < 3; i++) {
        this.coins.push(
          new Coin(nextX + 30 + i * 30, y - 40, Math.random() > 0.9)
        );
      }
    }

    // Spawn obstacles: ensure they don't spawn continuously and get stuck under paths
    // Only spawn obstacles if the platform is wide enough
    if (w > 150) {
      if (Math.random() > 0.7 && this.score > 200) {
        this.obstacles.push(new Obstacle(nextX + w / 2, y - 30, "spike"));
      } else if (Math.random() > 0.8 && this.score > 500) {
        // Spawn bats significantly higher to avoid flying under platforms
        this.obstacles.push(
          new Obstacle(nextX + w + 30, y - 100 - Math.random() * 50, "bat")
        );
      }
    }

    // Spawn powerups
    if (Math.random() > 0.9) {
      const types: PowerupType[] = ["shield", "speed", "star", "heart"];
      const type = types[Math.floor(Math.random() * types.length)];
      this.powerups.push(new Powerup(nextX + w / 2, y - 100, type));
    }
  }

  checkCollisions() {
    let pRect = this.player.getRect();
    let pBot = pRect.y + pRect.height;
    let pRight = pRect.x + pRect.width;

    const prevBot = pBot - this.player.vy;
    // Platform collision
    this.player.isGrounded = false;
    for (const plat of this.platforms) {
      const platRect = plat.getRect();

      if (this.isIntersecting(pRect, platRect)) {
        // Check top collision: was previously above the platform
        if (this.player.vy >= 0 && prevBot <= platRect.y + 20) {
          this.player.isGrounded = true;
          this.player.jumpsLeft = 2; // reset double jump
          this.player.vy = 0;
          this.player.y = platRect.y - this.player.height;
          this.player.state = "run";
          pRect = this.player.getRect();
          pBot = pRect.y + pRect.height;
        }
        // Side/Bottom collision
        else if (pRect.y + pRect.height > platRect.y + 10) {
          // If hit below the top lip
          // Ensure we only push them left if they hit from the left side.
          if (pRight > platRect.x && pRect.x < platRect.x + 20) {
            this.player.x = platRect.x - this.player.width;
            pRect = this.player.getRect();
            pRight = pRect.x + pRect.width;
          }
        }
      }
    }

    if (this.player.x < -this.player.width) {
      this.player.die();
    }

    if (!this.player.isGrounded && this.player.state !== "dead") {
      this.player.state = "jump";
    }

    // Coin collection
    for (const c of this.coins) {
      if (!c.markedForDeletion && this.isIntersecting(pRect, c.getRect())) {
        c.markedForDeletion = true;
        audio.playCoin();
        this.coinsCollected += c.isGold ? 5 : 1;
        const scoreAdded =
          (c.isGold ? 50 : 10) * (this.player.starTimer > 0 ? 2 : 1);
        this.score += scoreAdded;
        this.floatingTexts.push(
          new FloatingText(
            c.x,
            c.y,
            `+${scoreAdded}`,
            c.isGold ? "#FFD700" : "#FFF"
          )
        );

        // Add particles
        for (let i = 0; i < 10; i++) {
          this.particles.push(
            new Particle(c.x, c.y, c.isGold ? "#FFD700" : "#FFF", true)
          );
        }
      }
    }

    // Obstacles
    for (const o of this.obstacles) {
      if (!o.markedForDeletion && this.isIntersecting(pRect, o.getRect())) {
        if (this.player.starTimer > 0 || this.player.invincibleTimer > 0) {
          o.markedForDeletion = true;
          audio.playHit();
          for (let i = 0; i < 15; i++) {
            this.particles.push(new Particle(o.x, o.y, "#555", true));
          }
          const scoreAdded = 200 * (this.player.starTimer > 0 ? 2 : 1);
          this.score += scoreAdded;
          this.floatingTexts.push(
            new FloatingText(o.x, o.y, `+${scoreAdded}`, "#FFF")
          );
        } else {
          audio.playHit();
          for (let i = 0; i < 30; i++) {
            this.particles.push(
              new Particle(
                this.player.x + this.player.width / 2,
                this.player.y + this.player.height / 2,
                "#FF0000",
                true
              )
            );
          }
          this.player.die();
          break; // Only die once per frame
        }
      }
    }

    // Powerups
    for (const pw of this.powerups) {
      if (!pw.markedForDeletion && this.isIntersecting(pRect, pw.getRect())) {
        pw.markedForDeletion = true;
        this.powerupsUsed++;
        audio.playPowerup();

        // Powerup particles
        for (let i = 0; i < 15; i++) {
          this.particles.push(new Particle(pw.x, pw.y, "#FFD700", true));
        }

        let textMsg = "+100";
        switch (pw.type) {
          case "shield":
            this.player.invincibleTimer = 5;
            textMsg = "SHIELD!";
            break;
          case "speed":
            this.player.speedTimer = 3;
            textMsg = "SPEED UP!";
            break;
          case "star":
            this.player.starTimer = 10;
            textMsg = "STAR POWER!";
            break;
          case "heart":
            this.player.lives = Math.min(5, this.player.lives + 1);
            textMsg = "1-UP!";
            break;
        }
        this.floatingTexts.push(
          new FloatingText(pw.x, pw.y - 20, textMsg, "#FFD700")
        );
      }
    }
  }

  isIntersecting(r1: import("../types").Rect, r2: import("../types").Rect) {
    return !(
      r2.x > r1.x + r1.width ||
      r2.x + r2.width < r1.x ||
      r2.y > r1.y + r1.height ||
      r2.y + r2.height < r1.y
    );
  }

  triggerGameOver() {
    this.isRunning = false;
    this.isGameOver = true;
    if (this.onGameOver) {
      this.onGameOver(
        Math.floor(this.score),
        this.coinsCollected,
        Math.floor(this.durationSeconds),
        this.powerupsUsed
      );
    }
  }

  draw() {
    this.renderer.clear();
    this.renderer.drawBackground(this.bgOffset, this.score);

    this.platforms.forEach((p) => this.renderer.drawPlatform(p));
    this.coins.forEach((c) => this.renderer.drawCoin(c));
    this.obstacles.forEach((o) => this.renderer.drawObstacle(o));
    this.powerups.forEach((p) => this.renderer.drawPowerup(p));

    this.renderer.drawPlayer(this.player, this.particles);
    this.renderer.drawFloatingTexts(this.floatingTexts);
    this.renderer.drawParticles(this.particles);
  }
}
