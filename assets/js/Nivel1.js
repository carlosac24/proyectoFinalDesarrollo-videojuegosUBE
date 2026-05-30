class Nivel1 extends Phaser.Scene {

    constructor() {
        super('Nivel1');

        // ───────────── Etapas/Fondos ─────────────
        this.currentStage = 0;

        this.bgKeys = [
            'Fondocontam1',
            'Fondocontam2',
            'Fondopeleafin3',
            'Fondopurif4'
        ];

        this.partKeys = [
            'partc1',
            'partc2',
            'partc3',
            'partc4'
        ];

        this.bgImages = [];
        this.sprites = [];
        this._currentParticleStage = 0;

        // ───────────── Control daño ─────────────
        this.danoCD = false;
    }

    preload() {

        // ───────────── Fondos ─────────────
        this.load.image('Fondocontam1', 'assets/img/Fondos-Plataformas/Fondocontam1.png');
        this.load.image('Fondocontam2', 'assets/img/Fondos-Plataformas/Fondocontam2.png');
        this.load.image('Fondopeleafin3', 'assets/img/Fondos-Plataformas/Fondopeleafin3.png');
        this.load.image('Fondopurif4', 'assets/img/Fondos-Plataformas/Fondopurif4.png');

        // ───────────── Partículas ─────────────
        this.load.image('partc1', 'assets/img/Fondos-Plataformas/partc1.png');
        this.load.image('partc2', 'assets/img/Fondos-Plataformas/partc2.png');
        this.load.image('partc3', 'assets/img/Fondos-Plataformas/partc3.png');
        this.load.image('partc4', 'assets/img/Fondos-Plataformas/partc4.png');

        // ───────────── Plataforma base ─────────────
        this.load.image('suelo', 'assets/img/platformlg.png');

        // ───────────── Plataforma centro etapas ─────────────
        this.load.image(
            'plataformcentr1',
            'assets/img/Fondos-Plataformas/plataformcentr1.png'
        );

        this.load.image(
            'plataformcentr2',
            'assets/img/Fondos-Plataformas/plataformcentr2.png'
        );

        this.load.image(
            'plataformcentr3',
            'assets/img/Fondos-Plataformas/plataformcentr3.png'
        );

        // ───────────── HUD ─────────────
        this.load.image('vida', 'assets/img/Items/vida.png');
        this.load.image('vidavacia', 'assets/img/Items/vidavacia.png');

        // ───────────── Player ─────────────
        this.load.spritesheet(
            'player',
            '/assets/img/Character (1).png',
            {
                frameWidth: 128,
                frameHeight: 128
            }
        );

        // ───────────── Slime ─────────────
        this.load.spritesheet(
            'enemy',
            '/assets/img/enemy_slim.png',
            {
                frameWidth: 24,
                frameHeight: 24
            }
        );

        // ───────────── Esqueleto ─────────────
        this.load.spritesheet(
            'esqueleto_idle',
            '/assets/img/Esqueleto/Skeleton_01_White_Idle.png',
            {
                frameWidth: 96,
                frameHeight: 64
            }
        );

        this.load.spritesheet(
            'esqueleto_walk',
            '/assets/img/Esqueleto/Skeleton_01_White_Walk.png',
            {
                frameWidth: 96,
                frameHeight: 64
            }
        );

        this.load.spritesheet(
            'esqueleto_ataque1',
            '/assets/img/Esqueleto/Skeleton_01_White_Attack1.png',
            {
                frameWidth: 96,
                frameHeight: 64
            }
        );

        this.load.spritesheet(
            'esqueleto_ataque2',
            '/assets/img/Esqueleto/Skeleton_01_White_Attack2.png',
            {
                frameWidth: 96,
                frameHeight: 64
            }
        );

        this.load.spritesheet(
            'esqueleto_die',
            '/assets/img/Esqueleto/Skeleton_01_White_Die.png',
            {
                frameWidth: 96,
                frameHeight: 64
            }
        );

        this.load.spritesheet(
            'esqueleto_hurt',
            '/assets/img/Esqueleto/Skeleton_01_White_Hurt.png',
            {
                frameWidth: 96,
                frameHeight: 64
            }
        );

        // ───────────── NPC ─────────────
        for (let i = 0; i < 17; i++) {

            this.load.image(
                'npc_' + i,
                `assets/img/Npc/frame${i}.png`
            );
        }
    }

    create() {

        // ───────────── Física ─────────────
        this.physics.world.gravity.y = 700;

        // ───────────── Mundo ─────────────
        this.worldWidth = 1500;
        this.worldHeight = 500;

        // ───────────── Bounds ─────────────
        this.physics.world.setBounds(
            0,
            0,
            this.worldWidth,
            this.worldHeight
        );

        // ───────────── Fondos ─────────────
        for (let i = 0; i < this.bgKeys.length; i++) {

            const fondo = this.add.image(
                this.worldWidth / 2,
                this.worldHeight / 2,
                this.bgKeys[i]
            );

            fondo.setOrigin(0.5);

            const scale = Math.max(
                this.worldWidth / fondo.width,
                this.worldHeight / fondo.height
            );

            fondo.setScale(scale);

            fondo.setDepth(-10);

            fondo.setAlpha(i === 0 ? 1 : 0);

            this.bgImages.push(fondo);
        }

        // ───────────── Partículas ─────────────
        this._spawnParticles(0);

        // ───────────── Plataformas ─────────────
        this.plataformas = this.physics.add.staticGroup();

        this.crearMuros();

        // ───────────── Plataforma centro dinámica ─────────────
        this.plataformaCentro = this.plataformas.create(
            778,
            228,
            'plataformcentr1'
        );

        this.plataformaCentro
            .setScale(1)
            .refreshBody();

        // ───────────── Player ─────────────
        this.player = new Player(
            this,
            80,
            340,
            'player',
            200,
            180
        );

        this.player.setCollideWorldBounds(true);

        // ───────────── Enemigo Slime ─────────────
        this.enemigo = new Enemy(
            this,
            300,
            340,
            'enemy',
            60,
            3,
            280,
            500,
            this.player
        );

        // ───────────── Detectar muerte slime ─────────────
        this.enemigo.once('destroy', () => {

            this.avanzarEtapa();

        });

        // ───────────── Esqueleto ─────────────
        this.esqueleto = new Esqueleto(
            this,
            700,
            340,
            600,
            900,
            this.player
        );

        // ───────────── Detectar muerte esqueleto ─────────────
        this.esqueleto.once('destroy', () => {

            this.avanzarEtapa();

        });

        // ───────────── Grupo enemigos ─────────────
        this.enemigos = [
            this.enemigo,
            this.esqueleto
        ];

        // ───────────── Colisiones ─────────────
        this.physics.add.collider(
            this.player,
            this.plataformas
        );

        this.physics.add.collider(
            this.enemigo,
            this.plataformas
        );

        this.physics.add.collider(
            this.esqueleto,
            this.plataformas
        );

        // ───────────── HUD ─────────────
        this.hud = new Hud(this, 3);

        this.hud.actualizarHP(this.player.vida);
        this.hud.actualizarEtapa(1);

        // ───────────── Eventos HUD ─────────────
        this.events.on('player-damaged', (vida) => {

            this.hud.actualizarHP(vida);

        });

        this.events.on('vida-actualizada', (vida) => {

            this.hud.actualizarHP(vida);

        });

        // ───────────── Items ─────────────
        this.items = this.physics.add.staticGroup();

        this.items.add(
            new Items(
                this,
                1450,
                400,
                'vida',
                'vida',
                2
            )
        );

        this.physics.add.overlap(
            this.player,
            this.items,
            (player, item) => {

                item.collect(player);

                player.recuperarVida(item);

            }
        );

        // ───────────── Daño enemigo → player ─────────────
        this.enemigos.forEach((enemigo) => {

            this.physics.add.overlap(
                this.player,
                enemigo,
                () => {

                    if (!enemigo.active) return;
                    if (!enemigo.isLive) return;

                    this.manejarDanoPlayer(enemigo);

                }
            );

        });

        // ───────────── Ataque player → enemigos ─────────────
        this.enemigos.forEach((enemigo) => {

            this.physics.add.overlap(
                this.player.hitbox,
                enemigo,
                () => {

                    if (!this.player.atacando) return;
                    if (!enemigo.active) return;
                    if (!enemigo.isLive) return;

                    enemigo.damage(
                        this.player.DANIO_ATAQUE,
                        this.player.x
                    );

                }
            );

        });

        // ───────────── Cámara ─────────────
        this.cameras.main.setBounds(
            0,
            0,
            this.worldWidth,
            this.worldHeight
        );

        this.cameras.main.startFollow(
            this.player,
            true,
            0.08,
            0.08
        );

        this.cameras.main.setZoom(1);
    }

    // ─────────────────────────────────────────────
    // Plataformas
    // ─────────────────────────────────────────────
    crearMuros() {

        this.plataformas.create(250, 400, 'suelo').refreshBody();
        this.plataformas.create(345, 357, 'suelo').refreshBody();
        this.plataformas.create(440, 314, 'suelo').refreshBody();
        this.plataformas.create(535, 271, 'suelo').refreshBody();
        this.plataformas.create(630, 230, 'suelo').refreshBody();

        // ELIMINADA LA PLATAFORMA CENTRAL ANTIGUA
        // this.plataformas.create(778, 228, 'suelo')

        this.plataformas.create(1090, 240, 'suelo')
            .setScale(3, 1)
            .setAngle(-15)
            .refreshBody();

        this.plataformas.create(480, 185, 'suelo')
            .setScale(5, 1)
            .refreshBody();

        for (let i = 0; i < 60; i++) {

            this.plataformas.create(
                10 + (i * 32),
                430,
                'suelo'
            ).refreshBody();
        }
    }

    // ─────────────────────────────────────────────
    // Daño al player
    // ─────────────────────────────────────────────
    manejarDanoPlayer(enemigo) {

        if (this.danoCD) return;
        if (!this.player.isLive) return;

        if (this.player.haciendoParry) {

            const exitoso =
                this.player.ejecutarParry(enemigo);

            if (exitoso) return;
        }

        this.danoCD = true;

        this.player.damage(
            1,
            enemigo.x
        );

        this.time.delayedCall(1000, () => {

            this.danoCD = false;

        });
    }

    // ─────────────────────────────────────────────
    // Cambio etapas
    // ─────────────────────────────────────────────
    avanzarEtapa() {

        if (this.currentStage >= 3) return;

        const etapaVieja = this.currentStage;

        this.currentStage++;

        // ───────────── HUD ─────────────
        this.hud.actualizarEtapa(
            this.currentStage + 1
        );

        // ───────────── Fondo fade out ─────────────
        this.tweens.add({

            targets: this.bgImages[etapaVieja],

            alpha: 0,

            duration: 1500,

            ease: 'Linear'
        });

        // ───────────── Fondo fade in ─────────────
        this.tweens.add({

            targets: this.bgImages[this.currentStage],

            alpha: 1,

            duration: 1500,

            ease: 'Linear'
        });

        // ───────────── CAMBIO PLATAFORMA CENTRO ─────────────

        // ETAPA 2/4
        if (this.currentStage === 1) {

            this.plataformaCentro.setTexture(
                'plataformcentr2'
            );

            this.plataformaCentro.refreshBody();
        }

        // ETAPA 3/4 Y 4/4
        if (
            this.currentStage === 2 ||
            this.currentStage === 3
        ) {

            this.plataformaCentro.setTexture(
                'plataformcentr3'
            );

            this.plataformaCentro.refreshBody();
        }

        // ───────────── Partículas ─────────────
        this._changeParticles(this.currentStage);

        // ───────────── Final nivel ─────────────
        if (this.currentStage === 3) {

            console.log(
                'Nivel completado'
            );

        }
    }

    // ─────────────────────────────────────────────
    // UPDATE
    // ─────────────────────────────────────────────
    update(time, delta) {

        // ───────────── Player ─────────────
        if (this.player && this.player.active) {

            this.player.update(time, delta);

        }

        // ───────────── Slime ─────────────
        if (this.enemigo && this.enemigo.active) {

            this.enemigo.update();

        }

        // ───────────── Esqueleto ─────────────
        if (this.esqueleto && this.esqueleto.active) {

            this.esqueleto.update();

        }

        // ───────────── Partículas ─────────────
        for (let i = 0; i < this.sprites.length; i++) {

            const p = this.sprites[i];

            p.wobble += p.wobbleSpeed;

            p.s.x +=
                p.speedX +
                Math.sin(p.wobble) * p.wobbleAmp;

            p.s.y += p.speedY;

            if (p.s.x > this.worldWidth + 64) {

                p.s.x = -64;

                p.s.y = Phaser.Math.Between(
                    -64,
                    this.worldHeight
                );
            }
        }
    }

    // ─────────────────────────────────────────────
    // Partículas
    // ─────────────────────────────────────────────
    _spawnParticles(idx) {

        this.sprites = [];

        for (let i = 0; i < 300; i++) {

            const x = Phaser.Math.Between(
                -64,
                this.worldWidth
            );

            const y = Phaser.Math.Between(
                -64,
                this.worldHeight
            );

            const image = this.add.image(
                x,
                y,
                this.partKeys[idx]
            );

            image.setScale(0.03);

            image.setBlendMode(
                Phaser.BlendModes.ADD
            );

            image.setDepth(2);

            image.setAlpha(
                0.4 + Math.random() * 0.6
            );

            this.sprites.push({

                s: image,

                speedX:
                    0.5 + Math.random() * 2,

                speedY:
                    -(0.2 + Math.random() * 0.8),

                wobble:
                    Math.random() *
                    Math.PI * 2,

                wobbleSpeed:
                    0.02 + Math.random() * 0.03,

                wobbleAmp:
                    0.5 + Math.random() * 1.5
            });
        }
    }

    _changeParticles(idx) {

        if (this._currentParticleStage === idx) return;

        this._currentParticleStage = idx;

        this.sprites.forEach((p) => {

            p.s.destroy();

        });

        this.sprites = [];

        this._spawnParticles(idx);
    }
}