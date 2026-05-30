class Principal extends Phaser.Scene
{
    constructor ()
    {
        super('Principal');
        this.sprites = [];
    }
    preload ()
    {
        this.load.image('bg','./assets/img/Fondos-Plataformas/Fondo1.png');
        this.load.image('particle','./assets/img/Fondos-Plataformas/partc1.png');
        this.load.image('boton','./assets/img/btnMenu.png');
        this.load.audio('sonido_intro','./assets/audio/dark.mp3');
        this.load.audio('click','./assets/audio/106.wav');
    }
    create  ()
    {
        // Agregar y reproducir la música de fondo en bucle
        this.bgMusic = this.sound.add('sonido_intro');
        this.bgMusic.play({ loop: true });
        // Agregar la imagen al centro (400, 300) y calcular la escala para ajustarla a 800x600
        const bgImage = this.add.image(400, 300, 'bg');
        const scaleX = 800 / bgImage.width;
        const scaleY = 600 / bgImage.height;
        const scale = Math.max(scaleX, scaleY);
        bgImage.setScale(scale);
        // Efecto de "respiración" o zoom suave para darle vida al fondo
        this.tweens.add({
            targets: bgImage,
            scale: scale * 1.05,      // Aumenta el tamaño un 5%
            duration: 4000,           // Tarda 4 segundos en hacer el zoom in
            yoyo: true,               // Vuelve al tamaño original (zoom out)
            repeat: -1,               // Se repite infinitamente
            ease: 'Sine.easeInOut'    // Transición fluida y natural
        });

        for (let i = 0; i < 300; i++)
        {
            const x = Phaser.Math.Between(-64, 800);
            const y = Phaser.Math.Between(-64, 600);
            const image = this.add.image(x, y, 'particle');
            image.setScale(0.03);
            image.setBlendMode(Phaser.BlendModes.ADD);
            this.sprites.push({
                s: image,
                speedX: 0.5 + Math.random() * 2,      // viento hacia la derecha
                speedY: -(0.2 + Math.random() * 0.8),  // leve subida
                wobble: Math.random() * Math.PI * 2,   // fase inicial del wobble
                wobbleSpeed: 0.02 + Math.random() * 0.03, // qué tan rápido oscila
                wobbleAmp: 0.5 + Math.random() * 1.5,  // cuánto se mueve en X
            });
        }
        this.textoTitulo = this.add.text(400, 150, 'Parry & Fall', {
            fontSize: '32px', 
            color: '#fff', 
            fontStyle: 'bold',
            fontFamily: '"MedievalSharp", fantasy'
        }).setOrigin(0.5);
        //añadir el fondo del menu, con un rectangulo
        this.fondo = this.add.graphics();  
        this.fondo.fillStyle(0x000000, 0.5);
        // Centrado: x = 400 - (350/2), y = 150 - (40/2)
        this.fondo.fillRoundedRect(225, 130, 350, 40, 10);  
        //layer orden de los elementos, para que el texto y el boton se vean por encima del fondo
        this.fondo.setDepth(0);
        this.textoTitulo.setDepth(1);
        //imagen interactiva
        this.btnPlay = this.add.image(400, 350, 'boton').setInteractive({UserActivation: true});
        const txtTitulo = this.add.text(400, 350, 'JUGAR',{
            fontSize: '30px',
            color: '#121212',
            fontStyle: 'bold'}
        ).setOrigin(0.5);
        //layer del boton
        this.btnPlay.setDepth(1);
        txtTitulo.setDepth(2);
        //interacciones del boton
        this.btnPlay.on('pointerover',()=>{
            this.btnPlay.setAlpha(1);//cambiar la opacidad al pasar el mouse por encima
        });
        this.btnPlay.on('pointerout',()=>{
            this.btnPlay.setAlpha(0.7);//volver a la opacidad normal al quitar el mouse
        });
        //iniciar el juego al hacer click
        this.btnPlay.on('pointerdown',()=>{
            this.sound.play('click');
            // Evitamos múltiples clics durante la transición desactivando el botón
            this.btnPlay.disableInteractive();
            // Efecto de desvanecimiento a negro (fade out) durante 500 milisegundos
            this.cameras.main.fadeOut(500, 0, 0, 0);
            // Efecto de desvanecimiento de audio sincronizado con la pantalla
            this.tweens.add({
                targets: this.bgMusic,
                volume: 0,
                duration: 500
            });
            // Cambiamos de escena una vez que el desvanecimiento termina
            this.cameras.main.once('camerafadeoutcomplete', () => {
                this.bgMusic.stop();
                this.scene.start('IngresoNombre');
            });
        });
    }
    update ()
    {
        for (let i = 0; i < this.sprites.length; i++)
        {
            const p = this.sprites[i];
            const sprite = p.s;
            p.wobble += p.wobbleSpeed;
            sprite.x += p.speedX + Math.sin(p.wobble) * p.wobbleAmp;
            sprite.y += p.speedY + Math.cos(p.wobble) * 0.3;
            // si sale por la derecha, reaparece por la izquierda
            if (sprite.x > 864)
            {
                sprite.x = -64;
                sprite.y = Phaser.Math.Between(0, 600);
            }
        }
    }
}