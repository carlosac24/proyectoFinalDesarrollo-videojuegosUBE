class Items extends Phaser.Physics.Arcade.Sprite{
    constructor(scene, x, y, texture,tipo,valor){
        super(scene, x, y, texture);
        scene.add.existing(this);
        scene.physics.add.existing(this);
        this.body.moves = false;
        this.tipo = tipo;
        this.valor = valor;
        this.setScale(2);
        this.body.allowGravity = false;
        this.body.setSize(20,20);
        this.comsumir = false;
    }
    collect(player){
        if(this.comsumir) return;
        this.comsumir = true;
        this.scene.tweens.add({
            targets:player,
alpha: {from: 1, to: 0.8},
            duration:50,
            yoyo:true,
            ease:'linear',
            onStart: () => {
                this.setTint(0xffff00); // Efecto visual de recolección
            },
            onRepeat: () => {
                if (!this.active) return;
                if (this.tintTopLeft === 0xffffff) {
                    this.clearTint();
                } else {
                    this.setTint(0xffffff); // ← blanco
                }
            },
            onComplete: () => {
                if (this.active) {
                this.clearTint();
                this.setAlpha(1);
            }
            }
        });
                // el evento solo le dice al HUD qué pasó
        this.scene.events.emit('get-items', {
            tipo: this.tipo,
            valor: this.valor
        });
        console.log('Item colectado:', this.tipo, 'Valor:', this.valor);
        this.destroy(); 
    }
}