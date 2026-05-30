class Esqueleto extends Enemy {
    constructor(scene, x, y, minX, maxX, player) {
        super(scene, x, y, 'esqueleto_idle', 45, 8, minX, maxX, player);

        // ── Valores sobreescritos ────────────────────────
        this.velocidad       = 45;
        this.RANGO_DETECCION = 400;
        this.KNOCKBACK_X     = 120;
        this.KNOCKBACK_Y     = -80;
        this.RANGO_LUNGE     = 0;
        // ────────────────────────────────────────────────

        // ── Ataque 1: Estocada ───────────────────────────
        this.haciendoAtaque1   = false;
        this.puedeAtaque1      = true;
        this.RANGO_ATAQUE1     = 120;
        this.VELOCIDAD_ATAQUE1 = 350;
        this.DANIO_ATAQUE1     = 3;
        this.COOLDOWN_ATAQUE1  = 2500;
        // ────────────────────────────────────────────────

        // ── Ataque 2: Giro ───────────────────────────────
        this.haciendoAtaque2  = false;
        this.puedeAtaque2     = true;
        this.RANGO_ATAQUE2    = 60;
        this.DANIO_ATAQUE2    = 6;
        this.COOLDOWN_ATAQUE2 = 4000;
        // ────────────────────────────────────────────────

        this.haciendoHurt = false;

        this.body.setSize(32, 56);
        this.body.setOffset(32, 8);
        this.setScale(2);

        this.animsAddEsqueleto();
    }

    // ── Animaciones ──────────────────────────────────────
    animsAddEsqueleto() {
        if (!this.scene.anims.exists('esqueleto_idle')) {
            this.scene.anims.create({
                key: 'esqueleto_idle',
                frames: this.scene.anims.generateFrameNumbers('esqueleto_idle', {
                    start: 0, end: 7
                }),
                frameRate: 8,
                repeat: -1
            });
        }

        if (!this.scene.anims.exists('esqueleto_walk')) {
            this.scene.anims.create({
                key: 'esqueleto_walk',
                frames: this.scene.anims.generateFrameNumbers('esqueleto_walk', {
                    start: 0, end: 9
                }),
                frameRate: 12,
                repeat: -1
            });
        }

        if (!this.scene.anims.exists('esqueleto_ataque1')) {
            this.scene.anims.create({
                key: 'esqueleto_ataque1',
                frames: this.scene.anims.generateFrameNumbers('esqueleto_ataque1', {
                    start: 0, end: 9
                }),
                frameRate: 15,
                repeat: 0
            });
        }

        if (!this.scene.anims.exists('esqueleto_ataque2')) {
            this.scene.anims.create({
                key: 'esqueleto_ataque2',
                frames: this.scene.anims.generateFrameNumbers('esqueleto_ataque2', {
                    start: 0, end: 8
                }),
                frameRate: 12,
                repeat: 0
            });
        }

        if (!this.scene.anims.exists('esqueleto_die')) {
            this.scene.anims.create({
                key: 'esqueleto_die',
                frames: this.scene.anims.generateFrameNumbers('esqueleto_die', {
                    start: 0, end: 12
                }),
                frameRate: 10,
                repeat: 0
            });
        }

        if (!this.scene.anims.exists('esqueleto_hurt')) {
            this.scene.anims.create({
                key: 'esqueleto_hurt',
                frames: this.scene.anims.generateFrameNumbers('esqueleto_hurt', {
                    start: 0, end: 4
                }),
                frameRate: 12,
                repeat: 0
            });
        }
    }
    // ────────────────────────────────────────────────────

    // ── Ataque 1: Estocada ───────────────────────────────
    ataque1() {
        if (!this.puedeAtaque1)      return;
        if (this.haciendoAtaque1)    return;
        if (this.haciendoAtaque2)    return;
        if (!this.body.blocked.down) return;

        const distanciaX = Math.abs(this.player.x - this.x);
        if (distanciaX > this.RANGO_ATAQUE1) return;

        this.puedeAtaque1    = false;
        this.haciendoAtaque1 = true;
        this.setVelocityX(0);

        const direccionX = this.player.x < this.x ? -1 : 1;
        this.setFlipX(direccionX < 0);
        this.play('esqueleto_ataque1', true);

        // Pausa de anticipación
        this.scene.time.delayedCall(300, () => {
            if (!this.active || !this.isLive) return;

            this.setVelocityX(this.VELOCIDAD_ATAQUE1 * direccionX);

            const distanciaActual = Phaser.Math.Distance.Between(
                this.x, this.y, this.player.x, this.player.y
            );
            if (distanciaActual <= this.RANGO_ATAQUE1 + 30) {
                this.player.damage(this.DANIO_ATAQUE1, this.x);
            }

            this.scene.time.delayedCall(250, () => {
                if (!this.active || !this.isLive) return;
                this.setVelocityX(0);
                this.haciendoAtaque1 = false;

                this.scene.time.delayedCall(this.COOLDOWN_ATAQUE1, () => {
                    this.puedeAtaque1 = true;
                });
            });
        });
    }
    // ────────────────────────────────────────────────────

    // ── Ataque 2: Giro ───────────────────────────────────
    ataque2() {
        if (!this.puedeAtaque2)      return;
        if (this.haciendoAtaque2)    return;
        if (this.haciendoAtaque1)    return;
        if (!this.body.blocked.down) return;

        const distancia = Phaser.Math.Distance.Between(
            this.x, this.y, this.player.x, this.player.y
        );
        if (distancia > this.RANGO_ATAQUE2) return;

        this.puedeAtaque2    = false;
        this.haciendoAtaque2 = true;
        this.setVelocityX(0);

        this.play('esqueleto_ataque2', true);

        this.scene.time.delayedCall(350, () => {
            if (!this.active || !this.isLive) return;

            const distanciaActual = Phaser.Math.Distance.Between(
                this.x, this.y, this.player.x, this.player.y
            );
            if (distanciaActual <= this.RANGO_ATAQUE2 + 20) {
                this.player.damage(this.DANIO_ATAQUE2, this.x);
            }
        });

        this.scene.time.delayedCall(700, () => {
            if (!this.active || !this.isLive) return;
            this.haciendoAtaque2 = false;

            this.scene.time.delayedCall(this.COOLDOWN_ATAQUE2, () => {
                this.puedeAtaque2 = true;
            });
        });
    }
    // ────────────────────────────────────────────────────

    // ── Sobreescribe damage ──────────────────────────────
    damage(danio = 3, fromX = null) {
        if (!this.canDamage) return;
        if (!this.isLive)    return;

        this.canDamage       = false;
        this.vida           -= danio;
        this.haciendoAtaque1 = false;
        this.haciendoAtaque2 = false;
        this.haciendoHurt    = true;

        this.play('esqueleto_hurt', true);
        this.once('animationcomplete-esqueleto_hurt', () => {
            this.haciendoHurt = false;
        });

        this.aplicarKnockback(fromX);

        this.scene.tweens.add({
            targets: this,
            alpha: { from: 1, to: 0.5 },
            duration: 10,
            repeat: 5,
            yoyo: true,
            ease: 'linear',
            onStart:    () => { this.setTint(0xff0000); },
            onRepeat:   () => {
                if (!this.active) return;
                this.tintTopLeft === 0xff0000 ? this.clearTint() : this.setTint(0xff0000);
            },
            onComplete: () => {
                if (this.active) { this.clearTint(); this.setAlpha(1); }
            }
        });

        this.scene.time.delayedCall(1000, () => {
            this.canDamage = true;
        });

        if (this.vida <= 0) this.morir();
    }
    // ────────────────────────────────────────────────────

    // ── Sobreescribe morir ───────────────────────────────
    morir() {
        if (!this.isLive) return;

        this.isLive = false;
        this.setVelocity(0, 0);
        this.body.enable = false;

        this.play('esqueleto_die', true);
        this.once('animationcomplete-esqueleto_die', () => {
            this.scene.time.delayedCall(300, () => {
                if (this.active) this.destroy();
            });
        });
    }
    // ────────────────────────────────────────────────────

    // ── Sobreescribe perseguirPlayer ─────────────────────
    perseguirPlayer() {
        if (this.haciendoAtaque1 || this.haciendoAtaque2 ||
            this.haciendoHurt    || this.recibiendoKnockback ||
            !this.body.blocked.down) return;

        this.ataque2();
        if (this.haciendoAtaque2) return;

        this.ataque1();
        if (this.haciendoAtaque1) return;

        const dx = this.player.x - this.x;
        this.setVelocityX(dx < 0 ? -this.velocidad : this.velocidad);
        this.setFlipX(dx < 0);
    }
    // ────────────────────────────────────────────────────

    // ── Sobreescribe animUpdate ──────────────────────────
    animUpdate() {
        if (this.haciendoHurt)    return;
        if (this.haciendoAtaque1) return;
        if (this.haciendoAtaque2) return;

        if (this.recibiendoKnockback) {
            if (this.anims.currentAnim?.key !== 'esqueleto_hurt') {
                this.play('esqueleto_hurt', true);
            }
            return;
        }

        if (Math.abs(this.body.velocity.x) > 5) {
            if (this.anims.currentAnim?.key !== 'esqueleto_walk') {
                this.play('esqueleto_walk', true);
            }
            return;
        }

        if (this.anims.currentAnim?.key !== 'esqueleto_idle') {
            this.play('esqueleto_idle', true);
        }
    }
    // ────────────────────────────────────────────────────
}