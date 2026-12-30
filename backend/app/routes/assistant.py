from fastapi import APIRouter
from app.data.contenido import CONOCIMIENTO_VALIDADO
from app.models.schemas import ConsultaAsistente, PedidoEjercicioIA, PedidoPista

router = APIRouter(
    prefix="/asistente",
    tags=["Asistente IA"],
)


def _buscar_fuentes(pregunta: str, modulo_preferido: str | None = None) -> list[dict]:
    texto = pregunta.lower()
    coincidencias = []

    for fuente in CONOCIMIENTO_VALIDADO:
        if modulo_preferido and fuente["tema"] != modulo_preferido.lower().strip():
            continue
        puntos = sum(1 for kw in fuente["palabras_clave"] if kw in texto)
        if puntos > 0:
            coincidencias.append((puntos, fuente))

    coincidencias.sort(key=lambda par: par[0], reverse=True)
    return [fuente for _, fuente in coincidencias]


@router.post("/consultar")
def consultar_asistente(datos: ConsultaAsistente):
    fuentes = _buscar_fuentes(datos.pregunta, datos.modulo_preferido)

    if not fuentes:
        return {
            "informacion_suficiente": False,
            "nivel": datos.nivel,
            "respuesta": (
                "No tengo información suficiente en el material educativo validado del MVP "
                "para responder esa consulta con seguridad. Te sugiero revisar los módulos "
                "de Braille o LSA o consultar con docentes y referentes especializados."
            ),
            "fuentes_utilizadas": [],
            "limitacion": "SeñaIA es un recurso complementario y no reemplaza a especialistas.",
        }

    principal = fuentes[0]
    if datos.nivel == "inicial":
        adaptacion = f"En palabras simples: {principal['contenido']}"
    else:
        adaptacion = (
            f"Detalle conceptual ({principal['titulo']}): {principal['contenido']} "
            "Recordá contrastar siempre el uso en contexto real."
        )

    return {
        "informacion_suficiente": True,
        "nivel": datos.nivel,
        "respuesta": adaptacion,
        "fuentes_utilizadas": [
            {"id": f["id"], "titulo": f["titulo"], "tema": f["tema"]} for f in fuentes
        ],
        "limitacion": "Respuesta basada exclusivamente en material validado del MVP.",
    }


@router.post("/pista")
def generar_pista(datos: PedidoPista):
    tema = datos.tema.lower().strip()
    if tema == "braille":
        pista = (
            f"Para '{datos.objetivo}', pensá primero en qué columna (izquierda 1-3 o "
            "derecha 4-6) y fila (arriba, medio, abajo) se ubica el relieve."
        )
    elif tema == "lsa":
        pista = (
            f"Para '{datos.objetivo}', no te quedes solo en la mano: revisá la "
            "expresión facial, la postura y el contexto de la conversación."
        )
    else:
        return {
            "informacion_suficiente": False,
            "pista": "Solo puedo dar pistas sobre los módulos 'braille' o 'lsa' del MVP.",
        }

    return {
        "informacion_suficiente": True,
        "tema": tema,
        "pista": pista,
    }


@router.post("/generar-ejercicios")
def generar_ejercicios(datos: PedidoEjercicioIA):
    tema = datos.tema.lower().strip()
    if tema not in {"braille", "lsa"}:
        return {
            "informacion_suficiente": False,
            "ejercicios": [],
            "mensaje": "Tema no soportado en el MVP. Usá 'braille' o 'lsa'.",
        }

    banco = (
        [
            {
                "tema": "braille",
                "consigna": "Indicá qué puntos forman la letra B y describila para lector de pantalla.",
            },
            {
                "tema": "braille",
                "consigna": "Diferenciá los puntos activos de la letra A frente a la letra C.",
            },
            {
                "tema": "braille",
                "consigna": "Describí con tus palabras una pista táctil para la fila superior.",
            },
        ]
        if tema == "braille"
        else [
            {
                "tema": "lsa",
                "consigna": "Explicá por qué la Ley 27.710 no trata a la LSA como un calco del español.",
            },
            {
                "tema": "lsa",
                "consigna": "Nombrá dos marcas no manuales relevantes en una pregunta cotidiana.",
            },
            {
                "tema": "lsa",
                "consigna": "Describí un contexto de uso apropiado para un saludo inicial en LSA.",
            },
        ]
    )

    return {
        "informacion_suficiente": True,
        "tema": tema,
        "ejercicios": banco[: datos.cantidad],
        "nota": "Consignas generadas a partir de material base; conviene validación docente.",
    }