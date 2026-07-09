export class PowerupSystem {
  constructor(game) {
    this.game = game;
    this.powerups = [];
    this.spawnTimer = 0;
  }

  update(dt) {
    this.spawnTimer += dt;

    // svakih 12 sekundi
    if (this.spawnTimer > 12) {
      this.spawnTimer = 0;
      this.spawnPowerup();
    }

    // kretanje powerupova
    this.powerups.forEach(p => {
      p.y += p.speed * dt;
    });

    // ukloni mrtve
    this.powerups = this.powerups.filter(p => !p.dead);
  }

  spawnPowerup() {
    const types = ["F", "S", "B"];
    const type = types[Math.floor(Math.random() * types.length)];

    this.powerups.push({
      type,
      x: Math.random() * this.game.width,
      y: -20,
      speed: 60,
      dead: false
    });
  }

  // poziva se iz game.handleTap kad klikneš na powerup
  activate(type) {
    if (type === "F") this.freeze();
    if (type === "S") this.slow();
    if (type === "B") this.bomb();
  }

  // virusi su u VirusSystem.active
  getVirusList() {
    return this.game.viruses.active || [];
  }

  // FREEZE: koristi game.freezeTimer koji VirusSystem već poštuje
  freeze() {
    this.game.ui.showToast("Freeze!");
    this.game.freezeTimer = 3; // 3 sekunde zamrzavanja
  }

  // SLOW: koristi game.slowTimer + timeScale
  slow() {
    this.game.ui.showToast("Slow!");
    this.game.slowTimer = 4;   // 4 sekunde usporavanja
    this.game.timeScale = 0.4; // uspori sve kretanje virusa
  }

  // BOMB: ukloni sve viruse preko VirusSystem.removeVirus
  bomb() {
    this.game.ui.showToast("Bomb!");

    const list = [...this.getVirusList()];
    list.forEach(v => {
      this.game.viruses.removeVirus(v);
      this.game.particles.burst(v.x, v.y, v.color, 24 + v.maxHp * 3);
      this.game.score += v.score;
      const coinGain = (1 + Math.floor(v.maxHp / 2)) * this.game.coinBoost;
      this.game.coins += coinGain;
      this.game.combo = Math.min(20, this.game.combo + 1);
      this.game.comboTimer = Math.max(this.game.comboTimer, 1.2);
      this.game.addMissionProgress('viruses', 1);
      this.game.addMissionProgress('coins', coinGain);
      this.game.particles.addText(`+${v.score}`, v.x, v.y - 20, '#fff');
      this.game.audio.explode();
      this.game.checkAchievements();
      this.game.infection = Math.max(0, this.game.infection - 1.2 * v.maxHp);
    });
  }

  draw(ctx) {
    this.powerups.forEach(p => {
      ctx.save();
      ctx.fillStyle = "#29ffd7";
      ctx.beginPath();
      ctx.arc(p.x, p.y, 18, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = "#001";
      ctx.font = "bold 20px Segoe UI";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(p.type, p.x, p.y);
      ctx.restore();
    });
  }
}
