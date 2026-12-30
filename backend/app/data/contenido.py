ALFABETO_BRAILLE = [
    {
        "letra": "A",
        "puntos": [1],
        "descripcion_lector": "Letra A en Braille: punto 1 activo arriba a la izquierda.",
        "pista_tactil": "Un solo relieve en la esquina superior izquierda.",
    },
    {
        "letra": "B",
        "puntos": [1, 2],
        "descripcion_lector": "Letra B en Braille: puntos 1 y 2 activos en la columna izquierda.",
        "pista_tactil": "Dos relieves alineados arriba y al medio a la izquierda.",
    },
    {
        "letra": "C",
        "puntos": [1, 4],
        "descripcion_lector": "Letra C en Braille: puntos 1 y 4 activos en la fila superior.",
        "pista_tactil": "Dos relieves en la parte superior, uno a cada lado.",
    },
]

VOCABULARIO_LSA = [
    {
        "id": "hola",
        "expresion": "Hola",
        "categoria": "saludos",
        "contexto_linguistico": (
            "Saludo inicial en LSA. La expresión facial y la apertura de la mano "
            "acompañan la intención comunicativa; no se trata de deletrear H-O-L-A."
        ),
        "video_url": None,
        "subtitulos_disponibles": True,
        "descripcion_accesible": (
            "Seña de saludo con mano abierta en movimiento suave hacia afuera, "
            "acompañada de contacto visual y expresión cordial."
        ),
        "nota_validacion": "Pendiente de cargar video validado por referentes de LSA.",
    },
    {
        "id": "gracias",
        "expresion": "Gracias",
        "categoria": "cortesia",
        "contexto_linguistico": (
            "Expresión de agradecimiento en contexto cotidiano. En LSA el valor "
            "pragmático depende mucho de la intensidad del gesto y la postura."
        ),
        "video_url": None,
        "subtitulos_disponibles": True,
        "descripcion_accesible": (
            "Mano extendida cerca del mentón que se proyecta hacia adelante "
            "con expresión de agradecimiento."
        ),
        "nota_validacion": "Pendiente de cargar video validado por referentes de LSA.",
    },
    {
        "id": "como_estas",
        "expresion": "¿Cómo estás?",
        "categoria": "interaccion",
        "contexto_linguistico": (
            "Pregunta cotidiana en LSA. Las marcas no manuales (cejas, inclinación "
            "leve de cabeza y expresión) cumplen función interrogativa."
        ),
        "video_url": None,
        "subtitulos_disponibles": True,
        "descripcion_accesible": (
            "Consulta de estado de ánimo con expresión facial interrogativa "
            "y movimiento bidireccional de manos."
        ),
        "nota_validacion": "Pendiente de cargar video validado por referentes de LSA.",
    },
]

