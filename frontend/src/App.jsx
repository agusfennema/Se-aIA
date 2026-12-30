import { useEffect, useMemo, useState } from "react";
import { BrailleCell } from "./components/BrailleCell";
import { senaiaApi } from "./services/api";

const TABS = [
  { id: "braille", label: "1. Academia Braille" },
  { id: "lsa", label: "2. Academia LSA" },
  { id: "juegos", label: "3. Juegos y desafíos" },
  { id: "asistente", label: "4. Asistente IA" },
  { id: "progreso", label: "5. Mi aprendizaje" },
];

export default function App() {
  const [activeTab, setActiveTab] = useState("braille");
  const [backendOk, setBackendOk] = useState(null);

  // Braille
  const [alphabet, setAlphabet] = useState([]);
  const [selectedLetter, setSelectedLetter] = useState("A");
  const [userDots, setUserDots] = useState([]);
  const [brailleFeedback, setBrailleFeedback] = useState("");

  // LSA
  const [vocabulary, setVocabulary] = useState([]);

  // Juegos
  const [exercises, setExercises] = useState([]);
  const [exerciseResults, setExerciseResults] = useState({});

  // Asistente
  const [question, setQuestion] = useState("");
  const [level, setLevel] = useState("inicial");
  const [assistantResponse, setAssistantResponse] = useState(null);

  // Progreso local del MVP
  const [completedLetters, setCompletedLetters] = useState([]);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    Promise.all([
      senaiaApi.getHealth().then(() => true).catch(() => false),
      senaiaApi.getBrailleAlphabet().catch(() => []),
      senaiaApi.getLsaVocabulary().catch(() => []),
      senaiaApi.getExercises().catch(() => []),
    ]).then(([health, brailleData, lsaData, exData]) => {
      setBackendOk(health);
      setAlphabet(brailleData);
      setVocabulary(lsaData);
      setExercises(exData);
    });
  }, []);

  const currentBrailleItem = useMemo(
    () => alphabet.find((item) => item.letra === selectedLetter) || null,
    [alphabet, selectedLetter]
  );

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
        setCompletedLetters((prev) =>
          prev.includes(selectedLetter) ? prev : [...prev, selectedLetter]
        );
      }
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const handleAnswerExercise = async (ejercicioId, opcion) => {
    setErrorMsg("");
    try {
      const res = await senaiaApi.submitExercise(ejercicioId, opcion);
      setExerciseResults((prev) => ({ ...prev, [ejercicioId]: res }));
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
    <div style={{ maxWidth: "900px", margin: "0 auto", padding: "24px", fontFamily: "system-ui, sans-serif" }}>
      <a href="#main-content">Saltar al contenido principal</a>

      <header>
        <h1>SeñaIA</h1>
        <p>Plataforma educativa de comunicación inclusiva (MVP)</p>
        <p role="status">
          Estado del backend:{" "}
          {backendOk === null
            ? "Verificando..."
            : backendOk
              ? "Conectado"
              : "Sin conexión (revisá uvicorn en puerto 8000)"}
        </p>
      </header>

      <nav aria-label="Módulos de SeñaIA" role="tablist" style={{ display: "flex", flexWrap: "wrap", gap: "8px", marginBottom: "20px" }}>
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={activeTab === tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              padding: "10px 14px",
              fontWeight: activeTab === tab.id ? 700 : 400,
              border: "2px solid #111827",
              backgroundColor: activeTab === tab.id ? "#111827" : "#ffffff",
              color: activeTab === tab.id ? "#ffffff" : "#111827",
              cursor: "pointer",
            }}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {errorMsg && (
        <div role="alert" style={{ padding: "12px", border: "2px solid #b91c1c", marginBottom: "16px" }}>
          {errorMsg}
        </div>
      )}

      <main id="main-content">
        {activeTab === "braille" && (
          <section aria-labelledby="title-braille">
            <h2 id="title-braille">Academia Braille</h2>
            <div style={{ display: "flex", gap: "8px", marginBottom: "16px" }}>
              {alphabet.map((item) => (
                <button
                  key={item.letra}
                  type="button"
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
                  <button type="submit">Validar letra</button>
                </form>

                {brailleFeedback && (
                  <p role="status" aria-live="polite">
                    {brailleFeedback}
                  </p>
                )}
              </>
            )}
          </section>
        )}

        {activeTab === "lsa" && (
          <section aria-labelledby="title-lsa">
            <h2 id="title-lsa">Academia LSA</h2>
            <p>
              La LSA es una lengua natural con estructura gramatical propia (Ley 27.710), no un calco del español.
            </p>
            <ul>
              {vocabulary.map((item) => (
                <li key={item.id} style={{ marginBottom: "16px" }}>
                  <strong>{item.expresion}</strong> ({item.categoria})
                  <p>{item.contexto_linguistico}</p>
                  <p>{item.descripcion_accesible}</p>
                  <small>{item.nota_validacion}</small>
                </li>
              ))}
            </ul>
          </section>
        )}

        {activeTab === "juegos" && (
          <section aria-labelledby="title-juegos">
            <h2 id="title-juegos">Juegos y desafíos</h2>
            {exercises.map((ej) => {
              const resultado = exerciseResults[ej.id];
              return (
                <article key={ej.id} style={{ marginBottom: "20px", paddingBottom: "12px", borderBottom: "1px solid #d1d5db" }}>
                  <h3>{ej.pregunta}</h3>
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "8px" }}>
                    {ej.opciones.map((op) => (
                      <button
                        key={op}
                        type="button"
                        onClick={() => handleAnswerExercise(ej.id, op)}
                      >
                        {op}
                      </button>
                    ))}
                  </div>
                  {resultado && (
                    <p role="status" aria-live="polite">
                      {resultado.correcto ? "Correcto" : "Revisar"}: {resultado.explicacion}
                    </p>
                  )}
                </article>
              );
            })}
          </section>
        )}

        {activeTab === "asistente" && (
          <section aria-labelledby="title-asistente">
            <h2 id="title-asistente">Asistente IA</h2>
            <form onSubmit={handleAskAssistant}>
              <label htmlFor="pregunta-ia">Tu consulta sobre el MVP</label>
              <br />
              <input
                id="pregunta-ia"
                type="text"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="Ej: ¿Qué dice la Ley 27.710?"
                style={{ width: "100%", maxWidth: "480px", padding: "8px", marginTop: "6px" }}
              />
              <div style={{ marginTop: "8px" }}>
                <label htmlFor="nivel-ia">Nivel: </label>
                <select id="nivel-ia" value={level} onChange={(e) => setLevel(e.target.value)}>
                  <option value="inicial">Inicial</option>
                  <option value="intermedio">Intermedio</option>
                </select>
                <button type="submit" style={{ marginLeft: "8px" }}>
                  Consultar
                </button>
              </div>
            </form>

            {assistantResponse && (
              <div role="status" aria-live="polite" style={{ marginTop: "16px" }}>
                <p>{assistantResponse.respuesta}</p>
                <small>{assistantResponse.limitacion}</small>
              </div>
            )}
          </section>
        )}

        {activeTab === "progreso" && (
          <section aria-labelledby="title-progreso">
            <h2 id="title-progreso">Mi aprendizaje</h2>
            <p>Progreso estimado de la sesión: <strong>{progresoPct}%</strong></p>
            <p>Letras Braille validadas: {completedLetters.join(", ") || "Ninguna aún"}</p>
            <p>Ejercicios acertados: {aciertosEjercicios} de {exercises.length}</p>
          </section>
        )}
      </main>
    </div>
  );
}