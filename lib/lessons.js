// Spanish God lesson library: short, ready-made phrase lessons in everyday Mexican Spanish.
// Works with no key and no internet (the phone's own Spanish voice reads them). With a key,
// "Practice with the tutor" turns a lesson into a role-play that uses these exact phrases.
// Every line was checked for spelling, accents (á é í ó ú ñ ü) and opening ¿ ¡ marks; test/lessons.test.js re-checks.
// Loaded as a plain <script> in the app (window.SGLessons) and with require() in the tests.
(function (root, make) { const m = make(); if (typeof module === 'object' && module.exports) module.exports = m; else root.SGLessons = m; })(this, function () {
  const LESSONS = [
    {
      id: 'greetings', title: 'Greetings and introductions', es: 'Saludos y presentaciones', level: 'Beginner', free: true,
      scene: 'Meeting someone new at a friend\'s party in Mexico City. You are a friendly guest.',
      items: [
        { es: 'Hola, ¿cómo estás?', en: 'Hi, how are you?' },
        { es: 'Muy bien, gracias. ¿Y tú?', en: 'Very well, thanks. And you?' },
        { es: 'Me llamo Ana. ¿Cómo te llamas?', en: 'My name is Ana. What\'s your name?', note: 'Literally "I call myself Ana."' },
        { es: 'Mucho gusto.', en: 'Nice to meet you.' },
        { es: 'Igualmente.', en: 'Likewise.' },
        { es: '¿De dónde eres?', en: 'Where are you from?' },
        { es: 'Soy de Estados Unidos.', en: 'I\'m from the United States.', note: 'Where you\'re from is who you are, so it uses "ser": soy de…' },
        { es: '¿Qué onda?', en: 'What\'s up?', note: 'Very Mexican and casual. Use it with friends, not with your boss.' },
        { es: 'Nos vemos mañana.', en: 'See you tomorrow.' },
      ],
    },
    {
      id: 'taqueria', title: 'At the taquería', es: 'En la taquería', level: 'Beginner', free: true,
      scene: 'Ordering at a busy taquería in Mexico City. You are the taquero (the person making the tacos). Speak to the customer as "usted".',
      items: [
        { es: 'Buenas tardes. ¿Qué me recomienda?', en: 'Good afternoon. What do you recommend?', note: '"Recomienda" is the "usted" form, polite with people serving you.' },
        { es: 'Me da tres tacos al pastor, por favor.', en: 'Can I have three al pastor tacos, please?', note: '"Me da…" (you give me…) is the everyday way to order in Mexico.' },
        { es: '¿Con todo?', en: 'With everything?', note: 'In a taquería, "todo" usually means onion and cilantro.' },
        { es: 'Sí, con todo, por favor.', en: 'Yes, with everything, please.' },
        { es: 'Sin cebolla, por favor.', en: 'No onion, please.' },
        { es: '¿Pica mucho la salsa?', en: 'Is the salsa very spicy?', note: '"Picar" = to be spicy (hot).' },
        { es: 'Un agua de horchata, por favor.', en: 'A horchata, please.', note: '"Agua" is feminine, but it takes "un" and "el" because it starts with a stressed a: el agua, un agua.' },
        { es: 'Para llevar, por favor.', en: 'To go, please.' },
        { es: '¿Cuánto le debo?', en: 'How much do I owe you?' },
      ],
    },
    {
      id: 'directions', title: 'Getting around', es: 'Cómo llegar', level: 'Beginner', free: false,
      scene: 'Asking for directions on a street in Guadalajara. You are a friendly local. Speak to the learner as "usted".',
      items: [
        { es: 'Disculpe, ¿dónde está el metro?', en: 'Excuse me, where is the metro?', note: 'Where a place or thing is uses "estar": ¿dónde está…?' },
        { es: '¿Está lejos?', en: 'Is it far?' },
        { es: 'Siga derecho dos cuadras.', en: 'Go straight for two blocks.' },
        { es: 'Dé vuelta a la derecha.', en: 'Turn right.', note: '"Dé" has an accent here: it\'s the command "give", not the word "de" (of).' },
        { es: 'Dé vuelta a la izquierda en la esquina.', en: 'Turn left at the corner.' },
        { es: 'Está enfrente del banco.', en: 'It\'s across from the bank.', note: 'de + el becomes "del".' },
        { es: 'Está a cinco minutos caminando.', en: 'It\'s a five-minute walk.' },
        { es: '¿Cuánto cuesta el boleto?', en: 'How much is the ticket?', note: 'In Mexico a ticket is a "boleto".' },
        { es: '¿Me puede ayudar? Estoy perdido.', en: 'Can you help me? I\'m lost.', note: 'A woman says "perdida".' },
      ],
    },
    {
      id: 'doctor', title: 'At the doctor', es: 'Con el doctor', level: 'Beginner', free: false,
      scene: 'A visit to a doctor\'s office in Mexico. You are the doctor: kind, calm, and you speak to the patient as "usted".',
      items: [
        { es: 'Me siento mal.', en: 'I feel sick.' },
        { es: 'Me duele la cabeza.', en: 'My head hurts.', note: '"Doler" works backwards like "gustar": the head hurts me.' },
        { es: 'Me duele el estómago.', en: 'My stomach hurts.' },
        { es: 'Tengo fiebre desde ayer.', en: 'I\'ve had a fever since yesterday.', note: 'Spanish uses the present with "desde": tengo… desde ayer.' },
        { es: 'Tengo tos y me duele la garganta.', en: 'I have a cough and my throat hurts.' },
        { es: 'Soy alérgico a la penicilina.', en: 'I\'m allergic to penicillin.', note: 'A woman says "alérgica".' },
        { es: 'Necesito una receta.', en: 'I need a prescription.', note: '"Receta" is both a prescription and a recipe.' },
        { es: '¿Cada cuánto tengo que tomar la medicina?', en: 'How often do I have to take the medicine?' },
        { es: '¿Dónde hay una farmacia?', en: 'Where is there a pharmacy?' },
      ],
    },
    {
      id: 'interview', title: 'Job interview', es: 'Entrevista de trabajo', level: 'Intermediate', free: false,
      scene: 'A job interview at an office in Monterrey. You are the interviewer: professional and friendly, and you speak to the learner as "usted".',
      items: [
        { es: 'Mucho gusto. Vengo a la entrevista.', en: 'Nice to meet you. I\'m here for the interview.' },
        { es: 'Tengo cinco años de experiencia en ventas.', en: 'I have five years of experience in sales.' },
        { es: 'Trabajo bien en equipo.', en: 'I work well on a team.' },
        { es: 'Me interesa mucho este puesto.', en: 'I\'m very interested in this position.', note: '"Interesar" works like "gustar": this job interests me.' },
        { es: 'Hablo inglés y estoy aprendiendo español.', en: 'I speak English and I\'m learning Spanish.' },
        { es: '¿Cuál es el horario?', en: 'What are the hours?' },
        { es: '¿Cuándo puedo empezar?', en: 'When can I start?' },
        { es: 'Gracias por su tiempo.', en: 'Thank you for your time.', note: '"Su" is the polite "your" (usted). After "por", use a noun or an infinitive: gracias por venir.' },
      ],
    },
    {
      id: 'inlaws', title: 'Meeting the in-laws', es: 'Conocer a los suegros', level: 'Intermediate', free: false,
      scene: 'Dinner at your partner\'s parents\' house in Puebla. You are the mother-in-law: warm, curious, a little protective. You speak to the learner as "tú" but they should use "usted" with you.',
      items: [
        { es: 'Mucho gusto, señora. Gracias por invitarme.', en: 'Nice to meet you, ma\'am. Thank you for inviting me.', note: 'gracias por + infinitive, with "me" stuck on the end: invitarme.' },
        { es: '¡Qué casa tan bonita!', en: 'What a lovely house!' },
        { es: 'Todo está delicioso.', en: 'Everything is delicious.', note: 'How food tastes right now uses "estar".' },
        { es: '¿Me pasa la sal, por favor?', en: 'Could you pass me the salt, please?' },
        { es: 'Tengo dos hermanos y una hermana.', en: 'I have two brothers and one sister.' },
        { es: 'Mis papás viven en Texas.', en: 'My parents live in Texas.', note: 'In Mexico "mis papás" means my parents (mom and dad).' },
        { es: '¿Cómo se conocieron ustedes?', en: 'How did you two meet?' },
        { es: 'Ya estoy lleno, gracias.', en: 'I\'m already full, thank you.', note: 'A woman says "llena".' },
        { es: 'Con permiso.', en: 'Excuse me.', note: 'Said when you leave the table or squeeze past someone.' },
      ],
    },
    {
      id: 'phone', title: 'On the phone', es: 'Por teléfono', level: 'Intermediate', free: false,
      scene: 'A phone call to a small business in Mexico. You answer the phone at the front desk and speak to the caller as "usted".',
      items: [
        { es: '¿Bueno?', en: 'Hello?', note: 'This is how people answer the phone in Mexico.' },
        { es: 'Hola, ¿se encuentra Carlos?', en: 'Hi, is Carlos there?' },
        { es: '¿De parte de quién?', en: 'Who\'s calling?' },
        { es: 'De parte de Sara.', en: 'This is Sara.' },
        { es: 'Un momento, por favor.', en: 'One moment, please.' },
        { es: 'No está. ¿Quiere dejar un mensaje?', en: 'He\'s not here. Would you like to leave a message?' },
        { es: '¿Puede hablar más despacio, por favor?', en: 'Could you speak more slowly, please?' },
        { es: 'Se cortó la llamada.', en: 'The call dropped.' },
        { es: 'Te marco más tarde.', en: 'I\'ll call you later.', note: 'In Mexico "marcar" (to dial) is the usual word for calling someone.' },
      ],
    },
    {
      id: 'market', title: 'At the market', es: 'En el mercado', level: 'Beginner', free: false,
      scene: 'Shopping at a market stall in Oaxaca. You are the seller: friendly, and happy to bargain a little.',
      items: [
        { es: '¿Cuánto cuesta esta camisa?', en: 'How much is this shirt?' },
        { es: '¿Cuánto cuestan los aguacates?', en: 'How much are the avocados?', note: 'More than one thing: cuesta becomes cuestan.' },
        { es: 'Me da un kilo de jitomates, por favor.', en: 'A kilo of tomatoes, please.', note: 'In Mexico red tomatoes are "jitomates"; "tomate" often means the green tomatillo.' },
        { es: 'Nada más estoy viendo, gracias.', en: 'I\'m just looking, thanks.' },
        { es: '¿Tiene una talla más grande?', en: 'Do you have a bigger size?' },
        { es: 'Está muy caro.', en: 'That\'s very expensive.' },
        { es: '¿Me hace un descuento?', en: 'Can you give me a discount?' },
        { es: '¿Aceptan tarjeta?', en: 'Do you take cards?' },
        { es: 'Me lo llevo.', en: 'I\'ll take it.', note: 'Pronouns go before the verb: me lo llevo.' },
      ],
    },
    {
      id: 'plans', title: 'Making plans', es: 'Hacer planes', level: 'Beginner', free: false,
      scene: 'Chatting with a friend about plans for the weekend. You are the friend.',
      items: [
        { es: '¿Qué vas a hacer el fin de semana?', en: 'What are you going to do this weekend?', note: 'voy / vas / va + a + verb = going to do something.' },
        { es: 'Voy a visitar a mi familia.', en: 'I\'m going to visit my family.', note: 'The second "a" is there because you visit a person.' },
        { es: 'Tengo que trabajar el sábado.', en: 'I have to work on Saturday.' },
        { es: '¿Quieres ir al cine conmigo?', en: 'Do you want to go to the movies with me?', note: 'con + mí becomes "conmigo".' },
        { es: '¡Claro que sí! ¿A qué hora?', en: 'Of course! What time?' },
        { es: '¿Nos vemos a las ocho?', en: 'Shall we meet at eight?' },
        { es: 'Hoy no puedo, pero mañana sí.', en: 'I can\'t today, but tomorrow I can.' },
        { es: 'Acabo de llegar a casa.', en: 'I just got home.', note: 'acabo de + verb = I just did it.' },
        { es: 'Tengo ganas de comer tacos.', en: 'I feel like eating tacos.' },
      ],
    },
    {
      id: 'serestar', title: 'Ser and estar', es: 'Ser y estar', level: 'Beginner', free: false,
      scene: 'WARMUP-LESSON',
      items: [
        { es: 'Soy maestra.', en: 'I\'m a teacher.', note: 'A job is what you are: ser. A man says "maestro".' },
        { es: 'Estoy cansado.', en: 'I\'m tired.', note: 'How you are right now: estar. A woman says "cansada".' },
        { es: 'Mi casa es grande.', en: 'My house is big.', note: 'What it is like: ser.' },
        { es: 'Mi casa está cerca del centro.', en: 'My house is near downtown.', note: 'Where it is: estar.' },
        { es: 'Estoy en el trabajo.', en: 'I\'m at work.' },
        { es: 'La fiesta es en mi casa.', en: 'The party is at my house.', note: 'The one exception: where an EVENT takes place uses ser.' },
        { es: 'Mi hermana es muy simpática.', en: 'My sister is very nice.' },
        { es: 'La sopa está fría.', en: 'The soup is cold.' },
      ],
    },
  ];
  const byId = (id) => LESSONS.find((l) => l.id === id) || null;
  // What the tutor is told when you tap "Practice with the tutor" on a lesson
  function lessonScene(l) {
    if (!l) return '';
    const list = l.items.map((i) => `${i.es} (${i.en})`).join(' | ');
    if (l.scene === 'WARMUP-LESSON') return `This warm-up is the lesson "${l.title}". Use THESE sentences for the drills (instead of their saved mistakes), one at a time: give the English and ask how they would say it in Spanish: ${list}`;
    return `${l.scene} This is practice for the lesson "${l.title}": steer the role-play so the learner gets to use these phrases, one or two at a time, and praise them when they do: ${list}`;
  }
  return { LESSONS, byId, lessonScene };
});
