import { useEffect, useMemo, useRef, useState } from "react";
import { BrailleCell } from "./components/BrailleCell";
import { senaiaApi } from "./services/api";
import { useProgress } from "./hooks/useProgress";
import { speakText } from "./utils/speech";

const TABS = [
  { id: "braille", label: "1. Academia Braille" },
  { id: "lsa", label: "2. Academia LSA" },
  { id: "juegos", label: "3. Juegos y desafíos" },
  { id: "asistente", label: "4. Asistente IA" },
  { id: "progreso", label: "5. Mi aprendizaje" },
  { id: "lectura", label: "6. Guías y lectura" },
];

const FALLBACK_GUIDES = [
  {
    id: "guia-braille-fundamentos",
    titulo: "Cómo funciona la celda Braille de 6 puntos",
    modulo: "braille",
    tiempo_lectura: "3 min",
    resumen: "Estructura de la celda, numeración de puntos y estrategias de lectura táctil.",
    secciones: [
      {
        subtitulo: "Organización espacial",
        parrafos: [
          "La celda Braille estándar organiza 6 puntos en dos columnas de 3: columna izquierda (1, 2, 3 de arriba hacia abajo) y columna derecha (4, 5, 6 de arriba hacia abajo).",
          "Al practicar en pantalla, conviene nombrar siempre la posición y el número del punto para no depender solo del color.",
        ],
      },
      {
        subtitulo: "Patrones frecuentes para memorizar",
        parrafos: [
          "Las primeras diez letras (A–J) usan solo las filas superior y media (puntos 1, 2, 4, 5).",
          "Al sumar el punto 3 se forman las letras K–T, y al sumar los puntos 3 y 6 aparecen U–Z (con la Ñ en su posición del alfabeto español).",
        ],
      },
    ],
    nota_alcance: "Material introductorio de apoyo; la lectura táctil real requiere práctica con relieve físico.",
  },
  {
    id: "guia-lsa-marco",
    titulo: "LSA: lengua natural y marcas no manuales",
    modulo: "lsa",
    tiempo_lectura: "4 min",
    resumen: "Diferencias con el español escrito, rol de la expresión facial y pautas de respeto.",
    secciones: [
      {
        subtitulo: "No es español señado",
        parrafos: [
          "La Lengua de Señas Argentina (LSA) tiene gramática y sintaxis propias; no equivale a traducir palabra por palabra ni a deletrear todo.",
          "En Argentina, la Ley 27.710 reconoce la LSA como lengua natural de las personas sordas.",
        ],
      },
      {
        subtitulo: "Componentes manuales y no manuales",
        parrafos: [
          "El sentido de una seña combina configuración de la mano, ubicación, movimiento y orientación con elementos no manuales: cejas, mirada, postura y expresión facial.",
          "Si necesitás pedir aclaración, priorizá el contacto visual y solicitá repetir o bajar el ritmo.",
        ],
      },
    ],
    nota_alcance: "Guía conceptual; los videos y ejemplos finales requieren validación por referentes de LSA.",
  },
  {
    id: "guia-wcag-inclusion",
    titulo: "Diseño accesible en interfaces educativas",
    modulo: "accesibilidad",
    tiempo_lectura: "3 min",
    resumen: "Teclado, lectores de pantalla, contraste y redundancia sensorial en SeñaIA.",
    secciones: [
      {
        subtitulo: "Nunca dependas de un solo sentido",
        parrafos: [
          "Toda celda o tarjeta debe ofrecer texto alternativo descriptivo y, cuando aporte, lectura opcional con síntesis de voz.",
        ],
      },
      {
        subtitulo: "Navegación predecible",
        parrafos: [
          "Conservá el foco visible, objetivos táctiles cómodos y regiones de anuncio para validar acciones sin interrumpir el flujo.",
        ],
      },
    ],
    nota_alcance: "Criterios orientativos alineados con WCAG 2.2 para el MVP.",
  },
];

