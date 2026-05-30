class Npc {
    constructor(scene) {
        this.scene         = scene;
        this.frameIndex    = 0;
        this.totalFrames   = 17;   // frame0 … frame16
        this.dialogActive  = false;
        const W = scene.scale.width;
        const H = scene.scale.height;
        // ── Sprite animado (esquina inferior izquierda) ───────
        this.sprite = scene.add.image(55, H - 65, 'npc_0')
            .setScale(1.8)
            .setDepth(40)
            .setScrollFactor(0);
        // Ciclar los frames con un timer
        scene.time.addEvent({
            delay:    80,
            loop:     true,
            callback: () => {
                this.frameIndex =
                    (this.frameIndex + 1) % this.totalFrames;
                this.sprite.setTexture('npc_' + this.frameIndex);
            }
        });
        // Flotación suave
        scene.tweens.add({
            targets:  this.sprite,
            y:        H - 78,
            duration: 1200,
            yoyo:     true,
            repeat:   -1,
            ease:     'Sine.easeInOut'
        });
        // ── Caja de diálogo (a la derecha del NPC) ────────────
        const boxX = 115;
        const boxW = W - boxX - 15;
        const boxH = 88;
        const boxY = H - boxH - 8;
        // Fondo
        this.dialogBg = scene.add.graphics()
            .setDepth(39).setScrollFactor(0);
        this.dialogBg.fillStyle(0x000000, 0.85);
        this.dialogBg.fillRoundedRect(boxX, boxY, boxW, boxH, 10);
        this.dialogBg.lineStyle(2, 0x00ffcc, 1);
        this.dialogBg.strokeRoundedRect(boxX, boxY, boxW, boxH, 10);
        this.dialogBg.setVisible(false);
        // Nombre del NPC
        this.txtNombre = scene.add.text(
            boxX + 12, boxY + 8,
            'Miguel', {
                fontSize: '12px',
                fill:     '#00ffcc',
                fontStyle: 'bold'
            }
        ).setDepth(41).setScrollFactor(0).setVisible(false);
        // Texto del diálogo
        this.txtDialogo = scene.add.text(
            boxX + 12, boxY + 26,
            '', {
                fontSize: '13px',
                fill:     '#ffffff',
                wordWrap: { width: boxW - 24 },
                lineSpacing: 4
            }
        ).setDepth(41).setScrollFactor(0).setVisible(false);
        // Indicador [E] encima del sprite
        this.hint = scene.add.text(
            55, H - 120,
            '[E] Hablar', {
                fontSize: '11px',
                fill: '#00ffcc',
                backgroundColor: '#00000099',
                padding: { x: 5, y: 3 }
            }
        ).setOrigin(0.5).setDepth(42).setScrollFactor(0);
    }
    mostrar(texto) {
        this.dialogActive = true;
        this.dialogBg.setVisible(true);
        this.txtNombre.setVisible(true);
        this.txtDialogo.setText(texto).setVisible(true);
        this.hint.setVisible(false);
    }
    ocultar() {
        this.dialogActive = false;
        this.dialogBg.setVisible(false);
        this.txtNombre.setVisible(false);
        this.txtDialogo.setVisible(false);
        this.hint.setVisible(true);
    }
    toggle(texto) {
        this.dialogActive ? this.ocultar() : this.mostrar(texto);
    }
}