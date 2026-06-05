import { Player } from "./player";
import { Platform } from "./platform";
import { Coin } from "./coin";
import { Obstacle } from "./obstacle";
import { Powerup } from "./powerup";
import { FloatingText } from "./floatingText";
import { Particle } from "./particle";
import { CANVAS_WIDTH, CANVAS_HEIGHT } from "./constants";

export class Renderer {
  ctx: CanvasRenderingContext2D;
  time: number = 0;

  constructor(ctx: CanvasRenderingContext2D) {
    this.ctx = ctx;
  }

  clear() {
    this.ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);
  }

  drawBackground(bgOffset: number, score: number) {
    const cycle = (score % 5000) / 5000;

    // Sky gradient configs per time of day
    let skyTop: string, skyBot: string, starAlpha: number, fogColor: string;

    if (cycle < 0.25) {
      skyTop = "#0a3fa8"; skyBot = "#4a90d9"; starAlpha = 0; fogColor = "rgba(100,160,255,0.08)";
    } else if (cycle < 0.5) {
      skyTop = "#0a1d4a"; skyBot = "#e8651a"; starAlpha = 0.3; fogColor = "rgba(255,120,50,0.1)";
    } else if (cycle < 0.75) {
      skyTop = "#010510"; skyBot = "#0a1030"; starAlpha = 1; fogColor = "rgba(20,40,120,0.15)";
    } else {
      skyTop = "#d45b1a"; skyBot = "#7bbcf5"; starAlpha = 0.15; fogColor = "rgba(255,200,100,0.08)";
    }

    // Sky
    const skyGrad = this.ctx.createLinearGradient(0, 0, 0, CANVAS_HEIGHT);
    skyGrad.addColorStop(0, skyTop);
    skyGrad.addColorStop(1, skyBot);
    this.ctx.fillStyle = skyGrad;
    this.ctx.fillRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT);

    // Stars (night/dusk)
    if (starAlpha > 0) {
      for (let i = 0; i < 60; i++) {
        const sx = ((i * 137.5 + bgOffset * 0.02) % CANVAS_WIDTH + CANVAS_WIDTH) % CANVAS_WIDTH;
        const sy = (i * 53.7) % (CANVAS_HEIGHT * 0.6);
        const twinkle = 0.5 + 0.5 * Math.sin(this.time * 0.003 + i * 0.7);
        this.ctx.globalAlpha = starAlpha * twinkle;
        this.ctx.fillStyle = i % 5 === 0 ? "#00d4ff" : "#ffffff";
        const sz = i % 7 === 0 ? 2.5 : 1.5;
        this.ctx.fillRect(sx, sy, sz, sz);
      }
      this.ctx.globalAlpha = 1;
    }

    // Moon (night only)
    if (cycle > 0.5 && cycle < 0.75) {
      const mx = ((bgOffset * 0.01 + 650) % (CANVAS_WIDTH + 100) + CANVAS_WIDTH + 100) % (CANVAS_WIDTH + 100);
      this.ctx.save();
      this.ctx.shadowColor = "rgba(200,220,255,0.6)";
      this.ctx.shadowBlur = 30;
      this.ctx.fillStyle = "#e8eeff";
      this.ctx.beginPath();
      this.ctx.arc(mx, 60, 28, 0, Math.PI * 2);
      this.ctx.fill();
      // Crater details
      this.ctx.fillStyle = "rgba(180,200,240,0.5)";
      this.ctx.beginPath(); this.ctx.arc(mx + 8, 55, 6, 0, Math.PI * 2); this.ctx.fill();
      this.ctx.beginPath(); this.ctx.arc(mx - 8, 68, 4, 0, Math.PI * 2); this.ctx.fill();
      this.ctx.restore();
    }

    // Sun (day/sunrise/sunset)
    if (cycle < 0.45 || cycle > 0.8) {
      const sunX = ((bgOffset * 0.01 + 100) % (CANVAS_WIDTH + 100) + CANVAS_WIDTH + 100) % (CANVAS_WIDTH + 100);
      const sunY = cycle < 0.45 ? 60 : 80;
      const sunColor = cycle < 0.25 ? "#FFE566" : "#FF9933";
      this.ctx.save();
      this.ctx.shadowColor = sunColor;
      this.ctx.shadowBlur = 40;
      this.ctx.fillStyle = sunColor;
      this.ctx.beginPath();
      this.ctx.arc(sunX, sunY, 24, 0, Math.PI * 2);
      this.ctx.fill();
      this.ctx.restore();
    }

    // Far mountains (layer 1 — slowest parallax)
    const mtColor = cycle > 0.4 && cycle < 0.8 ? "#0d1b3e" : cycle < 0.25 ? "#2255aa" : "#6b3a1f";
    this.ctx.fillStyle = mtColor;
    for (let i = 0; i < 6; i++) {
      const mx = ((i * 280 - bgOffset * 0.08) % (CANVAS_WIDTH + 400) + CANVAS_WIDTH + 400) % (CANVAS_WIDTH + 400) - 200;
      const mh = 120 + (i % 3) * 40;
      this.ctx.beginPath();
      this.ctx.moveTo(mx, CANVAS_HEIGHT);
      this.ctx.lineTo(mx + 140, CANVAS_HEIGHT - mh);
      this.ctx.lineTo(mx + 280, CANVAS_HEIGHT);
      this.ctx.fill();
    }

    // Snow caps on mountains (day only)
    if (cycle < 0.4) {
      this.ctx.fillStyle = "rgba(255,255,255,0.7)";
      for (let i = 0; i < 6; i++) {
        const mx = ((i * 280 - bgOffset * 0.08) % (CANVAS_WIDTH + 400) + CANVAS_WIDTH + 400) % (CANVAS_WIDTH + 400) - 200;
        const mh = 120 + (i % 3) * 40;
        this.ctx.beginPath();
        this.ctx.moveTo(mx + 140, CANVAS_HEIGHT - mh);
        this.ctx.lineTo(mx + 115, CANVAS_HEIGHT - mh + 35);
        this.ctx.lineTo(mx + 165, CANVAS_HEIGHT - mh + 35);
        this.ctx.fill();
      }
    }

    // Mid-layer hills
    const hillColor = cycle > 0.4 && cycle < 0.8 ? "#0a2a10" : cycle > 0.8 ? "#2a5010" : "#1a7a20";
    this.ctx.fillStyle = hillColor;
    for (let i = 0; i < 5; i++) {
      const hx = ((i * 350 - bgOffset * 0.25) % (CANVAS_WIDTH + 350) + CANVAS_WIDTH + 350) % (CANVAS_WIDTH + 350) - 175;
      this.ctx.beginPath();
      this.ctx.moveTo(hx, CANVAS_HEIGHT);
      this.ctx.bezierCurveTo(hx + 60, CANVAS_HEIGHT - 90, hx + 120, CANVAS_HEIGHT - 90, hx + 175, CANVAS_HEIGHT);
      this.ctx.fill();
    }

    // Clouds (parallax layer 2)
    const cloudAlpha = cycle > 0.55 && cycle < 0.7 ? 0.15 : 0.92;
    const cloudColor = cycle < 0.5 ? "#ffffff" : cycle < 0.75 ? "#334466" : "#ffddbb";
    for (let i = 0; i < 6; i++) {
      const cx = ((i * 260 - bgOffset * 0.18) % (CANVAS_WIDTH + 220) + CANVAS_WIDTH + 220) % (CANVAS_WIDTH + 220) - 110;
      const cy = 30 + (i % 4) * 28;
      const cw = 70 + (i % 3) * 30;
      this.ctx.save();
      this.ctx.globalAlpha = cloudAlpha;
      this.ctx.fillStyle = cloudColor;
      // Pixel cloud blocks
      this.ctx.fillRect(cx, cy + 8, cw, 16);
      this.ctx.fillRect(cx + 8, cy, cw - 20, 28);
      this.ctx.fillRect(cx + 20, cy - 8, cw - 40, 24);
      this.ctx.restore();
    }

    // Atmospheric fog at horizon
    const fogGrad = this.ctx.createLinearGradient(0, CANVAS_HEIGHT - 120, 0, CANVAS_HEIGHT - 40);
    fogGrad.addColorStop(0, "transparent");
    fogGrad.addColorStop(1, fogColor);
    this.ctx.fillStyle = fogGrad;
    this.ctx.fillRect(0, CANVAS_HEIGHT - 120, CANVAS_WIDTH, 120);
  }

  drawPlatform(p: Platform) {
    const ctx = this.ctx;

    // Shadow under platform
    ctx.save();
    ctx.globalAlpha = 0.25;
    ctx.fillStyle = "#000";
    ctx.fillRect(p.x + 6, p.y + p.height + 2, p.width, 8);
    ctx.restore();

    // Dirt body with gradient
    const dirtGrad = ctx.createLinearGradient(0, p.y + 20, 0, p.y + p.height);
    dirtGrad.addColorStop(0, "#b84010");
    dirtGrad.addColorStop(1, "#7a2800");
    ctx.fillStyle = dirtGrad;
    ctx.fillRect(p.x, p.y + 20, p.width, p.height - 20);

    // Brick grid
    ctx.strokeStyle = "rgba(0,0,0,0.3)";
    ctx.lineWidth = 1.5;
    for (let row = 0; row * 18 < p.height - 20; row++) {
      const ry = p.y + 20 + row * 18;
      const offset = row % 2 === 0 ? 0 : 22;
      ctx.beginPath(); ctx.moveTo(p.x, ry); ctx.lineTo(p.x + p.width, ry); ctx.stroke();
      for (let bx = p.x - offset; bx < p.x + p.width; bx += 44) {
        ctx.beginPath(); ctx.moveTo(bx + offset, ry); ctx.lineTo(bx + offset, ry + 18); ctx.stroke();
      }
    }

    // Grass top — 3 layered strips
    ctx.fillStyle = "#00cc00";
    ctx.fillRect(p.x, p.y, p.width, 12);
    ctx.fillStyle = "#00aa00";
    ctx.fillRect(p.x, p.y + 12, p.width, 6);
    ctx.fillStyle = "#005500";
    ctx.fillRect(p.x, p.y + 18, p.width, 3);

    // Grass tufts on top
    ctx.fillStyle = "#00ee00";
    for (let tx = p.x + 8; tx < p.x + p.width - 10; tx += 20) {
      ctx.fillRect(tx, p.y - 3, 4, 5);
      ctx.fillRect(tx + 6, p.y - 5, 3, 7);
      ctx.fillRect(tx + 12, p.y - 2, 4, 4);
    }

    // Left/right edge highlight
    ctx.fillStyle = "rgba(255,255,255,0.15)";
    ctx.fillRect(p.x, p.y, 3, p.height);
  }

  drawPlayer(pl: Player, particles: Particle[]) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(Math.round(pl.x), Math.round(pl.y));

    // Speed trail
    if (pl.speedTimer > 0) {
      for (let t = 1; t <= 3; t++) {
        ctx.save();
        ctx.globalAlpha = 0.15 * (4 - t);
        ctx.translate(-t * 8, 0);
        this._drawMarioBody(ctx, pl, "#FFD700", "#FFD700", "#FFD700");
        ctx.restore();
      }
    }

    // Death spin
    if (pl.state === "dead") {
      ctx.translate(pl.width / 2, pl.height / 2);
      ctx.rotate(this.time * 0.08);
      ctx.translate(-pl.width / 2, -pl.height / 2);
    }

    // Shield glow
    if (pl.invincibleTimer > 0) {
      const pulse = 0.5 + 0.5 * Math.sin(this.time * 0.1);
      ctx.save();
      ctx.shadowColor = "#00d4ff";
      ctx.shadowBlur = 20 + pulse * 10;
      ctx.strokeStyle = `rgba(0,212,255,${0.4 + pulse * 0.4})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.ellipse(pl.width / 2, pl.height / 2, pl.width / 2 + 6, pl.height / 2 + 6, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Hat/body colors
    let hatColor = "#CC0000";
    let shirtColor = "#CC0000";
    let overallsColor = "#1a1aCC";

    if (pl.starTimer > 0) {
      const hue = (this.time * 2) % 360;
      hatColor = `hsl(${hue},100%,50%)`;
      shirtColor = `hsl(${(hue + 80) % 360},100%,55%)`;
      overallsColor = `hsl(${(hue + 160) % 360},100%,45%)`;
      // Rainbow glow
      ctx.shadowColor = `hsl(${hue},100%,60%)`;
      ctx.shadowBlur = 16;
    }

    this._drawMarioBody(ctx, pl, hatColor, shirtColor, overallsColor);

    // X eyes when dead
    if (pl.state === "dead") {
      ctx.fillStyle = "#fff";
      ctx.font = "bold 10px monospace";
      ctx.textAlign = "center";
      ctx.fillText("X_X", pl.width / 2, pl.height / 2 + 3);
    }

    ctx.restore();
  }

  _drawMarioBody(
    ctx: CanvasRenderingContext2D,
    pl: Player,
    hatColor: string,
    shirtColor: string,
    overallsColor: string
  ) {
    const w = pl.width;
    const h = pl.height;
    const leg = Math.sin(pl.animFrame * 0.3) * 5;

    // Shadow beneath player
    ctx.save();
    ctx.globalAlpha = 0.2;
    ctx.fillStyle = "#000";
    ctx.beginPath();
    ctx.ellipse(w / 2, h + 2, w / 2, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // === LEGS & SHOES ===
    ctx.fillStyle = "#330000"; // dark shoe
    if (pl.state !== "dead") {
      // Left leg
      ctx.fillRect(4, h - 10, 9, 10 + (pl.isGrounded ? leg : 0));
      // Right leg
      ctx.fillRect(w - 13, h - 10, 9, 10 - (pl.isGrounded ? leg : 0));
      // Shoe tips
      ctx.fillStyle = "#220000";
      ctx.fillRect(2, h - 2, 11, 4);
      ctx.fillRect(w - 13, h - 2, 11, 4);
    }

    // === OVERALLS ===
    ctx.fillStyle = overallsColor;
    ctx.fillRect(3, h / 2 + 2, w - 6, h / 2 - 12);
    // Suspenders
    ctx.fillStyle = overallsColor;
    ctx.fillRect(5, h / 3, 4, h / 4);
    ctx.fillRect(w - 9, h / 3, 4, h / 4);
    // Buckles
    ctx.fillStyle = "#FFD700";
    ctx.fillRect(5, h / 3, 4, 3);
    ctx.fillRect(w - 9, h / 3, 4, 3);

    // === SHIRT ===
    ctx.fillStyle = shirtColor;
    ctx.fillRect(0, h / 3, w, h / 4 + 2);

    // === NECK ===
    ctx.fillStyle = "#FDBCB4";
    ctx.fillRect(w / 2 - 3, h / 4 + 2, 6, 5);

    // === FACE ===
    ctx.fillStyle = "#FDBCB4";
    ctx.fillRect(4, 8, w - 8, h / 3 - 4);
    // Ear
    ctx.fillRect(2, 12, 4, 5);
    ctx.fillRect(w - 6, 12, 4, 5);

    // Nose
    ctx.fillStyle = "#e8998a";
    ctx.fillRect(w / 2 + 3, 14, 5, 4);

    // Eyes
    ctx.fillStyle = "#000";
    ctx.fillRect(7, 11, 4, 5);
    ctx.fillRect(w - 11, 11, 4, 5);
    // Eye whites
    ctx.fillStyle = "#fff";
    ctx.fillRect(8, 12, 2, 2);
    ctx.fillRect(w - 10, 12, 2, 2);

    // Mustache
    ctx.fillStyle = "#3d1c02";
    ctx.fillRect(6, 18, 7, 3);
    ctx.fillRect(w / 2, 18, 7, 3);
    ctx.fillRect(5, 20, 5, 2);
    ctx.fillRect(w / 2 + 2, 20, 5, 2);

    // === HAT ===
    ctx.fillStyle = hatColor;
    // Brim
    ctx.fillRect(0, 8, w + 2, 4);
    // Top
    ctx.fillRect(4, 0, w - 8, 10);
    // Rim highlight
    ctx.fillStyle = "rgba(255,255,255,0.2)";
    ctx.fillRect(4, 0, w - 8, 2);
    // Arc logo on hat
    ctx.fillStyle = "rgba(255,255,255,0.9)";
    ctx.font = "bold 7px monospace";
    ctx.textAlign = "center";
    ctx.fillText("A", w / 2, 7);

    // Jumping tilt
    if (!pl.isGrounded && pl.state !== "dead") {
      // Arms raised
      ctx.fillStyle = shirtColor;
      ctx.fillRect(-4, h / 3 - 4, 6, h / 4 + 2);
      ctx.fillRect(w - 2, h / 3 - 4, 6, h / 4 + 2);
    } else {
      // Arms normal
      ctx.fillStyle = shirtColor;
      ctx.fillRect(-3, h / 3 + 2, 5, h / 4 - 2);
      ctx.fillRect(w - 2, h / 3 + 2, 5, h / 4 - 2);
    }
  }

  drawCoin(c: Coin) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(Math.round(c.x), Math.round(c.y + c.animOffset));

    const glow = c.isGold ? "#FFD700" : "#FFAA00";
    const pulse = 0.6 + 0.4 * Math.sin(this.time * 0.005 + c.x);

    ctx.shadowColor = glow;
    ctx.shadowBlur = c.isGold ? 18 * pulse : 10;

    // Outer ring
    ctx.fillStyle = c.isGold ? "#FFD700" : "#FFC200";
    ctx.beginPath();
    ctx.arc(0, 0, c.radius, 0, Math.PI * 2);
    ctx.fill();

    // Inner shine
    ctx.fillStyle = c.isGold ? "#FFF8A0" : "#FFE566";
    ctx.beginPath();
    ctx.arc(-2, -2, c.radius * 0.55, 0, Math.PI * 2);
    ctx.fill();

    // Dollar sign
    ctx.fillStyle = c.isGold ? "#996600" : "#885500";
    ctx.font = `bold ${Math.round(c.radius)}px monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("$", 0, 1);

    // Rim
    ctx.strokeStyle = c.isGold ? "#AA8800" : "#996600";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, c.radius, 0, Math.PI * 2);
    ctx.stroke();

    ctx.restore();
  }

  drawObstacle(o: Obstacle) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(Math.round(o.x), Math.round(o.y));

    if (o.type === "spike") {
      // === GOOMBA ===
      const walk = Math.sin(this.time * 0.06) * 2;

      // Shadow
      ctx.globalAlpha = 0.2;
      ctx.fillStyle = "#000";
      ctx.beginPath();
      ctx.ellipse(o.width / 2, o.height + 2, o.width / 2, 4, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalAlpha = 1;

      // Feet
      ctx.fillStyle = "#330000";
      ctx.fillRect(2 + walk, o.height - 4, 10, 6);
      ctx.fillRect(o.width - 12 - walk, o.height - 4, 10, 6);

      // Body gradient
      const bodyGrad = ctx.createRadialGradient(o.width / 2, o.height / 2, 2, o.width / 2, o.height / 2, o.width / 2);
      bodyGrad.addColorStop(0, "#c05800");
      bodyGrad.addColorStop(1, "#7a2800");
      ctx.fillStyle = bodyGrad;
      ctx.beginPath();
      ctx.ellipse(o.width / 2, o.height / 2 + 4, o.width / 2, o.height / 2 - 2, 0, 0, Math.PI * 2);
      ctx.fill();

      // Head
      ctx.fillStyle = "#b04a00";
      ctx.beginPath();
      ctx.ellipse(o.width / 2, o.height / 4 + 2, o.width / 2 + 2, o.height / 3, 0, 0, Math.PI * 2);
      ctx.fill();

      // Eyebrows (angry)
      ctx.fillStyle = "#1a0000";
      ctx.save();
      ctx.translate(o.width / 2 - 8, o.height / 4);
      ctx.rotate(-0.3); ctx.fillRect(0, 0, 8, 3); ctx.restore();
      ctx.save();
      ctx.translate(o.width / 2 + 2, o.height / 4);
      ctx.rotate(0.3); ctx.fillRect(0, 0, 8, 3); ctx.restore();

      // Eyes
      ctx.fillStyle = "#fff";
      ctx.beginPath(); ctx.arc(o.width / 2 - 6, o.height / 4 + 6, 5, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(o.width / 2 + 6, o.height / 4 + 6, 5, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#000";
      ctx.beginPath(); ctx.arc(o.width / 2 - 5, o.height / 4 + 7, 3, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(o.width / 2 + 7, o.height / 4 + 7, 3, 0, Math.PI * 2); ctx.fill();

      // Teeth
      ctx.fillStyle = "#fff";
      ctx.fillRect(o.width / 2 - 6, o.height / 2 + 2, 5, 4);
      ctx.fillRect(o.width / 2 + 2, o.height / 2 + 2, 5, 4);

    } else if (o.type === "bat") {
      // === BULLET BILL ===
      const t = this.time * 0.003;

      ctx.shadowColor = "#FF4400";
      ctx.shadowBlur = 12;

      // Body
      const grad = ctx.createLinearGradient(0, 0, 0, o.height);
      grad.addColorStop(0, "#555");
      grad.addColorStop(0.5, "#222");
      grad.addColorStop(1, "#111");
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.roundRect(0, 2, o.width - 8, o.height - 4, 4);
      ctx.fill();

      // Tip cap
      ctx.fillStyle = "#111";
      ctx.beginPath();
      ctx.arc(o.width - 6, o.height / 2, o.height / 2 - 2, -Math.PI / 2, Math.PI / 2);
      ctx.fill();

      // Glint
      ctx.fillStyle = "rgba(255,255,255,0.15)";
      ctx.fillRect(4, 4, o.width - 20, 4);

      // Eye
      ctx.fillStyle = "#fff";
      ctx.fillRect(o.width - 22, o.height / 2 - 5, 8, 6);
      ctx.fillStyle = "#000";
      ctx.fillRect(o.width - 20, o.height / 2 - 3, 4, 4);

      // Mouth
      ctx.fillStyle = "#fff";
      ctx.fillRect(8, o.height - 8, 14, 3);
      ctx.fillStyle = "#000";
      ctx.fillRect(10, o.height - 8, 3, 3);
      ctx.fillRect(16, o.height - 8, 3, 3);

      // Exhaust fire trail
      for (let f = 0; f < 4; f++) {
        const fw = 6 + Math.random() * 6;
        const fy = o.height / 2 - fw / 2 + Math.sin(t + f) * 3;
        const alpha = 0.6 - f * 0.13;
        ctx.globalAlpha = alpha;
        ctx.fillStyle = f < 2 ? "#FF6600" : "#FF2200";
        ctx.fillRect(-fw - f * 5, fy, fw, fw);
      }
      ctx.globalAlpha = 1;
    }

    ctx.restore();
  }

  drawPowerup(p: Powerup) {
    const ctx = this.ctx;
    ctx.save();
    ctx.translate(Math.round(p.x), Math.round(p.y + p.animOffset));

    const pulse = 0.7 + 0.3 * Math.sin(this.time * 0.007 + p.x);

    let capColor = "#fff", spotColor = "#fff", stemColor = "#fff", glowColor = "#fff", label = "";
    switch (p.type) {
      case "shield":
        capColor = "#00aaff"; spotColor = "#ffffff"; stemColor = "#ddeeFF"; glowColor = "#00d4ff"; label = "S"; break;
      case "speed":
        capColor = "#FFD700"; spotColor = "#fff8cc"; stemColor = "#fff8aa"; glowColor = "#FFD700"; label = "⚡"; break;
      case "star":
        capColor = "#ff88ff"; spotColor = "#ffccff"; stemColor = "#ffddff"; glowColor = "#ff44ff"; label = "★"; break;
      case "heart":
        capColor = "#FF2D78"; spotColor = "#ffaacc"; stemColor = "#ffccdd"; glowColor = "#FF2D78"; label = "♥"; break;
    }

    ctx.shadowColor = glowColor;
    ctx.shadowBlur = 18 * pulse;

    // Stem
    ctx.fillStyle = stemColor;
    ctx.fillRect(-p.radius / 2, 0, p.radius, p.radius + 2);

    // Cap
    ctx.fillStyle = capColor;
    ctx.beginPath();
    ctx.arc(0, 0, p.radius, Math.PI, 0, false);
    ctx.fill();

    // Spots
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.beginPath(); ctx.arc(-p.radius * 0.38, -p.radius * 0.35, p.radius * 0.18, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(p.radius * 0.32, -p.radius * 0.45, p.radius * 0.14, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(0, -p.radius * 0.6, p.radius * 0.12, 0, Math.PI * 2); ctx.fill();

    // Label
    ctx.fillStyle = "#fff";
    ctx.font = `bold ${Math.round(p.radius * 0.85)}px monospace`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, 0, p.radius * 0.5);

    ctx.restore();
  }

  drawFloatingTexts(texts: FloatingText[]) {
    texts.forEach((ft) => {
      this.ctx.save();
      const alpha = Math.max(0, ft.life / 40);
      this.ctx.globalAlpha = alpha;
      this.ctx.shadowColor = ft.color;
      this.ctx.shadowBlur = 8;
      this.ctx.fillStyle = ft.color;
      this.ctx.strokeStyle = "#000";
      this.ctx.lineWidth = 3;
      this.ctx.font = 'bold 11px "Press Start 2P"';
      this.ctx.textAlign = "center";
      this.ctx.strokeText(ft.text, ft.x, ft.y);
      this.ctx.fillText(ft.text, ft.x, ft.y);
      this.ctx.restore();
    });
  }

  drawParticles(particles: Particle[]) {
    particles.forEach((p) => {
      this.ctx.save();
      const alpha = Math.max(0, p.life / p.maxLife);
      this.ctx.globalAlpha = alpha;
      this.ctx.shadowColor = p.color;
      this.ctx.shadowBlur = 6;
      this.ctx.fillStyle = p.color;
      this.ctx.translate(p.x, p.y);
      this.ctx.rotate(p.life * 0.1);
      this.ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
      this.ctx.restore();
    });
  }
}