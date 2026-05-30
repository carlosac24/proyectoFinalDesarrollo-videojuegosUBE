class Enemy extends Phaser.Physics.Arcade.Sprite {

    constructor(
        scene,
        x,
        y,
        textura,
        velocidad = 60,
        vida = 3,
        minX = 0,
        maxX = 500,
        player
    ) {

        super(scene, x, y, textura);

        // ─────────────────────────────────────────────
        // PHASER
        // ─────────────────────────────────────────────
        scene.add.existing(this);
        scene.physics.add.existing(this);

        this.scene = scene;

        // ─────────────────────────────────────────────
        // STATS
        // ─────────────────────────────────────────────
        this.vida      = vida;
        this.maxVida   = vida;

        this.isLive    = true;
        this.canDamage = true;

        // ─────────────────────────────────────────────
        // MOVIMIENTO
        // ─────────────────────────────────────────────
        this.textura   = textura;
        this.velocidad = velocidad;

        this.player    = player;

        this.minX      = minX;
        this.maxX      = maxX;

        this.direccion = 1;

        // ─────────────────────────────────────────────
        // FÍSICAS
        // ─────────────────────────────────────────────
        this.setScale(2);

        this.body.setSize(14, 13);
        this.body.setOffset(5, 10);

        this.setCollideWorldBounds(true);

        // ─────────────────────────────────────────────
        // DETECCIÓN
        // ─────────────────────────────────────────────
        this.detectaPlayer   = false;

        this.RANGO_DETECCION = 260;

        // ─────────────────────────────────────────────
        // KNOCKBACK
        // ─────────────────────────────────────────────
        this.recibiendoKnockback = false;

        this.KNOCKBACK_X = 180;
        this.KNOCKBACK_Y = -100;

        // ─────────────────────────────────────────────
        // LUNGE
        // ─────────────────────────────────────────────
        this.haciendoLunge   = false;
        this.preparandoLunge = false;

        this.puedeLunge = true;

        this.RANGO_LUNGE     = 160;
        this.VELOCIDAD_LUNGE = 260;
        this.FUERZA_SALTO    = -180;

        this.COOLDOWN_LUNGE  = 2200;

        // ─────────────────────────────────────────────
        // DEBUG VIDA
        // ─────────────────────────────────────────────
        this.txtVida = scene.add.text(
            this.x,
            this.y - 30,
            `HP ${this.vida}`,
            {
                fontSize: '12px',
                fill: '#ff4444',
                stroke: '#000000',
                strokeThickness: 3
            }
        )
        .setOrigin(0.5)
        .setDepth(999);

        // ─────────────────────────────────────────────
        // ANIMACIONES
        // ─────────────────────────────────────────────
        this.animsAdd();

        this.play('enemy_idle');
    }

    // ─────────────────────────────────────────────
    // DETECTAR PLAYER
    // ─────────────────────────────────────────────
    detectarPlayer() {

        if (!this.player) {

            this.detectaPlayer = false;

            return;
        }

        if (!this.player.isLive) {

            this.detectaPlayer = false;

            return;
        }

        const distancia = Phaser.Math.Distance.Between(

            this.x,
            this.y,

            this.player.x,
            this.player.y
        );

        this.detectaPlayer =
            distancia <= this.RANGO_DETECCION;
    }

    // ─────────────────────────────────────────────
    // LUNGE
    // ─────────────────────────────────────────────
    lunge() {

        if (!this.puedeLunge) return;

        if (this.haciendoLunge) return;

        if (this.preparandoLunge) return;

        if (this.recibiendoKnockback) return;

        if (!this.body.blocked.down) return;

        const distanciaX =
            Math.abs(this.player.x - this.x);

        if (distanciaX > this.RANGO_LUNGE) return;

        // ─────────────────────────────────
        // INICIO
        // ─────────────────────────────────
        this.puedeLunge      = false;

        this.preparandoLunge = true;

        this.setVelocityX(0);

        const dir =
            this.player.x < this.x ? -1 : 1;

        this.setFlipX(dir < 0);

        this.play('enemy_prepare', true);

        // ─────────────────────────────────
        // PREPARACIÓN
        // ─────────────────────────────────
        this.scene.time.delayedCall(450, () => {

            if (!this.active) return;

            if (!this.isLive) return;

            this.preparandoLunge = false;

            this.haciendoLunge = true;

            // SALTO + DASH
            this.setVelocity(
                this.VELOCIDAD_LUNGE * dir,
                this.FUERZA_SALTO
            );

            this.play('enemy_lunge', true);

            // EFECTO
            this.scene.tweens.add({

                targets: this,

                scaleX: {
                    from: 2.3,
                    to: 2
                },

                scaleY: {
                    from: 1.6,
                    to: 2
                },

                duration: 120,

                ease: 'Power2'
            });

            // TERMINAR
            this.scene.time.delayedCall(700, () => {

                if (!this.active) return;

                this.finalizarLunge();
            });
        });
    }

    // ─────────────────────────────────────────────
    // FINALIZAR LUNGE
    // ─────────────────────────────────────────────
    finalizarLunge() {

        this.haciendoLunge = false;

        this.setVelocityX(0);

        this.scene.time.delayedCall(
            this.COOLDOWN_LUNGE,
            () => {

                if (!this.active) return;

                this.puedeLunge = true;
            }
        );
    }

    // ─────────────────────────────────────────────
    // SEGUIR PLAYER
    // ─────────────────────────────────────────────
    perseguirPlayer() {

        if (this.haciendoLunge) return;

        if (this.preparandoLunge) return;

        if (this.recibiendoKnockback) return;

        // Intentar lunge
        this.lunge();

        // Si está haciendo lunge, salir
        if (this.haciendoLunge) return;

        if (this.preparandoLunge) return;

        // ─────────────────────────────────
        // MOVIMIENTO NORMAL
        // ─────────────────────────────────
        const dx =
            this.player.x - this.x;

        // MUY IMPORTANTE:
        // SI ESTÁ CERCA, SE DETIENE
        if (Math.abs(dx) < 10) {

            this.setVelocityX(0);

            return;
        }

        const dir = dx < 0 ? -1 : 1;

        this.setVelocityX(
            dir * this.velocidad
        );

        this.setFlipX(dir < 0);
    }

    // ─────────────────────────────────────────────
    // PATRULLAR
    // ─────────────────────────────────────────────
    patrullar() {

        if (this.haciendoLunge) return;

        if (this.preparandoLunge) return;

        if (this.recibiendoKnockback) return;

        this.setVelocityX(
            this.velocidad * this.direccion
        );

        // DERECHA
        if (this.x >= this.maxX) {

            this.direccion = -1;

            this.setFlipX(true);
        }

        // IZQUIERDA
        if (this.x <= this.minX) {

            this.direccion = 1;

            this.setFlipX(false);
        }
    }

    // ─────────────────────────────────────────────
    // DAMAGE
    // ─────────────────────────────────────────────
    damage(danio = 1, fromX = null) {

        if (!this.canDamage) return;

        if (!this.isLive) return;

        // ─────────────────────────────────
        // DAÑO
        // ─────────────────────────────────
        this.canDamage = false;

        this.vida -= danio;

        console.log('Enemy HP:', this.vida);

        // ACTUALIZAR TEXTO
        if (this.txtVida) {

            this.txtVida.setText(`HP ${this.vida}`);
        }

        // ─────────────────────────────────
        // CANCELAR LUNGE
        // ─────────────────────────────────
        this.haciendoLunge   = false;
        this.preparandoLunge = false;

        // ─────────────────────────────────
        // KNOCKBACK
        // ─────────────────────────────────
        this.aplicarKnockback(fromX);

        // ─────────────────────────────────
        // FLASH
        // ─────────────────────────────────
        this.scene.tweens.add({

            targets: this,

            alpha: {
                from: 1,
                to: 0.3
            },

            duration: 80,

            repeat: 3,

            yoyo: true,

            onStart: () => {

                this.setTint(0xff0000);
            },

            onComplete: () => {

                if (!this.active) return;

                this.clearTint();

                this.setAlpha(1);
            }
        });

        // ─────────────────────────────────
        // MORIR
        // ─────────────────────────────────
        if (this.vida <= 0) {

            this.morir();

            return;
        }

        // ─────────────────────────────────
        // I-FRAMES
        // ─────────────────────────────────
        this.scene.time.delayedCall(350, () => {

            if (!this.active) return;

            this.canDamage = true;
        });
    }

    // ─────────────────────────────────────────────
    // MORIR
    // ─────────────────────────────────────────────
    morir() {

        if (!this.isLive) return;

        this.isLive = false;

        this.canDamage = false;

        this.setVelocity(0);

        this.body.enable = false;

        if (this.txtVida) {

            this.txtVida.destroy();
        }

        this.play('enemy_die', true);

        this.once(
            'animationcomplete-enemy_die',
            () => {

                if (!this.active) return;

                this.destroy();
            }
        );
    }

    // ─────────────────────────────────────────────
    // KNOCKBACK
    // ─────────────────────────────────────────────
    aplicarKnockback(fromX) {

        if (fromX === null) return;

        const dir =
            this.x < fromX ? 1 : -1;

        this.recibiendoKnockback = true;

        this.setVelocityX(
            dir * this.KNOCKBACK_X
        );

        this.setVelocityY(
            this.KNOCKBACK_Y
        );

        this.scene.time.delayedCall(250, () => {

            if (!this.active) return;

            this.recibiendoKnockback = false;
        });
    }

    // ─────────────────────────────────────────────
    // ANIMACIONES
    // ─────────────────────────────────────────────
    animsAdd() {

        // IDLE
        if (!this.scene.anims.exists('enemy_idle')) {

            this.scene.anims.create({

                key: 'enemy_idle',

                frames:
                    this.scene.anims.generateFrameNumbers(
                        this.textura,
                        {
                            start: 0,
                            end: 3
                        }
                    ),

                frameRate: 6,

                repeat: -1
            });
        }

        // PREPARE
        if (!this.scene.anims.exists('enemy_prepare')) {

            this.scene.anims.create({

                key: 'enemy_prepare',

                frames:
                    this.scene.anims.generateFrameNumbers(
                        this.textura,
                        {
                            start: 2,
                            end: 0
                        }
                    ),

                frameRate: 5,

                repeat: -1
            });
        }

        // LUNGE
        if (!this.scene.anims.exists('enemy_lunge')) {

            this.scene.anims.create({

                key: 'enemy_lunge',

                frames:
                    this.scene.anims.generateFrameNumbers(
                        this.textura,
                        {
                            start: 4,
                            end: 9
                        }
                    ),

                frameRate: 12,

                repeat: 0
            });
        }

        // DIE
        if (!this.scene.anims.exists('enemy_die')) {

            this.scene.anims.create({

                key: 'enemy_die',

                frames:
                    this.scene.anims.generateFrameNumbers(
                        this.textura,
                        {
                            start: 10,
                            end: 10
                        }
                    ),

                frameRate: 1,

                repeat: 0
            });
        }
    }

    // ─────────────────────────────────────────────
    // UPDATE ANIM
    // ─────────────────────────────────────────────
    animUpdate() {

        if (!this.active) return;

        if (!this.isLive) return;

        // PREPARE
        if (this.preparandoLunge) {

            if (
                this.anims.currentAnim?.key !==
                'enemy_prepare'
            ) {

                this.play('enemy_prepare', true);
            }

            return;
        }

        // LUNGE
        if (this.haciendoLunge) {

            if (
                this.anims.currentAnim?.key !==
                'enemy_lunge'
            ) {

                this.play('enemy_lunge', true);
            }

            return;
        }

        // IDLE
        if (
            this.anims.currentAnim?.key !==
            'enemy_idle'
        ) {

            this.play('enemy_idle', true);
        }
    }

    // ─────────────────────────────────────────────
    // UPDATE
    // ─────────────────────────────────────────────
    update() {

        if (!this.active) return;

        if (!this.isLive) return;

        // ACTUALIZAR TEXTO VIDA
        if (this.txtVida) {

            this.txtVida.setPosition(
                this.x,
                this.y - 30
            );
        }

        // DETECTAR PLAYER
        this.detectarPlayer();

        // IA
        if (this.detectaPlayer) {

            this.perseguirPlayer();

        } else {

            this.patrullar();
        }

        // ANIM
        this.animUpdate();
    }
}