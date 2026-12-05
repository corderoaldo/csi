// =========================================================
// 1. CONFIGURACIÓN DE FIREBASE (Pega aquí tus datos reales)
// =========================================================
const FIREBASE_CONFIG = {
  apiKey: "AIzaSyBh_fo7CJigvI9Nd_gT6PDVaajjrx6ePs4",
  authDomain: "csi-inmunologico.firebaseapp.com",
  databaseURL: "https://csi-inmunologico-default-rtdb.firebaseio.com",
  projectId: "csi-inmunologico",
  storageBucket: "csi-inmunologico.firebasestorage.app",
  messagingSenderId: "1091821160416",
  appId: "1:1091821160416:web:e08c7d7247a1e5368f8d85"
};

let db = null;
let isOfflineMode = false;

function initFirebase() {
  if (!FIREBASE_CONFIG.apiKey || FIREBASE_CONFIG.apiKey === "TU_API_KEY") {
    console.warn("Firebase no configurado. Iniciando en MODO LOCAL / DEMO.");
    isOfflineMode = true;
    return false;
  }
  try {
    if (!firebase.apps.length) {
      firebase.initializeApp(FIREBASE_CONFIG);
    }
    db = firebase.database();
    return true;
  } catch (err) {
    console.error("Error conectando a Firebase, activando modo offline:", err);
    isOfflineMode = true;
    return false;
  }
}

