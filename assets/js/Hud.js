class Hud {
    constructor(scene, maxVidas = 3) {
        this.scene = scene;

        // ─────────────────────────────────────────────
        // CONFIG
        // ─────────────────────────────────────────────
        this.maxVidas  = maxVidas;
        this.hpPorVida = 3;

        // 3 corazones × 3 HP = 9 HP
        this.maxHP = maxVidas * this.hpPorVida;

        // El player usa 10 HP, así que sincronizamos
        this.maxHP = 10;

        this.hp        = this.maxHP;
        this.reliquia  = 0;

        const W = scene.scale.width;

        // ─────────────────────────────────────────────
        // FONDO HUD
        // ─────────────────────────────────────────────
        this.fondo = scene.add.graphics()
            .setScrollFactor(0)
            .setDepth(999);

        this.fondo.fillStyle(0x000000, 0.55);
        this.fondo.fillRoundedRect(15, 15, 320, 115, 12);

        // ─────────────────────────────────────────────
        // ESTILO BASE
        // ─────────────────────────────────────────────
        const estilo = {
            fontSize: '15px',
            fill: '#ffffff',
            fontFamily: 'Arial'
        };

        // ─────────────────────────────────────────────
        // TEXTO VIDAS
        // ─────────────────────────────────────────────
        scene.add.text(28, 24, 'Vidas:', estilo)
            .setScrollFactor(0)
            .setDepth(1000);

        // ─────────────────────────────────────────────
        // CORAZONES
        // ─────────────────────────────────────────────
        this.hearts = [];

        const heartStartX = 110;
        const heartGap    = 42;
        const heartScale  = 0.65;

        for (let i = 0; i < this.maxVidas; i++) {

            const heart = scene.add.image(
                heartStartX + (i * heartGap),
                32,
                'vida'
            )
            .setScale(heartScale)
            .setScrollFactor(0)
            .setDepth(1000);

            this.hearts.push(heart);
        }

        // ─────────────────────────────────────────────
        // TEXTO HP
        // ─────────────────────────────────────────────
        this.txtHP = scene.add.text(
            28,
            62,
            `HP: ${this.hp}`,
            estilo
        )
        .setScrollFactor(0)
        .setDepth(1000);

        // ─────────────────────────────────────────────
        // TEXTO RELIQUIAS
        // ─────────────────────────────────────────────
        this.txtReliquia = scene.add.text(
            28,
            88,
            'Reliquias: 0',
            estilo
        )
        .setScrollFactor(0)
        .setDepth(1000);

        // ─────────────────────────────────────────────
        // PANEL ETAPA
        // ─────────────────────────────────────────────
        this.fondoEtapa = scene.add.graphics()
            .setScrollFactor(0)
            .setDepth(999);

        this.fondoEtapa.fillStyle(0x000000, 0.60);

        this.fondoEtapa.fillRoundedRect(
            W - 148,
            10,
            138,
            34,
            8
        );

        this.txtEtapa = scene.add.text(
            W - 79,
            27,
            'Etapa 1 / 4',
            {
                fontSize: '15px',
                fill: '#ffffff',
                fontFamily: 'Arial',
                stroke: '#000000',
                strokeThickness: 4
            }
        )
        .setOrigin(0.5)
        .setScrollFactor(0)
        .setDepth(1000);

        // ─────────────────────────────────────────────
        // EVENTOS
        // ─────────────────────────────────────────────

        // Items
        this.onItemCollectedCallback = this.itemCollect.bind(this);

        scene.events.on(
            'get-items',
            this.onItemCollectedCallback
        );

        // Cuando el player recibe daño
        scene.events.on(
            'player-damaged',
            this.actualizarHP,
            this
        );

        // Cuando el player recupera vida
        scene.events.on(
            'vida-actualizada',
            this.actualizarHP,
            this
        );

        // Limpieza automática
        scene.events.once('shutdown', () => {

            scene.events.off(
                'get-items',
                this.onItemCollectedCallback
            );

            scene.events.off(
                'player-damaged',
                this.actualizarHP,
                this
            );

            scene.events.off(
                'vida-actualizada',
                this.actualizarHP,
                this
            );
        });

        // ─────────────────────────────────────────────
        // ESTADO VISUAL INICIAL
        // ─────────────────────────────────────────────
        this._refrescarCorazones();
        this._actualizarColorHP();
    }

    // ─────────────────────────────────────────────
    // ACTUALIZAR ETAPA
    // ─────────────────────────────────────────────
    actualizarEtapa(etapa) {

        this.txtEtapa.setText(`Etapa ${etapa} / 4`);

        this._efecto(this.txtEtapa, 1);
    }

    // ─────────────────────────────────────────────
    // ACTUALIZAR HP
    // ─────────────────────────────────────────────
    actualizarHP(valor) {

        this.hp = Phaser.Math.Clamp(
            valor,
            0,
            this.maxHP
        );

        this.txtHP.setText(`HP: ${this.hp}`);

        this._actualizarColorHP();

        this._refrescarCorazones();

        this._efecto(this.txtHP, 1);
    }

    // ─────────────────────────────────────────────
    // COMPATIBILIDAD
    // ─────────────────────────────────────────────
    actualizarVidas(vidas) {

        this.hp = Phaser.Math.Clamp(
            vidas * this.hpPorVida,
            0,
            this.maxHP
        );

        this.actualizarHP(this.hp);
    }

    // ─────────────────────────────────────────────
    // PERDER HP
    // ─────────────────────────────────────────────
    perderHP(cantidad = 1) {

        this.actualizarHP(
            this.hp - cantidad
        );
    }

    // ─────────────────────────────────────────────
    // GANAR VIDA
    // ─────────────────────────────────────────────
    ganarVida(cantidad = 1) {

        this.actualizarHP(
            this.hp + cantidad
        );

        for (const h of this.hearts) {
            this._efecto(h, 0.65);
        }
    }

    // ─────────────────────────────────────────────
    // REFRESCAR CORAZONES
    // ─────────────────────────────────────────────
    _refrescarCorazones() {

        // Cada corazón representa:
        // ♥ = ~3.33 HP

        const hpPorCorazon = this.maxHP / this.maxVidas;

        for (let i = 0; i < this.maxVidas; i++) {

            const hpNecesario = (i * hpPorCorazon) + 1;

            const textura =
                this.hp >= hpNecesario
                    ? 'vida'
                    : 'vidavacia';

            this.hearts[i].setTexture(textura);
        }
    }

    // ─────────────────────────────────────────────
    // COLOR DINÁMICO HP
    // ─────────────────────────────────────────────
    _actualizarColorHP() {

        if (this.hp <= 3) {

            this.txtHP.setColor('#ff0000');

        } else if (this.hp <= 6) {

            this.txtHP.setColor('#ffaa00');

        } else {

            this.txtHP.setColor('#00ff88');
        }
    }

    // ─────────────────────────────────────────────
    // ITEMS
    // ─────────────────────────────────────────────
    itemCollect(item) {

        // VIDA
        if (item.tipo === 'vida') {

            this.ganarVida(item.valor || 1);
        }

        // RELIQUIA
        if (item.tipo === 'reliquia') {

            this.reliquia++;

            this.txtReliquia.setText(
                'Reliquias: ' + this.reliquia
            );

            this._efecto(
                this.txtReliquia,
                1
            );
        }
    }

    // ─────────────────────────────────────────────
    // EFECTO VISUAL
    // ─────────────────────────────────────────────
    _efecto(target, baseScale = 1) {

        if (!target) return;

        this.scene.tweens.add({

            targets: target,

            scale: baseScale * 1.25,

            duration: 120,

            yoyo: true,

            ease: 'Quad.easeOut',

            onComplete: () => {

                target.setScale(baseScale);
            }
        });
    }
}