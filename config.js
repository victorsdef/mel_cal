/* Personaliza aquí los textos y archivos de la experiencia. */
window.SHOW_CONFIG = {
  protagonist: "",
  signature: "Con admiración, alguien que cree en tu brillo",
  title: "El mundo es tu escenario",
  videos: {
    dance: "assets/videos/danza.webm",
    singing: "assets/videos/canto.webm"
  },
  audio: {
    opening: "assets/audio/apertura.mp3",
    applause: "assets/audio/aplausos.mp3",
    musicBox: "assets/audio/caja-musical.mp3"
  },
  images: {
    theatre: "assets/images/teatro.webp",
    garden: "assets/images/jardin.webp",
    universe: "assets/images/universo.webp"
  },
  transitionSeconds: 2.2,
  // Segundos del video de danza en que cambia la escenografía.
  acts: [
    { at: 0, id: "theatre", roman: "I", title: "El teatro", message: "Hay quienes necesitan palabras para expresarse. Tú encontraste otra manera de hacerlo." },
    { at: 12, id: "garden", roman: "II", title: "Danza entre pétalos", message: "Hay algo especial en las personas que disfrutan lo que hacen." },
    { at: 26, id: "universe", roman: "III", title: "Bailando entre estrellas", message: "Quizás no lo notes, pero tienes una forma muy bonita de brillar." },
    { at: 42, id: "voice", roman: "IV", title: "Tu voz", message: "Hay canciones que se escuchan y otras que se sienten." }
  ],
  particles: 70,
  optionalSingingAct: true
};
