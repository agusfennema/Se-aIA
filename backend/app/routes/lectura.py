from fastapi import APIRouter
from app.data.contenido import MATERIAL_LECTURA

router = APIRouter(prefix="/lectura", tags=["lectura"])


@router.get("/")
def listar_guias(modulo: str | None = None):
    if not modulo:
        return MATERIAL_LECTURA
    return [g for g in MATERIAL_LECTURA if g["modulo"] == modulo]