export default function App() {
  const [activeTab, setActiveTab] = useState("braille");
  const [backendOk, setBackendOk] = useState(null);
  const tabRefs = useRef([]);

  // Braille
  const [alphabet, setAlphabet] = useState([]);
  const [selectedLetter, setSelectedLetter] = useState("A");
  const [userDots, setUserDots] = useState([]);
  const [brailleFeedback, setBrailleFeedback] = useState("");

  // LSA
  const [vocabulary, setVocabulary] = useState([]);
  const [lsaCategory, setLsaCategory] = useState("");
  const [lsaSearch, setLsaSearch] = useState("");

  // Juegos
  const [exercises, setExercises] = useState([]);

  // Lectura
  const [guides, setGuides] = useState(FALLBACK_GUIDES);
  const [guideModule, setGuideModule] = useState("");
  const [guideSearch, setGuideSearch] = useState("");

  // Asistente
  const [question, setQuestion] = useState("");
  const [level, setLevel] = useState("inicial");
  const [assistantResponse, setAssistantResponse] = useState(null);

  // Progreso persistente (localStorage)
  const {
    completedLetters,
    exerciseResults,
    markLetterCompleted,
    saveExerciseResult,
    resetProgress,
  } = useProgress();

  const [resetNotice, setResetNotice] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    const fetchGuides =
      typeof senaiaApi.getReadingGuides === "function"
        ? senaiaApi.getReadingGuides().catch(() => FALLBACK_GUIDES)
        : Promise.resolve(FALLBACK_GUIDES);

    Promise.all([
      senaiaApi.getHealth().then(() => true).catch(() => false),
      senaiaApi.getBrailleAlphabet().catch(() => []),
      senaiaApi.getLsaVocabulary().catch(() => []),
      senaiaApi.getExercises().catch(() => []),
      fetchGuides,
    ]).then(([health, brailleData, lsaData, exData, guidesData]) => {
      setBackendOk(health);
      setAlphabet(brailleData);
      setVocabulary(lsaData);
      setExercises(exData);
      if (Array.isArray(guidesData) && guidesData.length > 0) {
        setGuides(guidesData);
      }
    });
  }, []);

  const currentBrailleItem = useMemo(
    () => alphabet.find((item) => item.letra === selectedLetter) || null,
    [alphabet, selectedLetter]
  );

  const filteredVocabulary = useMemo(() => {
    const term = lsaSearch.trim().toLowerCase();
    return vocabulary.filter((item) => {
      const matchesCat = !lsaCategory || item.categoria === lsaCategory;
      const matchesTerm =
        !term ||
        item.expresion?.toLowerCase().includes(term) ||
        item.contexto_linguistico?.toLowerCase().includes(term) ||
        item.descripcion_accesible?.toLowerCase().includes(term);
      return matchesCat && matchesTerm;
    });
  }, [vocabulary, lsaCategory, lsaSearch]);

  const lsaCategories = useMemo(() => {
    const set = new Set(vocabulary.map((item) => item.categoria).filter(Boolean));
    return Array.from(set);
  }, [vocabulary]);

  const filteredGuides = useMemo(() => {
    const term = guideSearch.trim().toLowerCase();
    return guides.filter((g) => {
      const okMod = !guideModule || g.modulo === guideModule;
      const textoSecciones = (g.secciones || [])
        .flatMap((s) => [s.subtitulo, ...(s.parrafos || [])])
        .join(" ")
        .toLowerCase();
      const okTerm =
        !term ||
        g.titulo?.toLowerCase().includes(term) ||
        g.resumen?.toLowerCase().includes(term) ||
        textoSecciones.includes(term);
      return okMod && okTerm;
    });
  }, [guides, guideModule, guideSearch]);

  const handleTabKeyDown = (e, index) => {
    if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
    e.preventDefault();
    const delta = e.key === "ArrowRight" ? 1 : -1;
    const nextIndex = (index + delta + TABS.length) % TABS.length;
    setActiveTab(TABS[nextIndex].id);
    tabRefs.current[nextIndex]?.focus();
  };

  const toggleDot = (dot) => {
    setUserDots((prev) =>
      prev.includes(dot) ? prev.filter((d) => d !== dot) : [...prev, dot]
    );
  };

  const handleValidateBraille = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    try {
      const res = await senaiaApi.validateBraille(selectedLetter, userDots);
      setBrailleFeedback(res.retroalimentacion);
      if (res.correcto) {
        markLetterCompleted(selectedLetter);
        setResetNotice("");
      }
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleAnswerExercise = async (ejercicioId, opcion) => {
    setErrorMsg("");
    try {
      const res = await senaiaApi.submitExercise(ejercicioId, opcion);
      saveExerciseResult(ejercicioId, { ...res, opcion_elegida: opcion });
      setResetNotice("");
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleAskAssistant = async (e) => {
    e.preventDefault();
    if (!question.trim()) return;
    setErrorMsg("");
    try {
      const res = await senaiaApi.askAssistant(question, level);
      setAssistantResponse(res);
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const totalEjercicios = exercises.length || 1;
  const aciertosEjercicios = Object.values(exerciseResults).filter(
    (r) => r.correcto
  ).length;
  const progresoPct = Math.round(
    ((completedLetters.length + aciertosEjercicios) /
      (Math.max(alphabet.length, 1) + totalEjercicios)) *
      100
  );

  return (
    <div className="app-container">
      <a className="skip-link" href="#main-content">
        Saltar al contenido principal
      </a>

      <header className="app-header">
        <h1>SeñaIA</h1>
        <p className="app-subtitle">
          Plataforma educativa de comunicación inclusiva (MVP)
        </p>
        <p
          role="status"
          className={`status-badge ${
            backendOk === null ? "" : backendOk ? "ok" : "error"
          }`}
        >
          Estado del backend:{" "}
          {backendOk === null
            ? "Verificando..."
            : backendOk
              ? "Conectado"
              : "Sin conexión (revisá uvicorn en puerto 8000)"}
        </p>
      </header>

      <nav aria-label="Módulos de SeñaIA" role="tablist" className="tablist">
        {TABS.map((tab, index) => (
          <button
            key={tab.id}
            ref={(el) => {
              tabRefs.current[index] = el;
            }}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            tabIndex={activeTab === tab.id ? 0 : -1}
            className="tab-btn"
            onClick={() => setActiveTab(tab.id)}
            onKeyDown={(e) => handleTabKeyDown(e, index)}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {errorMsg && (
        <div role="alert" className="alert-error">
          {errorMsg}
        </div>
      )}

      <main id="main-content">
        {activeTab === "braille" && (
          <section className="panel" aria-labelledby="title-braille">
            <h2 id="title-braille">Academia Braille</h2>
            <div className="btn-row">
              {alphabet.map((item) => (
                <button
                  key={item.letra}
                  type="button"
                  className="btn"
                  aria-pressed={selectedLetter === item.letra}
                  onClick={() => {
                    setSelectedLetter(item.letra);
                    setUserDots([]);
                    setBrailleFeedback("");
                  }}
                >
                  Letra {item.letra}
                </button>
              ))}
            </div>

            {currentBrailleItem && (
              <>
                <BrailleCell
                  letra={currentBrailleItem.letra}
                  puntosActivos={currentBrailleItem.puntos}
                  descripcion={currentBrailleItem.descripcion_lector}
                />

                <div className="btn-row">
                  <button
                    type="button"
                    className="btn"
                    onClick={() => speakText(currentBrailleItem.descripcion_lector)}
                  >
                    Escuchar descripción
                  </button>
                </div>

                <form onSubmit={handleValidateBraille}>
                  <h3>Práctica interactiva: armá la letra {selectedLetter}</h3>
                  <BrailleCell
                    letra={selectedLetter}
                    puntosActivos={currentBrailleItem.puntos}
                    descripcion="Marcá los puntos y presioná Validar."
                    selectedDots={userDots}
                    onToggleDot={toggleDot}
                    interactive
                  />
                  <div className="btn-row">
                    <button type="submit" className="btn btn-primary">
                      Validar letra
                    </button>
                    <button
                      type="button"
                      className="btn"
                      onClick={() => {
                        setUserDots([]);
                        setBrailleFeedback("");
                      }}
                    >
                      Limpiar puntos
                    </button>
                  </div>
                </form>

                {brailleFeedback && (
                  <p className="feedback-box" role="status" aria-live="polite">
                    {brailleFeedback}
                  </p>
                )}
              </>
            )}
          </section>
        )}

        {activeTab === "lsa" && (
          <section className="panel" aria-labelledby="title-lsa">
            <h2 id="title-lsa">Academia LSA</h2>
            <p>
              La LSA es una lengua natural con estructura gramatical propia (Ley
              27.710), no un calco del español.
            </p>

            <div className="btn-row">
              <label htmlFor="lsa-search" className="skip-link">
                Buscar expresión en LSA
              </label>
              <input
                id="lsa-search"
                type="search"
                className="input"
                value={lsaSearch}
                onChange={(e) => setLsaSearch(e.target.value)}
                placeholder="Buscar expresión o contexto..."
              />
              <label htmlFor="lsa-cat">Categoría: </label>
              <select
                id="lsa-cat"
                className="select"
                value={lsaCategory}
                onChange={(e) => setLsaCategory(e.target.value)}
              >
                <option value="">Todas</option>
                {lsaCategories.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <ul className="card-list">
              {filteredVocabulary.map((item) => (
                <li key={item.id} className="card">
                  <strong>{item.expresion}</strong> ({item.categoria})
                  <p>{item.contexto_linguistico}</p>
                  <p>{item.descripcion_accesible}</p>
                  <small>{item.nota_validacion}</small>
                </li>
              ))}
              {filteredVocabulary.length === 0 && (
                <li className="card">
                  No hay expresiones que coincidan con el filtro actual.
                </li>
              )}
            </ul>
          </section>
        )}

        {activeTab === "juegos" && (
          <section className="panel" aria-labelledby="title-juegos">
            <h2 id="title-juegos">Juegos y desafíos</h2>
            <div className="card-list">
              {exercises.map((ej) => {
                const resultado = exerciseResults[ej.id];
                return (
                  <article key={ej.id} className="card">
                    <h3>{ej.pregunta}</h3>
                    <div className="btn-row">
                      {ej.opciones.map((op) => (
                        <button
                          key={op}
                          type="button"
                          className="btn"
                          aria-pressed={resultado?.opcion_elegida === op}
                          onClick={() => handleAnswerExercise(ej.id, op)}
                        >
                          {op}
                        </button>
                      ))}
                    </div>
                    {resultado && (
                      <p className="feedback-box" role="status" aria-live="polite">
                        {resultado.correcto ? "Correcto" : "Revisar"}:{" "}
                        {resultado.explicacion}
                      </p>
                    )}
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {activeTab === "asistente" && (
          <section className="panel" aria-labelledby="title-asistente">
            <h2 id="title-asistente">Asistente IA</h2>
            <form onSubmit={handleAskAssistant}>
              <label htmlFor="pregunta-ia">Tu consulta sobre el MVP</label>
              <div className="btn-row">
                <input
                  id="pregunta-ia"
                  type="text"
                  className="input input-full"
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder="Ej: ¿Qué dice la Ley 27.710?"
                />
              </div>
              <div className="btn-row">
                <label htmlFor="nivel-ia">Nivel: </label>
                <select
                  id="nivel-ia"
                  className="select"
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                >
                  <option value="inicial">Inicial</option>
                  <option value="intermedio">Intermedio</option>
                </select>
                <button type="submit" className="btn btn-primary">
                  Consultar
                </button>
              </div>
            </form>

            {assistantResponse && (
              <div className="feedback-box" role="status" aria-live="polite">
                <p>{assistantResponse.respuesta}</p>
                <small>{assistantResponse.limitacion}</small>
              </div>
            )}
          </section>
        )}

        {activeTab === "progreso" && (
          <section className="panel" aria-labelledby="title-progreso">
            <h2 id="title-progreso">Mi aprendizaje</h2>
            <p>
              Progreso estimado en este dispositivo: <strong>{progresoPct}%</strong>
            </p>
            <p>
              Letras Braille validadas:{" "}
              {completedLetters.length ? completedLetters.join(", ") : "Ninguna aún"}
            </p>
            <p>
              Ejercicios acertados: {aciertosEjercicios} de {exercises.length}
            </p>

            <div className="card">
              <small>
                Guardado local en este navegador (<code>localStorage</code>). No
                requiere cuenta ni envía datos personales al servidor.
              </small>
            </div>

            <div className="btn-row">
              <button
                type="button"
                className="btn"
                onClick={() => {
                  resetProgress();
                  setResetNotice("Progreso reiniciado en este dispositivo.");
                }}
              >
                Reiniciar progreso
              </button>
            </div>

            {resetNotice && (
              <p className="feedback-box" role="status" aria-live="polite">
                {resetNotice}
              </p>
            )}
          </section>
        )}

        {activeTab === "lectura" && (
          <section className="panel" aria-labelledby="title-lectura">
            <h2 id="title-lectura">Guías y lectura</h2>
            <p>
              Material de estudio integrado para repasar conceptos antes o
              después de practicar.
            </p>

            <div className="btn-row">
              <label htmlFor="guide-search" className="skip-link">
                Buscar en las guías
              </label>
              <input
                id="guide-search"
                type="search"
                className="input"
                value={guideSearch}
                onChange={(e) => setGuideSearch(e.target.value)}
                placeholder="Buscar tema o palabra clave..."
              />
              <label htmlFor="guide-mod">Módulo: </label>
              <select
                id="guide-mod"
                className="select"
                value={guideModule}
                onChange={(e) => setGuideModule(e.target.value)}
              >
                <option value="">Todos</option>
                <option value="braille">Braille</option>
                <option value="lsa">LSA</option>
                <option value="accesibilidad">Accesibilidad</option>
              </select>
            </div>

            <div className="card-list">
              {filteredGuides.map((guia) => {
                const textoCompleto = [
                  guia.titulo,
                  guia.resumen,
                  ...(guia.secciones || []).flatMap((s) => [
                    s.subtitulo,
                    ...(s.parrafos || []),
                  ]),
                ].join(". ");

                return (
                  <article key={guia.id} className="card">
                    <h3>{guia.titulo}</h3>
                    <p>
                      <small>
                        Módulo: {guia.modulo} · Lectura estimada:{" "}
                        {guia.tiempo_lectura}
                      </small>
                    </p>
                    <p>
                      <strong>Resumen:</strong> {guia.resumen}
                    </p>

                    {(guia.secciones || []).map((sec) => (
                      <section key={sec.subtitulo} style={{ marginTop: "12px" }}>
                        <h4>{sec.subtitulo}</h4>
                        {(sec.parrafos || []).map((p, idx) => (
                          <p key={idx}>{p}</p>
                        ))}
                      </section>
                    ))}

                    <div className="btn-row">
                      <button
                        type="button"
                        className="btn"
                        onClick={() => speakText(textoCompleto)}
                      >
                        Escuchar guía
                      </button>
                    </div>
                    <small>{guia.nota_alcance}</small>
                  </article>
                );
              })}
              {filteredGuides.length === 0 && (
                <div className="card">
                  No hay guías que coincidan con el filtro actual.
                </div>
              )}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}