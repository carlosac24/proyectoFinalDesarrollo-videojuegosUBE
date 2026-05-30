class Menu extends Phaser.Scene{
    constructor(){
        super('Menu');
    }
    preload(){
        this.load.image('fondoMenu','/assets/img/MenuCastle.jpg');
        this.load.image('boton','/assets/img/btnMenu.png');

    }
    create(){
        this.add.image(250,250,'fondoMenu');
        this.textoTitulo = this.add.text(100,40,'El Rey Demonio', {
            fontSize: '32px', 
            color: '#fff', 
            fontStyle: 'bold'});
        //añadir el fondo del menu, con un rectangulo
        this.fondo = this.add.graphics();  
        this.fondo.fillStyle(0x000000, 0.5);
        this.fondo.fillRoundedRect(65, 35, 350, 40, 10);  
        //layer orden de los elementos, para que el texto y el boton se vean por encima del fondo
        this.fondo.setDepth(0);
        this.textoTitulo.setDepth(1);
        //imagen interactiva
        this.btnPlay = this.add.image(250,250,'boton').setInteractive({UserActivation: true});
        const txtTitulo = this.add.text(200,235,'JUGAR',{
            fontSize: '30px',
            color: '#121212',
            fontStyle: 'bold'}
        );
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
        //Iniciar el juego al hacer click
        this.btnPlay.on('pointerdown',()=>{
            this.scene.start('Nivel1');//cambiar 'Nivel1' por el nombre de tu escena de juego
        });

    }
}   