// =========================================================
// 2. DATOS DEL JUEGO: CSI INMUNOLÓGICO (CASO #07 - LLA)
// =========================================================
const GAME_DATA = {
  totalSeconds: 600, // 10 minutos = 100 HP (6 seg por HP)
  penalties: {
    strikeMajor: 34,   // -34 HP (-3m 24s)
    strikeMinor: 20,   // -20 HP (-2m 00s)
    wrongCard: 15,     // -15 HP (-1m 30s)
    reviveBonus: 50,   // +50 HP (+5m 00s)
    stationBonus: 5    // +5 HP (+30s)
  },

  roles: {
    forense: {
      id: "forense",
      name: "Forense",
      icon: "🔬",
      act1Clue: "Frotis sanguíneo: invasión masiva de linfoblastos gigantes con núcleo inmaduro. Glóbulos rojos y plaquetas por los suelos.",
      act2Level: 2,
      act3Step: 1
    },
    inmunologo: {
      id: "inmunologo",
      name: "Inmunólogo",
      icon: "🛡️",
      act1Clue: "Niveles de anticuerpos IgG y neutrófilos casi en cero. El MHC Clase II no está presentando bacterias externas.",
      act2Level: 3,
      act3Step: 4
    },
    fisiologo: {
      id: "fisiologo",
      name: "Fisiólogo",
      icon: "🫀",
      act1Clue: "Los linfocitos B no están fabricando autoanticuerpos contra tejidos sanos; el problema es que las células ni siquiera logran madurar.",
      act2Level: 4,
      act3Step: 5
    },
    genetista: {
      id: "genetista",
      name: "Genetista",
      icon: "🧬",
      act1Clue: "Biopsia de médula ósea roja: fábrica saturada por proliferación descontrolada de células propias mutadas. No hay partículas virales externas.",
      act2Level: 1,
      act3Step: 3
    },
    biomedico: {
      id: "biomedico",
      name: "Ing. Biomédico",
      icon: "⚙️",
      act1Clue: "El paciente presenta anemia, sangrados e infecciones graves porque la médula está ocupada por células inmaduras que evaden la vigilancia de los linfocitos T CD8+.",
      act2Level: 5,
      act3Step: 2
    }
  },

  suspects: [
    {
      id: 1,
      alias: "El Motín Interno",
      subtitle: "Linfoblasto Mutado (LLA)",
      profile: "Proliferación descontrolada de linfoblastos inmaduros en médula ósea roja.",
      isCulprit: true,
      icon: "🩸"
    },
    {
      id: 2,
      alias: "El Fuego Amigo",
      subtitle: "Autoanticuerpos (Lupus)",
      profile: "Linfocitos B hiperactivos que pierden tolerancia y atacan tejidos propios.",
      isCulprit: false,
      icon: "🔥"
    },
    {
      id: 3,
      alias: "La Invasión Extranjera",
      subtitle: "Sepsis Bacteriana",
      profile: "Microorganismo extracelular que dispara inflamación aguda y neutrófilos.",
      isCulprit: false,
      icon: "🦠"
    },
    {
      id: 4,
      alias: "El Saboteador Viral",
      subtitle: "Virus Linfotrópico (VIH/VEB)",
      profile: "Agente intracelular que infecta directamente y destruye linfocitos maduros.",
      isCulprit: false,
      icon: "☣️"
    },
    {
      id: 5,
      alias: "La Fábrica sin Insumos",
      subtitle: "Anemia Ferropénica Severa",
      profile: "Falla metabólica por déficit de hierro que reduce solo los glóbulos rojos.",
      isCulprit: false,
      icon: "📉"
    }
  ],

  act2Levels: [
    {
      level: 1,
      roleId: "genetista",
      label: "Nivel 1: Molecular",
      cards: [
        {
          id: "g_ok",
          title: "Mutación en hemocitoblasto/linfoblasto",
          desc: "Bloquea la maduración celular y provoca división sin freno.",
          correct: true
        },
        {
          id: "g_f1",
          title: "Inserción de ARN viral en el núcleo",
          desc: "Secuestra la maquinaria genética para replicar partículas infecciosas.",
          correct: false
        },
        {
          id: "g_f2",
          title: "Deleción del gen de la globina",
          desc: "Impide ensamblar hemoglobina funcional dentro de los glóbulos rojos.",
          correct: false
        }
      ]
    },
    {
      level: 2,
      roleId: "forense",
      label: "Nivel 2: Celular y Tisular",
      cards: [
        {
          id: "fo_ok",
          title: "Saturación de tejido mieloide",
          desc: "Linfoblastos gigantes desplazan a eritrocitos y plaquetas en médula ósea.",
          correct: true
        },
        {
          id: "fo_f1",
          title: "Destrucción de folículos linfoides",
          desc: "Necrosis en los centros germinales del bazo que frena la filtración sanguínea.",
          correct: false
        },
        {
          id: "fo_f2",
          title: "Infiltración fibrosa en estroma",
          desc: "Endurecimiento de la red reticular que atrapa a los leucocitos maduros.",
          correct: false
        }
      ]
    },
    {
      level: 3,
      roleId: "inmunologo",
      label: "Nivel 3: Fallo de Vigilancia",
      cards: [
        {
          id: "in_ok",
          title: "Evasión de Linfocitos T CD8+ y MHC-I",
          desc: "Sin linfocitos B ni T maduros, no hay anticuerpos ni defensa efectiva.",
          correct: true
        },
        {
          id: "in_f1",
          title: "Hiperactivación de linfocitos Treg e IL-10",
          desc: "Exceso de señales antiinflamatorias que apagan prematuramente la respuesta inmune.",
          correct: false
        },
        {
          id: "in_f2",
          title: "Desgranulación masiva por IgE",
          desc: "Liberación descontrolada de histamina que colapsa los vasos sanguíneos.",
          correct: false
        }
      ]
    },
    {
      level: 4,
      roleId: "fisiologo",
      label: "Nivel 4: Integración Sistémica",
      cards: [
        {
          id: "fi_ok",
          title: "Crisis Óseo-Cardiovascular",
          desc: "Médula bloqueada impide transporte de oxígeno y coagulación sanguínea.",
          correct: true
        },
        {
          id: "fi_f1",
          title: "Colapso Neuro-Endocrino",
          desc: "Falla en el eje hipotálamo-suprarrenal que dispara cortisol y bloquea la fiebre.",
          correct: false
        },
        {
          id: "fi_f2",
          title: "Ruptura de barrera digestiva",
          desc: "Pérdida de microbiota intestinal que permite el paso de toxinas a la linfa.",
          correct: false
        }
      ]
    },
    {
      level: 5,
      roleId: "biomedico",
      label: "Nivel 5: Homeostasis",
      cards: [
        {
          id: "bi_ok",
          title: "Ruptura de equilibrio dinámico",
          desc: "El cuerpo no puede frenar la proliferación solo; requiere terapia dirigida.",
          correct: true
        },
        {
          id: "bi_f1",
          title: "Agotamiento metabólico transitorio",
          desc: "Déficit energético celular reversible mediante reposo y suplementación nutricional.",
          correct: false
        },
        {
          id: "bi_f2",
          title: "Atrofia tímica acelerada",
          desc: "Reducción temporal del timo que se compensa estimulando los ganglios linfáticos.",
          correct: false
        }
      ]
    }
  ],

  act3Stations: [
    {
      step: 1,
      roleId: "forense",
      title: "Estación 1: Obtención Celular",
      options: [
        {
          id: "s1_ok",
          title: "Aféresis de linfocitos T",
          desc: "Filtrar sangre del paciente para aislar sus propios linfocitos T sanos.",
          correct: true
        },
        {
          id: "s1_f1",
          title: "Aspirado de linfoblastos",
          desc: "Extraer células tumorales de médula para intentar madurarlas in vitro.",
          correct: false
        },
        {
          id: "s1_f2",
          title: "Transfusión de neutrófilos",
          desc: "Aislar granulocitos de donante para fagocitar las células mutadas.",
          correct: false
        }
      ]
    },
    {
      step: 2,
      roleId: "biomedico",
      title: "Estación 2: Diseño Receptor CAR",
      options: [
        {
          id: "s2_ok",
          title: "Receptor quimérico sintético",
          desc: "Unir la región Fab de un anticuerpo con el dominio activador del linfocito T.",
          correct: true
        },
        {
          id: "s2_f1",
          title: "Bloqueador de MHC Clase II",
          desc: "Forzar a la célula tumoral a presentar antígenos externos.",
          correct: false
        },
        {
          id: "s2_f2",
          title: "Inhibidor de región bisagra",
          desc: "Crear anticuerpos rígidos que neutralicen toxinas circulantes en plasma.",
          correct: false
        }
      ]
    },
    {
      step: 3,
      roleId: "genetista",
      title: "Estación 3: Reprogramación y Expansión",
      options: [
        {
          id: "s3_ok",
          title: "Inserción genética y cultivo",
          desc: "Introducir el gen del CAR en el linfocito T y multiplicar millones de copias.",
          correct: true
        },
        {
          id: "s3_f1",
          title: "Silenciamiento de IL-10",
          desc: "Editar el genoma celular para eliminar cualquier freno antiinflamatorio.",
          correct: false
        },
        {
          id: "s3_f2",
          title: "Clonación de células plasmáticas",
          desc: "Reproducir linfocitos B en laboratorio para secretar IgM masiva.",
          correct: false
        }
      ]
    },
    {
      step: 4,
      roleId: "inmunologo",
      title: "Estación 4: Infusión y Memoria",
      options: [
        {
          id: "s4_ok",
          title: "Ataque dirigido y vigilancia",
          desc: "Reinfundir las CAR-T para destruir leucemia y dejar células de memoria activas.",
          correct: true
        },
        {
          id: "s4_f1",
          title: "Neutralización por complemento",
          desc: "Inyectar suero hiperinmune que marque bacterias sin tocar células propias.",
          correct: false
        },
        {
          id: "s4_f2",
          title: "Activación tímica secundaria",
          desc: "Enviar las células modificadas al timo para que aprendan tolerancia central.",
          correct: false
        }
      ]
    },
    {
      step: 5,
      roleId: "fisiologo",
      title: "Estación 5: Freno y Homeostasis",
      options: [
        {
          id: "s5_ok",
          title: "Regulación por Treg e IL-10",
          desc: "Detener la inflamación tras eliminar el tumor para reactivar la médula ósea.",
          correct: true
        },
        {
          id: "s5_f1",
          title: "Supresión total con cortisol",
          desc: "Administrar esteroides en dosis altas para apagar todo el sistema inmune.",
          correct: false
        },
        {
          id: "s5_f2",
          title: "Hiperproducción de eritropoyetina",
          desc: "Forzar al riñón a fabricar glóbulos rojos sin limpiar antes la médula.",
          correct: false
        }
      ]
    }
  ]
};

function formatTime(sec) {
  const s = Math.max(0, Math.floor(sec));
  const m = Math.floor(s / 60);
  const r = s % 60;
  return `${String(m).padStart(2, "0")}:${String(r).padStart(2, "0")}`;
}

function secondsToHP(sec) {
  return Math.max(0, Math.min(100, Math.ceil(sec / 6)));
}