EJERCICIOS = [
    {
        "id": "br-1",
        "modulo": "braille",
        "tipo": "opcion_multiple",
        "pregunta": "¿Qué puntos de la celda de 6 puntos corresponden a la letra B en Braille?",
        "opciones": ["Punto 1", "Puntos 1 y 2", "Puntos 1 y 4", "Puntos 2 y 3"],
        "respuesta_correcta": "Puntos 1 y 2",
        "explicacion": "La letra B se forma con los puntos 1 y 2 en la columna izquierda de la celda.",
        "descripcion_accesible": "Pregunta de opción múltiple sobre la letra B en Braille.",
    },
    {
        "id": "br-2",
        "modulo": "braille",
        "tipo": "opcion_multiple",
        "pregunta": "Si una celda tiene activos los puntos 1 y 4 (fila superior), ¿qué letra representa?",
        "opciones": ["A", "B", "C", "E"],
        "respuesta_correcta": "C",
        "explicacion": "Los puntos 1 y 4 en la parte superior de la celda representan la letra C.",
        "descripcion_accesible": "Pregunta de reconocimiento visual o auditivo de la letra C en Braille.",
    },
    {
        "id": "lsa-1",
        "modulo": "lsa",
        "tipo": "opcion_multiple",
        "pregunta": "Según la Ley 27.710 en Argentina, ¿qué es la Lengua de Señas Argentina (LSA)?",
        "opciones": [
            "Un alfabeto gestual del español",
            "Una lengua natural con estructura gramatical propia",
            "Una traducción palabra por palabra del castellano",
            "Un código de señas universal",
        ],
        "respuesta_correcta": "Una lengua natural con estructura gramatical propia",
        "explicacion": (
            "La LSA es una lengua natural con gramática propia y elementos no manuales "
            "(como la expresión facial y la postura), distinta del español."
        ),
        "descripcion_accesible": "Pregunta conceptual sobre la naturaleza lingüística de la LSA.",
    },
    {
        "id": "lsa-2",
        "modulo": "lsa",
        "tipo": "opcion_multiple",
        "pregunta": "En una pregunta en LSA como '¿Cómo estás?', ¿qué cumple un rol clave junto con las manos?",
        "opciones": [
            "Solo el deletreo letra por letra",
            "El volumen de la voz",
            "Las marcas no manuales (cejas, inclinación de cabeza y expresión)",
            "El color de la ropa",
        ],
        "respuesta_correcta": "Las marcas no manuales (cejas, inclinación de cabeza y expresión)",
        "explicacion": "En LSA las marcas no manuales cumplen funciones gramaticales, como indicar que se trata de una pregunta.",
        "descripcion_accesible": "Pregunta sobre el rol de la expresión facial en las preguntas en LSA.",
    },
]

CONOCIMIENTO_VALIDADO = [
    {
        "id": "braille-celda",
        "tema": "braille",
        "palabras_clave": ["braille", "celda", "puntos", "6 puntos", "relieve", "tactil", "táctil"],
        "titulo": "Celda Braille de 6 puntos",
        "contenido": (
            "La celda Braille estándar tiene 6 puntos distribuidos en dos columnas de 3 "
            "(izquierda: 1, 2, 3; derecha: 4, 5, 6). Debe acompañarse con descripciones "
            "para lector de pantalla y práctica táctil, no solo con dibujos en pantalla."
        ),
    },
    {
        "id": "braille-abc-mvp",
        "tema": "braille",
        "palabras_clave": ["letra", "alfabeto", "a", "b", "c", "validar"],
        "titulo": "Letras iniciales del MVP",
        "contenido": (
            "En el MVP inicial están cargadas las letras A (punto 1), B (puntos 1 y 2) "
            "y C (puntos 1 y 4). Para practicar, usá /braille/alfabeto y /braille/validar."
        ),
    },
    {
        "id": "lsa-ley",
        "tema": "lsa",
        "palabras_clave": ["lsa", "ley", "27.710", "lengua", "gramatica", "gramática", "natural"],
        "titulo": "Naturaleza lingüística de la LSA",
        "contenido": (
            "La Ley 27.710 reconoce la Lengua de Señas Argentina como lengua natural con "
            "estructura gramatical propia, distinta del español. No equivale a deletrear "
            "ni a traducir palabra por palabra."
        ),
    },
    {
        "id": "lsa-no-manuales",
        "tema": "lsa",
        "palabras_clave": ["expresion", "expresión", "facial", "cejas", "pregunta", "saludo", "hola", "gracias"],
        "titulo": "Marcas no manuales y contexto",
        "contenido": (
            "En LSA el significado depende del contexto lingüístico y de las marcas no "
            "manuales (expresión facial, cejas, postura y movimiento), además de la "
            "configuración de las manos."
        ),
    },
    {
        "id": "alcance-mvp",
        "tema": "mvp",
        "palabras_clave": ["camara", "cámara", "traduccion", "traducción", "certificacion", "certificación", "app nativa"],
        "titulo": "Alcance del MVP de SeñaIA",
        "contenido": (
            "El MVP incluye Academia Braille, Academia LSA, Juegos y desafíos, Asistente IA "
            "y Mi aprendizaje. La traducción por cámara, el reconocimiento automático por "
            "foto, las certificaciones y la app nativa quedan para versiones futuras."
        ),
    },
]