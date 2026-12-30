from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.data.contenido import EJERCICIOS as ejercicios
from app.models.schemas import RespuestaEjercicio, ResultadoSesion

router = APIRouter(
    prefix="/ejercicios",
    tags=["Ejercicios"],
)



@router.get("/")
def listar_ejercicios(modulo: str | None = None):
    """Devuelve los ejercicios sin exponer la respuesta correcta."""
    lista = ejercicios
    if modulo:
        objetivo = modulo.lower().strip()
        lista = [e for e in ejercicios if e["modulo"] == objetivo]

    return [
        {
            "id": e["id"],
            "modulo": e["modulo"],
            "tipo": e["tipo"],
            "pregunta": e["pregunta"],
            "opciones": e["opciones"],
            "descripcion_accesible": e["descripcion_accesible"],
        }
        for e in lista
    ]


@router.post("/responder")
def responder_ejercicio(datos: RespuestaEjercicio):
    ejercicio = next((e for e in ejercicios if e["id"] == datos.ejercicio_id), None)
    if not ejercicio:
        raise HTTPException(status_code=404, detail="Ejercicio no encontrado.")

    correcto = datos.opcion_elegida.strip() == ejercicio["respuesta_correcta"]
    return {
        "ejercicio_id": ejercicio["id"],
        "correcto": correcto,
        "puntaje": 10 if correcto else 0,
        "respuesta_correcta": ejercicio["respuesta_correcta"],
        "explicacion": ejercicio["explicacion"],
    }


@router.post("/evaluar")
def evaluar_sesion(sesion: ResultadoSesion):
    """Calcula puntaje total y detecta temas a reforzar (sirve luego para Mi aprendizaje)."""
    if not sesion.respuestas:
        raise HTTPException(status_code=400, detail="No se enviaron respuestas.")

    puntaje_total = 0
    aciertos = 0
    modulos_a_reforzar: set[str] = set()
    detalle = []

    for resp in sesion.respuestas:
        ejercicio = next((e for e in ejercicios if e["id"] == resp.ejercicio_id), None)
        if not ejercicio:
            continue

        correcto = resp.opcion_elegida.strip() == ejercicio["respuesta_correcta"]
        if correcto:
            aciertos += 1
            puntaje_total += 10
        else:
            modulos_a_reforzar.add(ejercicio["modulo"])

        detalle.append(
            {
                "ejercicio_id": ejercicio["id"],
                "modulo": ejercicio["modulo"],
                "correcto": correcto,
                "explicacion": ejercicio["explicacion"],
            }
        )

    total = len(detalle)
    porcentaje = round((aciertos / total) * 100, 1) if total > 0 else 0.0

    return {
        "total_respondidas": total,
        "aciertos": aciertos,
        "porcentaje": porcentaje,
        "puntaje_total": puntaje_total,
        "temas_a_reforzar": sorted(modulos_a_reforzar),
        "detalle": detalle,
    }