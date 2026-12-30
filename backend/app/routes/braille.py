from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.data.contenido import ALFABETO_BRAILLE as alfabeto
from app.models.schemas import ValidacionBraille

router = APIRouter(
    prefix="/braille",
    tags=["Braille"],
)


@router.get("/alfabeto")
def obtener_alfabeto():
    return alfabeto


@router.get("/alfabeto/{letra}")
def obtener_letra(letra: str):
    objetivo = letra.upper()
    for item in alfabeto:
        if item["letra"] == objetivo:
            return item
    raise HTTPException(status_code=404, detail="Letra no encontrada.")


@router.post("/validar")
def validar_letra(datos: ValidacionBraille):
    objetivo = datos.letra.upper()
    item = next((x for x in alfabeto if x["letra"] == objetivo), None)
    if not item:
        raise HTTPException(status_code=404, detail="Letra no encontrada para validar.")

    seleccion = sorted(set(datos.puntos_seleccionados))
    esperados = sorted(item["puntos"])
    correcto = seleccion == esperados

    return {
        "letra": objetivo,
        "correcto": correcto,
        "puntos_esperados": esperados,
        "retroalimentacion": (
            f"¡Muy bien! La letra {objetivo} usa los puntos {esperados}."
            if correcto
            else f"Casi. {item['pista_tactil']} ({item['descripcion_lector']})"
        ),
    }