from fastapi import APIRouter, HTTPException
from pydantic import BaseModel
from app.data.contenido import VOCABULARIO_LSA as vocabulario_lsa
from app.models.schemas import ValidacionLSA


router = APIRouter(
    prefix="/lsa",
    tags=["LSA"],
)


@router.get("/vocabulario")
def obtener_vocabulario(categoria: str | None = None):
    if not categoria:
        return vocabulario_lsa

    objetivo = categoria.lower().strip()
    filtrados = [item for item in vocabulario_lsa if item["categoria"] == objetivo]
    return filtrados


@router.get("/vocabulario/{id_expresion}")
def obtener_expresion(id_expresion: str):
    objetivo = id_expresion.lower().strip()
    for item in vocabulario_lsa:
        if item["id"] == objetivo:
            return item
    raise HTTPException(status_code=404, detail="Expresión de LSA no encontrada.")


@router.post("/validar-contexto")
def validar_contexto(datos: ValidacionLSA):
    objetivo = datos.id_expresion.lower().strip()
    item = next((x for x in vocabulario_lsa if x["id"] == objetivo), None)
    if not item:
        raise HTTPException(status_code=404, detail="Expresión no encontrada para validar.")

    elegida = datos.categoria_elegida.lower().strip()
    correcto = elegida == item["categoria"]

    return {
        "id_expresion": item["id"],
        "expresion": item["expresion"],
        "correcto": correcto,
        "categoria_esperada": item["categoria"],
        "retroalimentacion": (
            f"¡Bien! '{item['expresion']}' corresponde a '{item['categoria']}'. "
            f"{item['contexto_linguistico']}"
            if correcto
            else f"Revisemos el contexto: {item['contexto_linguistico']}"
        ),
    }