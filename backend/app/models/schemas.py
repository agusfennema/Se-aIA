from pydantic import BaseModel, Field


# --- Braille ---
class ValidacionBraille(BaseModel):
    letra: str
    puntos_seleccionados: list[int]


# --- LSA ---
class ValidacionLSA(BaseModel):
    id_expresion: str
    categoria_elegida: str


# --- Ejercicios ---
class RespuestaEjercicio(BaseModel):
    ejercicio_id: str
    opcion_elegida: str


class ResultadoSesion(BaseModel):
    respuestas: list[RespuestaEjercicio]


# --- Asistente IA ---
class ConsultaAsistente(BaseModel):
    pregunta: str = Field(..., min_length=3)
    nivel: str = Field(default="inicial", pattern="^(inicial|intermedio)$")
    modulo_preferido: str | None = None


class PedidoPista(BaseModel):
    tema: str = Field(..., description="braille o lsa")
    objetivo: str = Field(..., description="Ej: letra C, saludo hola")


class PedidoEjercicioIA(BaseModel):
    tema: str = Field(..., description="braille o lsa")
    cantidad: int = Field(default=2, ge=1, le=5)