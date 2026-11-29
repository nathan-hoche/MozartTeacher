// French message catalog. This file is the source of truth for the shape of
// both catalogs: `en.ts` is typed against it, so a missing translation is a
// TypeScript error rather than a stray key at runtime.

export const fr = {
  meta: {
    home: "Mozart Teacher — apprendre le piano de zéro",
    lessons: "Leçons — Mozart Teacher",
    reading: "Lire les notes — Mozart Teacher",
    play: "Jouer un morceau — Mozart Teacher",
    setup: "Réglages audio — Mozart Teacher",
    description:
      "Huit courtes leçons, un lecteur de notes qui écoute votre piano et des morceaux à jouer. Apprenez à lire la musique et à la jouer, de zéro.",
  },

  nav: {
    lessons: "Leçons",
    reading: "Lire les notes",
    play: "Jouer",
    micOn: "Micro actif",
    micStarting: "Ouverture…",
    micDenied: "Micro bloqué",
    micOff: "Micro coupé",
    micOnShort: "Actif",
    micOffShort: "Micro",
    startListening: "Laisser l'appli entendre votre piano",
    stopListening: "Arrêter l'écoute",
    language: "Langue",
    settings: "Réglages",
  },

  footer: {
    privacy: "L'audio est analysé dans votre navigateur. Rien n'est enregistré ni envoyé.",
    settings: "Réglages",
    tagline: "Pensé pour progresser sur votre piano",
  },

  common: {
    minutes: "{{count}} min",
    noteCount_one: "{{count}} note",
    noteCount_other: "{{count}} notes",
    start: "Commencer",
    continue: "Continuer",
    finish: "Terminer",
    skip: "Passer",
    hearIt: "♪ Écouter",
    showKey: "Montrer la touche",
    hideKey: "Cacher la touche",
    level: "Niveau {{level}}",
    lessonNumber: "Leçon {{number}}",
    exactOctave: "octave exacte",
    anyOctave: "toutes octaves",
  },

  home: {
    eyebrow: "De zéro, sur votre propre piano",
    hero1: "La musique ressemble à",
    hero2: "un code secret.",
    hero3: "Pas du tout.",
    intro:
      "Huit courtes leçons vous emmènent de la découverte de la note du milieu du clavier à votre première mélodie. L'appli écoute via votre microphone : vous travaillez sur votre vrai piano — sans câble MIDI, sans deviner, sans professeur.",
    startLesson: "Commencer : {{title}}",
    continueLesson: "Continuer : {{title}}",
    tryReading: "Essayer de lire une note",
    firstLessonHint: "La première leçon prend environ six minutes. Vous pouvez la faire ce soir.",
    progressLine_one:
      "{{completed}} leçon sur {{total}} terminée · série de {{count}} jour",
    progressLine_other:
      "{{completed}} leçons sur {{total}} terminées · série de {{count}} jours",
    noMic: "Pas de microphone ? Le clavier de l'ordinateur fait office de secours :",
    keyboardLegend: "= {{names}}",
    mapTitle: "La carte de votre piano",
    mapText:
      "Chaque {{note}} est juste à gauche d'un groupe de deux touches noires. Cliquez sur une touche pour l'entendre.",
    mapLink: "Leçon 1 : trouver ses repères →",
    toolReadingTitle: "Lecture de notes",
    toolReadingText:
      "Une note apparaît sur la portée. Jouez-la. L'appli suit votre précision et votre rapidité pour chaque note.",
    toolReadingCta: "Ouvrir l'exercice →",
    toolPlayTitle: "Jouer un morceau",
    toolPlayText:
      "Des morceaux classés par niveau, du plus simple au plus complet. La musique attend que vous trouviez chaque touche.",
    toolPlayCta: "Ouvrir le lecteur →",
    toolSetupTitle: "Réglages audio",
    toolSetupText:
      "Vérifiez que l'appli entend bien votre piano, où placer l'ordinateur, et voyez la détection en direct.",
    toolSetupCta: "Ouvrir les réglages →",
    statStreak: "Série de jours",
    statAnswered: "Notes jouées",
    statAccuracy: "Précision",
    toolRhythmTitle: "Tenir le tempo",
    toolRhythmText:
      "Le métronome donne le rythme, vous le suivez. Le micro — ou la barre d'espace — mesure votre régularité.",
    toolEarTitle: "Oreille",
    toolEarText:
      "Écoutez une note ou un intervalle et retrouvez-le sur le clavier. Sans partition.",
    toolRhythmCta: "Ouvrir l'exercice →",
    toolEarCta: "Ouvrir l'oreille →",
    logTitle: "Dernières séances",
    logEmpty: "Rien encore. Terminez un exercice et votre journal se remplit.",
    logAll: "Tout voir dans les réglages →",
  },

  path: {
    title: "Le parcours",
    subtitle: "Court, progressif, et fait pour être joué — pas seulement lu.",
    complete: "{{completed}} / {{total}} terminées",
    levelFoundation: "Fondations",
    levelReading: "Lecture",
    levelPlaying: "Jeu",
    levelTitle1: "Trouver les notes",
    levelTitle2: "Lire la page",
    levelTitle3: "Jouer de la musique",
    best: "record {{percent}} %",
    drill: "exercice",
    readingOnly: "lecture",
  },

  mic: {
    title: "Microphone",
    live: "en direct",
    off: "coupé",
    clarity: "{{hz}} Hz · {{percent}} % net",
    waiting: "en attente d'une note",
    notListening: "n'écoute pas",
    listening: "Écoute en cours",
    enable: "Laisser l'appli entendre votre piano",
    opening: "Ouverture du microphone…",
    privacy:
      "Autorisez l'accès au microphone quand le navigateur le demande. Rien n'est enregistré ni envoyé — l'audio est analysé dans cet onglet puis oublié.",
    errorDenied:
      "L'accès au microphone a été bloqué. Autorisez-le dans la barre d'adresse, puis réessayez.",
    errorNotFound: "Aucun microphone détecté. Vérifiez qu'un micro est branché.",
    errorGeneric:
      "Impossible d'ouvrir le microphone. Fermez les autres applis qui l'utilisent et réessayez.",
    errorUnsupported: "Ce navigateur ne peut pas accéder au microphone.",
  },

  keyboard: {
    aria: "Clavier de piano",
    range: "Clavier de {{low}} à {{high}}",
  },

  drill: {
    sightReading: "Lecture à vue",
    findNote: "Trouver la note",
    ready: "Prêt ?",
    step1Staff:
      "Une note apparaît sur la portée. Identifiez-la, puis jouez-la sur votre piano.",
    step1Play: "Un nom de note apparaît. Trouvez et jouez cette touche sur votre piano.",
    step2:
      "L'appli écoute via votre microphone et vous dit ce qu'elle a entendu. Les fausses notes ne sont pas graves — c'est comme ça qu'elle sait quoi vous faire travailler.",
    step3:
      "{{count}} notes par série. Vous pouvez arrêter à tout moment ; la progression est enregistrée dans ce navigateur.",
    start: "Commencer ({{count}} notes)",
    micOffHint:
      "Sans microphone, répondez en cliquant les touches à l'écran, ou avec A S D F G sur le clavier de l'ordinateur.",
    roundComplete: "Série terminée",
    resultClean: "C'était propre.",
    resultSolid: "Du bon travail.",
    resultLearning: "Bien — les fausses notes apprennent plus.",
    accuracy: "Précision",
    bestStreak: "Meilleure série",
    avgAnswer: "Temps moyen",
    seconds: "{{value}} s",
    weakest:
      "Note la plus fragile de cette série : {{note}}. Elle sera renforcée dans la prochaine.",
    again: "Recommencer",
    trebleClef: "Clé de sol",
    bassClef: "Clé de fa",
    playThisNote: "Jouez cette note",
    whichNote: "Quelle est cette note ? Jouez-la.",
    findByName: "Trouvez-la par son nom — l'indice ci-dessous peut aider.",
    playPiano: "Jouez votre piano — écoute en cours",
    micOffBar:
      "Microphone coupé — cliquez une touche ou utilisez A–K au clavier",
    streak: "Série",
    answered: "Répondu",
    best: "Record",
    readingTip: "Astuce de lecture",
    tipStaff:
      "Ne devinez pas la forme. Ancrez-vous sur une note que vous connaissez — {{note}}, ou la ligne la plus proche — puis comptez un cran par ligne ou interligne.",
    tipPlay:
      "Trouvez un groupe de deux touches noires. {{note}} est la touche blanche juste à gauche. Puis montez les touches blanches : {{scale}}.",
    yourNotes: "Vos notes",
    correct: "Oui — {{note}}",
    wrong: "Vous avez joué {{played}}. La réponse est {{target}} — {{distance}}.",
    sameNote: "la même note",
    above: "plus haut",
    below: "plus bas",
    oneKey: "une touche {{direction}}",
    keysAway: "{{count}} touches {{direction}}",
    octaveAway: "une octave {{direction}}",
  },

  player: {
    start: "Commencer — la musique vous attend",
    listenFirst: "♪ Écouter d'abord",
    noteCountBpm: "{{count}} notes · {{bpm}} bpm quand vous serez prêt pour le tempo",
    noteOf: "Note {{current}} sur {{total}}",
    showNames: "Afficher les noms",
    hideNames: "Cacher les noms",
    playNote: "Jouez {{note}} — la note surlignée.",
    correct: "Oui — continuez",
    hearThisNote: "♪ Écouter cette note",
    doneEyebrow: "Vous l'avez joué",
    doneClean:
      "Toutes les notes, du premier coup. Essayez maintenant avec le métronome à tempo lent — jouer régulier est la prochaine compétence.",
    doneErrors_one:
      "{{count}} fausse note en route. C'est normal : rejouez-le deux fois et elle disparaîtra.",
    doneErrors_other:
      "{{count}} fausses notes en route. C'est normal : rejouez-le deux fois et elles disparaîtront.",
    playAgain: "Rejouer",
    hearWhole: "♪ Écouter le morceau entier",
    handRight: "Main droite",
    handLeft: "Main gauche",
    modeWait: "Attendre",
    modeTempo: "En rythme",
    startTempo: "Jouer en rythme",
    tempoHint: "le métronome donne le tempo et le morceau avance tout seul",
    leftSimplified: "accompagnement simplifié",
    listenBoth: "♪ Écouter les deux mains",
    countIn: "Décompte…",
    countInHint: "Quatre temps avant de commencer. Écoutez le métronome.",
    missed: "Raté — c'était {{note}}",
    hits_one: "{{count}} note réussie",
    hits_other: "{{count}} notes réussies",
    changeSettings: "Changer",

  },

  metronome: {
    start: "Lancer le métronome",
    stop: "Arrêter",
    bpm: "{{bpm}} bpm",
    hint: "Quatre temps par mesure, accent sur le premier. Comptez à voix haute : 1 – 2 – 3 – 4.",
    tempo: "Tempo en battements par minute",
  },

  reading: {
    eyebrow: "Entraînement",
    title: "Lire les notes, pas les formes",
    intro:
      "Les notes apparaissent une par une. Jouez-les sur votre piano et l'appli vous dit ce qu'elle a entendu. Elle repère discrètement les notes que vous ratez ou sur lesquelles vous hésitez, et les fait revenir plus souvent.",
    range: "Plage",
    trebleOctave: "Clé de sol · une octave",
    trebleOctaveNote: "la plage débutant",
    trebleLines: "Clé de sol · lignes",
    trebleLinesNote: "les lignes de la portée",
    trebleSpaces: "Clé de sol · interlignes",
    trebleSpacesNote: "les interlignes de la portée",
    bassOctave: "Clé de fa · une octave",
    bassOctaveNote: "plage main gauche",
    bassLines: "Clé de fa · lignes",
    bassLinesNote: "les lignes de la portée",
    exactOctave: "Exiger l'octave exacte",
    roundLength: "Longueur de la série",
  },

  playPage: {
    eyebrow: "Répertoire",
    title: "Jouer un vrai morceau",
    intro:
      "En mode attente, la musique s'arrête à chaque note jusqu'à ce que vous la jouiez. Rien ne vous échappe : vous pouvez chercher la touche, lire la portée et garder la mélodie dans l'oreille.",
    pulseTitle: "Ajoutez le pouls",
    pulseText:
      "Quand les notes sont sous vos doigts, jouez-les avec le métronome — une note par clic pour commencer, puis deux clics par note, puis le rythme réel.",
  },

  songbook: {
    eyebrow: "Répertoire",
    title: "Le répertoire",
    intro:
      "Des morceaux classés par niveau, du plus simple au plus complet. Chacun s'arrête à chaque note jusqu'à ce que vous la jouiez.",
    all: "Tous les niveaux",
    level: "Niveau {{level}}",
    notes: "{{count}} notes",
    new: "Nouveau",
    best: "Record {{percent}} %",
    back: "← Répertoire",
    categoryChildren: "Chansons",
    categoryTraditional: "Traditionnel",
    categoryClassical: "Classique",
    categoryChristmas: "Noël",
  },

  rhythm: {
    eyebrow: "Entraînement",
    title: "Tenir le tempo",
    intro:
      "Le métronome donne le pouls. Tapez dans vos mains ou jouez une note sur chaque temps, sans avancer ni reculer.",
    tempo: "Tempo",
    start: "Lancer l'exercice",
    stop: "Arrêter",
    countIn: "Préparez-vous…",
    play: "Tapez sur chaque temps",
    tap: "Taper",
    tapHint: "Sans micro : bouton Taper ou barre d'espace.",
    resultTitle: "Résultat",
    offset: "Décalage moyen : {{ms}} ms",
    offsetLabel: "Décalage moyen",
    accuracy: "Précision",
    again: "Recommencer",
    perfect: "pile",
    early: "tôt",
    late: "tard",
    miss: "raté",
    micHint: "Le micro écoute les attaques — jouez une note ou tapez dans vos mains.",
  },

  ear: {
    eyebrow: "Entraînement",
    title: "Oreille",
    intro:
      "Sans partition : l'appli joue, vous répondez. Deux exercices, deux compétences différentes.",
    tabNote: "Reproduire une note",
    tabInterval: "Reconnaître un intervalle",
    notePrompt: "Quelle note entendez-vous ? Jouez-la sur votre piano.",
    hearNote: "♪ Écouter la note",
    noteCorrect: "Oui — c'était {{note}}",
    noteWrong: "Ce n'est pas ça. Réessayez.",
    round: "Note {{current}} sur {{total}}",
    intervalPrompt: "Quel intervalle entendez-vous ?",
    hearInterval: "♪ Écouter l'intervalle",
    intervalCorrect: "Oui — {{name}}",
    intervalWrong: "C'était {{name}}.",
    next: "Question suivante",
    restart: "Recommencer",
    score: "{{correct}} / {{total}}",
    m2: "Seconde mineure",
    M2: "Seconde majeure",
    m3: "Tierce mineure",
    M3: "Tierce majeure",
    P4: "Quarte juste",
    P5: "Quinte juste",
    M6: "Sixte majeure",
    M7: "Septième majeure",
    P8: "Octave",
  },

  log: {
    title: "Journal de pratique",
    subtitle: "Vos dernières séances, avec la précision obtenue.",
    empty: "Rien encore. Terminez un exercice pour remplir le journal.",
    kindLesson: "Leçon",
    kindReading: "Lecture",
    kindPiece: "Morceau",
    kindRhythm: "Rythme",
    kindEar: "Oreille",
    accuracy: "{{percent}} %",
    notesCount: "{{count}} notes",
  },

  importPiece: {
    title: "Ajouter un morceau",
    intro:
      "Collez une mélodie et elle rejoint votre répertoire. Le morceau reste dans ce navigateur — il n'est jamais ajouté au dépôt.",
    format:
      "Format : C4:1 D4:1 E4:2 — une note et sa durée en temps, séparées par des espaces ou des virgules. Dièses : C#4.",
    titleField: "Titre",
    titleExample: "Ma chanson",
    composerField: "Artiste ou compositeur (facultatif)",
    bpmField: "Tempo (bpm)",
    notesField: "Main droite",
    leftField: "Main gauche (facultatif)",
    save: "Ajouter au répertoire",
    cancel: "Annuler",
    delete: "Supprimer",
    confirmDelete: "Supprimer ce morceau ?",
    errorTitle: "Donnez un titre au morceau.",
    errorNotes: "Ajoutez au moins quelques notes.",
    errorToken: "Note illisible : « {{token}} ».",
    showForm: "Ajouter un morceau",
    local: "local",
    notFound: "Ce morceau n'est plus disponible dans ce navigateur.",
    hint: "Morceau ajouté localement. Jouez-le à la vitesse qui vous convient.",
  },

  learn: {
    eyebrow: "Programme",
    title: "Huit leçons, dans l'ordre",
    intro:
      "Chaque leçon, c'est une idée et une chose à jouer. Suivez-les dans l'ordre : la lecture est cumulative, et sauter la géographie du clavier rend tout le reste plus difficile.",
    howTitle: "Comment travailler",
    how1Title: "Peu et souvent",
    how1Text:
      "Dix minutes concentrées par jour valent mieux qu'une heure le dimanche. Vos mains ont besoin de sommeil entre les séances, pas de volume.",
    how2Title: "Lent, c'est rapide",
    how2Text:
      "Si vous faites une erreur, le tempo est trop élevé. Ralentissez jusqu'à jouer régulièrement, puis accélérez un peu.",
    how3Title: "Les fausses notes informent",
    how3Text:
      "L'appli utilise vos erreurs pour choisir les exercices suivants. Ne sautez pas une note pour protéger votre score.",
  },

  lessonUI: {
    back: "← Toutes les leçons",
    complete: "terminée",
    best: "record {{percent}} %",
    nowPlay: "À vous de jouer",
    nowPlayText: "Votre tour au clavier. C'est ce qui ancre les choses.",
    finished: "Lecture terminée ?",
    finishedText:
      "Pas d'exercice dans cette leçon — marquez-la terminée quand les idées vous semblent claires.",
    markComplete: "Marquer comme terminée",
    completed: "Terminée ✓",
    previous: "Précédent",
    next: "Suivant",
    keepGoing: "Continuer",
    playFull: "Jouer un morceau complet →",
    tryAgain: "Réessayer",
    nextLabel: "Suivant : {{title}}",
  },

  settings: {
    eyebrow: "Préférences",
    title: "Réglages",
    intro:
      "Choisissez comment l'appli nomme les notes, et dans quelle langue elle s'adresse à vous.",
    noteNamesTitle: "Noms des notes",
    noteNamesText:
      "Tout suit ce choix : le clavier, la portée, les exercices et les corrections.",
    lettersName: "Lettres",
    lettersDesc: "C, D, E… la notation internationale.",
    solfegeName: "Solfège",
    solfegeDesc: "do, ré, mi… la notation française.",
    numbersName: "Chiffres",
    numbersDesc: "1 = do, 2 = ré… l'octave en exposant.",
    octaveNote: "Le chiffre indique l'octave : 4 correspond à {{note}}.",
    languageTitle: "Langue",
    languageText:
      "L'interface et les leçons existent en français et en anglais. Le français est la langue par défaut.",
    progressTitle: "Progression",
    progressText:
      "{{count}} notes jouées · {{percent}} % de précision. Stocké uniquement dans ce navigateur.",
    reset: "Réinitialiser la progression",
    resetConfirm: "Oui, tout effacer",
    cancel: "Annuler",
    audioTitle: "Audio",
    audioText:
      "Vérifiez que l'appli entend votre piano, et voyez la détection en direct.",
    audioLink: "Ouvrir les réglages audio →",
  },

  setup: {
    eyebrow: "Audio",
    title: "Vérifions que l'appli vous entend",
    intro:
      "Votre piano n'a pas de sortie MIDI : l'appli écoute donc par le microphone. Le micro d'un ordinateur portable suffit — un téléphone ou un micro USB fait mieux. Rien n'est enregistré.",
    step1Title: "Placez l'ordinateur",
    step1Text:
      "À moins d'un mètre du piano, capot ouvert, haut-parleurs détournés des touches. Le son rebondit sur les surfaces dures : un support doux derrière vous aide.",
    step2Title: "Autorisez le microphone",
    step2Text:
      "Cliquez sur le bouton et acceptez la demande du navigateur. Si vous l'avez bloqué par erreur, l'icône de micro dans la barre d'adresse permet de réinitialiser l'autorisation.",
    step3Title: "Jouez une note à la fois",
    step3Text:
      "La détection est monophonique : les notes seules sont très fiables, les accords non (pour l'instant). Laissez chaque note sonner une demi-seconde.",
    liveTitle: "Test en direct",
    liveText: "Jouez la note du milieu du clavier sur votre piano. La carte doit afficher {{note}}.",
    hearC4: "♪ Écouter un {{note}} de référence",
    lastNote: "Dernière note entendue",
    ready: "C'est bien {{note}} — vous pouvez commencer.",
    wrong:
      "Ce n'est pas {{note}}. Essayez la touche blanche à gauche d'un groupe de deux touches noires.",
    waiting: "En attente de votre note…",
    micOff: "Le microphone est coupé.",
    engineTitle: "Moteur audio",
    fieldMic: "Microphone",
    fieldPiano: "Son du piano",
    fieldRate: "Fréquence d'échantillonnage",
    fieldPitch: "Détection de hauteur",
    listening: "Écoute",
    opening: "Ouverture…",
    off: "Coupé",
    sampled: "Piano à queue enregistré",
    loading: "Chargement des échantillons…",
    synth: "Synthèse de secours (hors ligne)",
    notStarted: "Non démarré",
    progressTitle: "Progression",
    progressText:
      "{{count}} notes jouées · {{percent}} % de précision. Stocké uniquement dans ce navigateur.",
    reset: "Réinitialiser la progression",
    resetConfirm: "Oui, tout effacer",
    cancel: "Annuler",
    troubleTitle: "S'il ne vous entend pas",
    troubleQ1: "Il affiche la mauvaise note, souvent une octave à côté",
    troubleA1:
      "Les notes graves ont une fondamentale faible : le détecteur peut s'accrocher à un harmonique. Jouez plus près de l'ordinateur, ou une octave plus haut pendant l'exercice. {{range}} est la zone la plus fiable.",
    troubleQ2: "Le niveau reste à zéro",
    troubleA2:
      "Vérifiez que la demande du navigateur a été acceptée, qu'aucune autre appli n'utilise le micro, et que l'entrée n'est pas coupée dans les réglages son du système.",
    troubleQ3: "Il entend les sons du piano de l'appli",
    troubleA3:
      "Si vous passez les notes de référence par les haut-parleurs, le micro les entend. Utilisez un casque, ou baissez le volume de l'appli pendant l'exercice.",
    troubleQ4: "Les notes sont détectées deux fois",
    troubleA4:
      "Une note tenue avec beaucoup de réverbération peut se redéclencher. Relâchez la touche franchement et laissez une demi-seconde avant la suivante.",
    troubleQ5: "Il n'entend pas quand je joue doucement",
    troubleA5:
      "Le détecteur a un seuil de volume autour de −42 dBFS. Jouez à un volume de travail normal ; un jeu très doux demande un micro plus proche.",
  },
};

export type Messages = typeof fr;
