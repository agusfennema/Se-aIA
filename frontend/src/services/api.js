const API_BASE_URL =
  import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

async function request(path, options = {}) {
  const response = await fetch(`${API_BASE_URL}${path}`, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!response.ok) {
    const errorText = await response.text();
    throw new Error(errorText || `Error HTTP ${response.status}`);
  }

  return response.json();
}

export const senaiaApi = {
  getHealth: () => request("/health"),
  getBrailleAlphabet: () => request("/braille/alfabeto"),
  validateBraille: (letra, puntosSeleccionados) =>
    request("/braille/validar", {
      method: "POST",
      body: JSON.stringify({
        letra,
        puntos_seleccionados: puntosSeleccionados,
      }),
    }),
    
  getLsaVocabulary: (categoria = "") => {
    const query = categoria
      ? `?categoria=${encodeURIComponent(categoria)}`
      : "";
    return request(`/lsa/vocabulario${query}`);
  },

  getExercises: (modulo = "") => {
    const query = modulo ? `?modulo=${encodeURIComponent(modulo)}` : "";
    return request(`/ejercicios/${query}`);
  },

  submitExercise: (ejercicioId, opcionElegida) =>
    request("/ejercicios/responder", {
      method: "POST",
      body: JSON.stringify({
        ejercicio_id: ejercicioId,
        opcion_elegida: opcionElegida,
      }),
    }),

  askAssistant: (pregunta, nivel = "inicial", moduloPreferido = null) =>
    request("/asistente/consultar", {
      method: "POST",
      body: JSON.stringify({
        pregunta,
        nivel,
        modulo_preferido: moduloPreferido,
      }),
    }),

    getAssistantHint: (tema, objetivo) =>
    request("/asistente/pista", {
      method: "POST",
      body: JSON.stringify({ tema, objetivo }),
    }),
  getAssistantExercises: (tema, cantidad = 2) =>
    request("/asistente/ejercicios", {
      method: "POST",
      body: JSON.stringify({ tema, cantidad }),
    }),

  getReadingGuides: (modulo = "") => {
      const query = modulo ? `?modulo=${encodeURIComponent(modulo)}` : "";
      return request(`/lectura${query}`);
    },

};