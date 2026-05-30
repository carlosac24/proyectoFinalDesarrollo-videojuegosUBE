class Player extends Phaser.Physics.Arcade.Sprite {
    constructor(scene, x, y, texture, velocidad, impulso) {
        super(scene, x, y, texture);
        scene.add.existing(this);
        scene.physics.add.existing(this);
        scene.sys.updateList.add(this);

        this.velocidadBase = velocidad;
        this.velocidad     = velocidad;
        this.impulso       = impulso;
        this.vida          = 10;

        this.body.setSize(30, 50);
        this.body.setOffset((this.width - 30) / 2, this.height - 50);

        //variables de knockback
        this.enemyKnockback = {
            duracion: 300,
            fuerzaX: 200,
            fuerzaY: -150
        };
        this.recibiendoGolpe = false;

        // ── Variables de parry ───────────────────────────
        this.haciendoParry   = false;   // true durante la ventana activa
        this.parryExitoso    = false;   // flag para el overlap
        this.cooldownParry   = false;
        this.VENTANA_PARRY   = 350;     // ms que dura la ventana activa
        this.COOLDOWN_PARRY  = 1500;    // ms entre parries
        this.KNOCKBACK_PARRY_X = 350;   // fuerza que sale el enemigo
        this.KNOCKBACK_PARRY_Y = -200;
        // ────────────────────────────────────────────────
    
        // Variables de salto
        this.JUMP_BUFFER_MAX = 10;
        this.jumpBuffer      = 0;
        this.MAX_ALTURA      = 150;
        this.saltando        = false;
        this.corteSalto      = false;
        this.alturaSalto     = 0;
        this.tiempoSalto     = 0;
        this.tiempoSaltoMAX  = 0.45;

        this.isLive    = true;
        this.isDying   = false;
        this.canDamage = true;

        // Variables de power up
        this.powerUpActivo = false;

        // Variables de animación
        this.estabaEnAire = false;

        // ── Variables de ataque ──────────────────────────
        this.atacando       = false;   // true mientras dura la animación
        this.cooldownAtaque = false;   // true durante la pausa entre golpes
        this.DURACION_ATAQUE  = 300;  // ms que dura la animación de golpe
        this.COOLDOWN_ATAQUE  = 300;  // ms de pausa antes de poder volver a golpear
        this.DANIO_ATAQUE     = 2;    // daño que hace el jugador al enemigo
        this.hitbox           = null; // zona de daño, se crea en initHitbox()
        
        // ────────────────────────────────────────────────

        this.initControls();
        this.initAnimations();
        this.initHitbox();
        this.scene.events.on('vida-recuperada', this.recuperarVida, this);
    }

    // ── Hitbox de ataque ────────────────────────────────
    initHitbox() {
        // Zona invisible delante del jugador, manejada por física arcade
        this.hitbox = this.scene.physics.add.image(this.x, this.y, '__DEFAULT');
        this.hitbox.setVisible(false);
        this.hitbox.body.setSize(60, 60); // ancho × alto de la zona de golpe
        this.hitbox.body.allowGravity = false;
        this.hitbox.body.enable = false;  // empieza desactivado
    }

    actualizarHitbox() {
        // Sigue al jugador y se coloca delante según la dirección
        const offsetX = this.flipX ? -42 : 42; // izquierda o derecha
        const offsetY = 30;
        this.hitbox.setPosition(this.x + offsetX, this.y + offsetY);
    }
    // ───────────────────────────────────────────────────

    initAnimations() {
        if (!this.scene.anims.exists('idle')) {
            this.scene.anims.create({
                key: 'idle',
                frames: this.scene.anims.generateFrameNumbers(this.texture.key, {
                    start: 0, end: 8
                }),
                frameRate: 10,
                repeat: -1
            });
        }

        if (!this.scene.anims.exists('walk')) {
            this.scene.anims.create({
                key: 'walk',
                frames: this.scene.anims.generateFrameNumbers(this.texture.key, {
                    start: 20, end: 26
                }),
                frameRate: 12,
                repeat: -1
            });
        }

        if (!this.scene.anims.exists('jump')) {
            this.scene.anims.create({
                key: 'jump',
                frames: this.scene.anims.generateFrameNumbers(this.texture.key, {
                    start: 10, end: 10
                }),
                frameRate: 8,
                repeat: 0
            });
        }

        if (!this.scene.anims.exists('fall')) {
            this.scene.anims.create({
                key: 'fall',
                frames: this.scene.anims.generateFrameNumbers(this.texture.key, {
                    start: 12, end: 12
                }),
                frameRate: 8,
                repeat: -1
            });
        }

        if (!this.scene.anims.exists('land')) {
            this.scene.anims.create({
                key: 'land',
                frames: this.scene.anims.generateFrameNumbers(this.texture.key, {
                    start: 36, end: 36
                }),
                frameRate: 12,
                repeat: 0
            });
        }

        // ── Animación de ataque ──────────────────────────
        if (!this.scene.anims.exists('attack')) {
            this.scene.anims.create({
                key: 'attack',
                frames: this.scene.anims.generateFrameNumbers(this.texture.key, {
                    start: 40, end: 47    // ← tus frames
                }),
                frameRate: 20,
                repeat: 0               // una sola vez
            });
        }
        // ────────────────────────────────────────────────

        if (!this.scene.anims.exists('parry')) {
            this.scene.anims.create({
                key: 'parry',
                frames: this.scene.anims.generateFrameNumbers(this.texture.key, {
                    start: 50, end: 53   // ← cambia por tus frames reales
                }),
                frameRate: 20,
                repeat: 0
            });
        }

        if (!this.scene.anims.exists('player_die')) {
            this.scene.anims.create({
                key: 'player_die',
                frames: this.scene.anims.generateFrameNumbers(this.texture.key, {
                    start: 60, end: 66
                }),
                frameRate: 10,
                repeat: 0
            });
        }

        if (!this.scene.anims.exists('player_hurt')) {
            this.scene.anims.create({
                key: 'player_hurt',
                frames: this.scene.anims.generateFrameNumbers(this.texture.key, {
                    start: 60, end: 63
                }),
                frameRate: 8,
                repeat: -1
            });
        }
    }

    // ── Lógica de ataque ────────────────────────────────
    iniciarAtaque() {
        if (this.atacando)       return; // ya está golpeando
        if (this.cooldownAtaque) return; // en pausa entre golpes
        if (!this.isLive)        return;

        this.atacando = true;

        // Activa la zona de daño
        this.hitbox.body.enable = true;
        this.actualizarHitbox();

        // Reproduce la animación
        this.anims.play('attack', true);

        // Emite evento para que GameScene detecte colisión con enemigos
        this.scene.events.emit('player-attacking', this.hitbox);

        // Desactiva la zona de daño a mitad de animación (golpe puntual)
        this.scene.time.delayedCall(this.DURACION_ATAQUE / 2, () => {
            if (this.hitbox) this.hitbox.body.enable = false;
        });

        // Termina el estado de ataque
        this.scene.time.delayedCall(this.DURACION_ATAQUE, () => {
            this.atacando       = false;
            this.cooldownAtaque = true;

            // Cooldown antes del siguiente golpe
            this.scene.time.delayedCall(this.COOLDOWN_ATAQUE, () => {
                this.cooldownAtaque = false;
            });
        });
    }
    // ───────────────────────────────────────────────────

    playAnimation() {
        const enSuelo    = this.body.blocked.down;
        const subiendo   = this.body.velocity.y < 0;
        const moviendose = this.body.velocity.x !== 0;
        const animActual = this.anims.currentAnim?.key;
        const animActiva = this.anims.isPlaying;
        const atacando   = this.atacando;

        // Muerte — siempre primero
        if (!this.isLive) {
            if (animActual !== 'player_die') {
                this.anims.play('player_die', true);
            }
            return;
        }

        // Parry — no interrumpir mientras dura
        if (this.haciendoParry) return;
        // Ataque — no interrumpir mientras dura
        if (this.atacando) return;

        if (this.saltando && subiendo) {
            this.anims.play('jump', true);
        } else if (!enSuelo && !this.saltando) {
            this.anims.play('fall', true);
        } else if (enSuelo && this.estabaEnAire) {
            this.anims.play('land', true);
        } else if (enSuelo && moviendose) {
            if (animActual !== 'land' || !animActiva) {
                this.anims.play('walk', true);
            }
        } else if (enSuelo && !moviendose) {
            if (animActual !== 'land' || !animActiva) {
                this.anims.play('idle', true);
            }
        } else if (this.canDamage === false) {
            if (animActual !== 'player_hurt') {
                this.anims.play('player_hurt', true);
            }
        }

        this.estabaEnAire = !enSuelo;
    }

    velocidadCristal(item) {
        if (item.tipo !== 'cristal') return;
        if (this.powerUpActivo) return;

        this.powerUpActivo = true;
        this.velocidad = this.velocidadBase * 1.5;

        this.scene.time.delayedCall(5000, () => {
            this.velocidad     = this.velocidadBase;
            this.powerUpActivo = false;
        });
    }

    recuperarVida(item) {
        if (item.tipo !== 'vida') return;
        this.vida = Math.min(this.vida + item.valor, 10);
        this.scene.events.emit('vida-recuperada', this.vida);  // ← agrega esta línea si no la tienes
    }

    damage(danio = 3, fromX = null) {
    if (!this.canDamage) return;
    if (!this.isLive) return;

    this.vida -= danio;
    this.canDamage = false;
    if (fromX !== null) {
        const dir = this.x < fromX ? -1 : 1;

        this.setVelocityX(this.enemyKnockback.fuerzaX * dir);
        this.setVelocityY(this.enemyKnockback.fuerzaY);

        // 🔥 ACTIVAR KNOCKBACK
        this.recibiendoGolpe = true;

        this.scene.time.delayedCall(this.enemyKnockback.duracion, () => {
            this.recibiendoGolpe = false;
        });
    }

    this.scene.tweens.add({
        targets: this,
        alpha: { from: 1, to: 0.5 },
        duration: 10,
        repeat: 5,
        yoyo: true,
        ease: 'linear',
        onStart: () => {
            this.setTint(0xff0000);
        },
        onRepeat: () => {
            if (!this.active) return;
            if (this.tintTopLeft === 0xff0000) {
                this.clearTint();
            } else {
                this.setTint(0xff0000);
            }
        },
        onComplete: () => {
            if (this.active) {
                this.clearTint();
                this.setAlpha(1);
            }
        }
        });

        this.scene.time.delayedCall(1000, () => {
            this.canDamage = true;
            console.log('Player puede recibir daño nuevamente');
        });

        this.scene.events.emit('player-damaged', this.vida);

        if (this.vida <= 0) {
            this.morir();
        }
    }

    morir() {
        if (this.isDying) return;

        this.isLive  = false;
        this.isDying = true;

        this.setVelocity(0);
        this.body.allowGravity = false;
        if (this.hitbox) this.hitbox.body.enable = false;

        this.anims.play('player_die');

        this.once('animationcomplete-player_die', () => {
            this.scene.time.delayedCall(2000, () => {
                this.scene.scene.start('Derrota');
            });
        });
    }

    initControls() {
        if (this.scene.input && this.scene.input.keyboard) {
            this.cursors = this.scene.input.keyboard.createCursorKeys();
            this.wasd = {
                up:    this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
                down:  this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
                left:  this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
                right: this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D)
            };
            // ── Tecla de ataque: SPACE o Z ───────────────
            this.teclasAtaque = [
                this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
                this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Z)
            ];
            // ────────────────────────────────────────────
            
            this.teclasParry = [
                this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.Q),
                this.scene.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.X)
            ];
        } else {
            this.scene.time.delayedCall(100, () => this.initControls());
        }
    }

    iniciarParry() {
        if (this.haciendoParry) return;
        if (this.cooldownParry)  return;
        if (this.atacando)       return;
        if (!this.isLive)        return;

        // Resetear flag de éxito al comenzar una nueva ventana de parry
        this.canDamage       = false;   // invencible durante el parry
        this.parryExitoso    = false;
        this.haciendoParry   = true;
        this.cooldownParry   = true;

        this.anims.play('parry', true);

        // Ventana activa termina
        this.scene.time.delayedCall(this.VENTANA_PARRY, () => {
            this.haciendoParry = false;
            this.canDamage     = true;

            this.scene.time.delayedCall(this.COOLDOWN_PARRY, () => {
                this.cooldownParry = false;
            });
        });
    }

    ejecutarParry(enemigo) {
        if (!this.haciendoParry) return false;
        if (this.parryExitoso) return false; // ya parryó este enemigo en esta ventana

        // Parry exitoso: quitar el cooldown y cerrar la ventana activa
        this.parryExitoso = true;
        this.cooldownParry = false;
        this.haciendoParry = false;
        
        // Knockback fuerte al enemigo
        const dir = enemigo.x < this.x ? -1 : 1;
        enemigo.setVelocityX(this.KNOCKBACK_PARRY_X * dir);
        enemigo.setVelocityY(this.KNOCKBACK_PARRY_Y);

        // Congela al enemigo brevemente (stun)
        enemigo.recibiendoKnockback = true;
        this.scene.time.delayedCall(1200, () => {
            if (!enemigo.active || !enemigo.isLive) return;
            enemigo.recibiendoKnockback = false;
            enemigo.setVelocityX(0);
        });

        // Efecto visual en el player
        this.scene.tweens.add({
            targets: this,
            scaleX: { from: 1.3, to: 1 },
            scaleY: { from: 0.8, to: 1 },
            duration: 150,
            ease: 'Power2'
        });

        return true;
    }

    update(time, delta) {
        const dt = (typeof delta === 'number' && isFinite(delta)) ? delta : 16.6;
        const parry = Phaser.Input.Keyboard.JustDown(this.teclasParry[0])
        || Phaser.Input.Keyboard.JustDown(this.teclasParry[1]);

        if (parry) this.iniciarParry();

        if (!this.isLive) {
            this.setVelocityX(0);
            return;
        }

        const izquierda = this.cursors.left.isDown  || this.wasd.left.isDown;
        const derecha   = this.cursors.right.isDown || this.wasd.right.isDown;
        const arriba    = this.cursors.up.isDown    || this.wasd.up.isDown;

        // ── Detecta pulsación de ataque ──────────────────
        const atacar = Phaser.Input.Keyboard.JustDown(this.teclasAtaque[0])
                    || Phaser.Input.Keyboard.JustDown(this.teclasAtaque[1]);

        if (atacar) this.iniciarAtaque();
        // ────────────────────────────────────────────────

        if (!this.recibiendoGolpe) {
        // Movimiento bloqueado mientras golpea en suelo
        if (!this.atacando || !this.body.blocked.down) {
            if (izquierda) {
                this.setVelocityX(-this.velocidad);
                this.flipX = true;
            } else if (derecha) {
                this.setVelocityX(this.velocidad);
                this.flipX = false;
            } else {
                this.setVelocityX(0);
            }
        } else {
            this.setVelocityX(0); // se clava al suelo al golpear
        }
        }

        // Hitbox sigue al jugador
        if (this.atacando) this.actualizarHitbox();

        // Buffer de salto
        if (arriba) {
            this.jumpBuffer = this.JUMP_BUFFER_MAX;
        } else {
            this.jumpBuffer -= dt;
        }

        // Inicia salto
        if (this.jumpBuffer > 0 && this.body.blocked.down && !this.atacando) {
            this.saltando    = true;
            this.alturaSalto = this.y;
            this.jumpBuffer  = 0;
            this.corteSalto  = false;
            this.tiempoSalto = 0;
            this.setVelocityY(-300);
        }

        // Mantiene el salto
        if (arriba && this.saltando && !this.body.blocked.down) {
            const subida = this.alturaSalto - this.y;
            this.tiempoSalto += dt / 1000;
            if (subida < this.MAX_ALTURA) {
                this.setVelocityY(-300);
            }
        }

        // Corta el salto
        if (!arriba || this.tiempoSalto >= this.tiempoSaltoMAX) {
            if (this.body.velocity.y < 0) {
                this.setVelocityY(this.body.velocity.y * 0.7);
            }
            this.corteSalto  = true;
            this.saltando    = false;
            this.tiempoSalto = 0;
        }

        this.playAnimation();
    }
}