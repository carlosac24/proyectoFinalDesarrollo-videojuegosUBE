class Derrota extends Phaser.Scene {
    constructor() {
        super("Derrota");
    }
    preload(){
        this.load.image('fondo2','/assets/img/MenuCastle.jpg');

    }
    create(){
        this.add.image(250, 250, 'fondo2');
        const titulo = this.add.text(130, 110, 'El rey Demonio', { fontSize: '28px', fill: '#fff', fontStyle: 'bold' });
        const texto = this.add.text(180, 50, 'Derrota', { fontSize: '32px', fill: '#fff', fontStyle: 'bold' });
        // Fondo oscuro para resaltar el texto
        const fondo = this.add.graphics();
        fondo.fillStyle(0x000000, 0.8);
        fondo.fillRoundedRect(115, 105, 260, 35, 10);
        fondo.fillRoundedRect(32, 300, 450, 20, 10);
        fondo.setDepth(0);
        titulo.setDepth(1);
        const tecla = this.add.text(32, 300, 'Presiona ESPACIO para volver al menú', { fontSize: '20px', fill: '#fff', fontStyle: 'bold' });
        // Animación de parpadeo para el texto de "Presiona ESPACIO para volver al menú"
        this.input.keyboard.once('keydown-SPACE', () => {
            this.scene.start('Nivel1'); // Cambia 'Nivel1' por el nombre de tu escena de menú
        }); 
    }
}