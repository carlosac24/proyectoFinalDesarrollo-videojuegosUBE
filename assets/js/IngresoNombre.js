class IngresoNombre extends Phaser.Scene {
    constructor() {
        super('IngresoNombre');
    }
    preload() {
        this.load.audio('enter',   './assets/audio/106.wav');
        this.load.audio('hyrule_bgm', './assets/audio/hyrule.mp3');
    }
    create() {
        // Fondo oscuro simple
        this.add.rectangle(400, 300, 800, 600, 0x121212);
        // Efecto de desvanecimiento desde negro (fade in) durante 500 milisegundos
        this.cameras.main.fadeIn(500, 0, 0, 0);
        // Agregar y reproducir la música de fondo en bucle
        this.bgMusic = this.sound.add('hyrule_bgm');
        this.bgMusic.play({ loop: true, volume: 0.5 }); // Le bajé el volumen a la mitad para que no aturda
        this.add.text(400, 200, 'INGRESA TU NOMBRE', {
            fontSize: '32px', color: '#ffffff', fontStyle: 'bold'
        }).setOrigin(0.5);
        this.playerName = '';

        this.nameText = this.add.text(400, 300, '', {
            fontSize: '40px', color: '#ffff00', fontStyle: 'bold'
        }).setOrigin(0.5);
        this.add.text(400, 500, 'Presiona ENTER para continuar', {
            fontSize: '20px', color: '#aaaaaa'
        }).setOrigin(0.5);
        // Variable para evitar que el jugador presione teclas durante la transición
        this.isTransitioning = false;

        // Detectar pulsaciones del teclado
        this.input.keyboard.on('keydown', (event) => {
            if (this.isTransitioning) return;
            // Permitir letras (incluyendo acentos y ñ), números y espacios. Límite de 12 caracteres.
            if (event.key.length === 1 && this.playerName.length < 12 && event.key.match(/^[a-zA-Z0-9 áéíóúÁÉÍÓÚñÑ]$/)) {
                this.playerName += event.key;
                this.nameText.setText(this.playerName);
            } 
            else if (event.key === 'Backspace' && this.playerName.length > 0) {
                this.playerName = this.playerName.slice(0, -1);
                this.nameText.setText(this.playerName);
            } 
            else if (event.key === 'Enter' && this.playerName.length > 0) {
                this.isTransitioning = true; // Bloqueamos nuevas interacciones
                this.sound.play('enter');
                // Efecto de desvanecimiento a negro (fade out)
                this.cameras.main.fadeOut(500, 0, 0, 0);
                // Efecto de desvanecimiento de audio
                this.tweens.add({
                    targets: this.bgMusic,
                    volume: 0,
                    duration: 500
                });
                // Cambiamos de escena una vez que el desvanecimiento termina
                this.cameras.main.once('camerafadeoutcomplete', () => {
                    this.bgMusic.stop();
                    this.scene.start('Intro', { nombre: this.playerName });
                });
            }
        });
    }
}
