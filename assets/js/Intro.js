class Intro extends Phaser.Scene
{
    constructor ()
    {
        super('Intro');
    }
    init(data) 
    {
        // Recibe el nombre del jugador, o usa 'Guardián' por defecto en caso de un error
        this.playerName = data.nombre || 'Guardián';
    }
    preload ()
    {
        this.load.image('imagen1','./assets/img/Historia/era_paz1.png');
        this.load.image('imagen2','./assets/img/Historia/aparicion_rey2.png');
        this.load.image('imagen3','./assets/img/Historia/caida_guardianes3.png');
        this.load.image('imagen4','./assets/img/Historia/redencion4.png');
        this.load.image('imagen5','./assets/img/Historia/guerra.png');
        this.load.audio('intro_audio','./assets/audio/intro.mp3');
    }
    create  ()
    {
        const bgm = this.sound.add('intro_audio');
        bgm.play();
        const slides = [
            { key: 'imagen1', text: "Era un  dia ordinario como cualquier otro, hasta que..." },
            { key: 'imagen2', text: "Un poderoso ser maligno apareció y desató el caos..." },
            { key: 'imagen3', text: "Los guardianes del reino unieron fuerzas para detenerlo, pero, un extraño poder terminó transformando a los aliados en mounstros..." },
            { key: 'imagen5', text: "Cuando todo parecia perdido, un guerrero a punto de caer despertó un poder escondido..." },
            { key: 'imagen4', text: this.playerName +"!\n" + "utiliza este poder para acabar con los enemigos y purificar al reino, eres la última esperanza!" }
        ];
        // Dividimos la duración del audio entre las 4 imágenes (se usan 32s de respaldo si el audio es muy corto o falla al decodificar de inmediato)
        const durationSec = bgm.duration || 32; 
        const timePerSlide = (durationSec * 1000) / slides.length; 
        this.currentSlide = 0;
        // Elementos en pantalla (Inician con opacidad = 0)
        this.imageObj = this.add.image(400, 300, slides[0].key).setAlpha(0);
        this.textBg = this.add.graphics().setAlpha(0);
        this.textObj = this.add.text(400, 520, slides[0].text, {
            fontSize: '20px', color: '#fff', fontStyle: 'bold', align: 'center', wordWrap: { width: 700 }
        }).setOrigin(0.5).setAlpha(0);
        // Atajo para omitir la intro y saltar al Nivel1 con ESPACIO
        this.input.keyboard.once('keydown-SPACE', () => {
            bgm.stop();
            this.scene.start('Nivel1');
        });
        this.add.text(780, 596, 'Presiona ESPACIO para omitir', { fontSize: '14px', color: '#aaaaaa' }).setOrigin(1, 1);
        // Iniciamos la secuencia de fundidos
        this.mostrarSlide(slides, timePerSlide, bgm);
    }
    mostrarSlide (slides, timePerSlide, bgm)
    {
        // Si ya mostramos todas las partes, avanzamos de escena automáticamente
        if (this.currentSlide >= slides.length) {
            bgm.stop();
            this.scene.start('Nivel1');
            return;
        }
        const slide = slides[this.currentSlide];
        this.imageObj.setTexture(slide.key);
        // Ajustar imagen a 800x600 manteniendo la proporción (efecto similar a object-fit: cover en CSS)
        const scaleX = 800 / this.imageObj.width;
        const scaleY = 600 / this.imageObj.height;
        const scale = Math.max(scaleX, scaleY); 
        this.imageObj.setScale(scale);
        this.textObj.setText(slide.text);
        // Fondo semitransparente dinámico según el tamaño del texto para asegurar que se lea bien
        this.textBg.clear();
        this.textBg.fillStyle(0x000000, 0.6);
        const bounds = this.textObj.getBounds();
        this.textBg.fillRoundedRect(bounds.x - 10, bounds.y - 10, bounds.width + 20, bounds.height + 20, 10);
        // Preparamos el texto vacío para el efecto de máquina de escribir
        this.textObj.setText('');
        this.textObj.setAlpha(1);
        // Tiempos para el desvanecimiento
        const fadeTime = 1000;
        // Tiempo en pantalla (Duración de diapositiva menos los segundos que cuestan los Fades)
        const displayTime = Math.max(timePerSlide - (fadeTime * 2), 1000); 
        // Fase de Transición: Fade In (Fondo e Imagen) -> Escribir Texto -> Espera -> Fade Out
        this.tweens.add({
            targets: [this.imageObj, this.textBg],
            alpha: 1, // Aparecen
            duration: fadeTime,
            onComplete: () => {
                // Efecto de aparición lenta de texto (Máquina de escribir)
                let charIndex = 0;
                // El texto se terminará de escribir usando solo el 60% del tiempo de pantalla disponible
                const typingDelay = (displayTime * 0.6) / slide.text.length; 
                this.time.addEvent({
                    delay: typingDelay,
                    repeat: slide.text.length - 1,
                    callback: () => {
                        this.textObj.setText(slide.text.substring(0, charIndex + 1));
                        charIndex++;
                    }
                });
                this.time.delayedCall(displayTime, () => {
                    this.tweens.add({
                        targets: [this.imageObj, this.textObj, this.textBg],
                        alpha: 0, // Desaparecen
                        duration: fadeTime,
                        onComplete: () => {
                            this.currentSlide++;
                            this.mostrarSlide(slides, timePerSlide, bgm); // Repetir para la siguiente parte
                        }
                    });
                });
            }
        });
    }
    update ()
    {
    }
}