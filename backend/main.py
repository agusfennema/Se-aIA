from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware


from app.routes import assistant, braille, exercises, lsa, lectura

app = FastAPI(
    title="SeñaIA API",
    description="Plataforma educativa de comunicación inclusiva",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:5174",
        "http://127.0.0.1:5174",
        "http://localhost:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(braille.router)
app.include_router(lsa.router)
app.include_router(exercises.router)
app.include_router(assistant.router)
app.include_router(braille.router)
app.include_router(lsa.router)
app.include_router(exercises.router)
app.include_router(assistant.router)
app.include_router(lectura.router)

@app.get("/")
def home():
    return {
        "proyecto": "SeñaIA",
        "mensaje": "Bienvenido a nuestra plataforma inclusiva",
        "estado": "funcionando",
    }


@app.get("/health")
def health():
    return {"status": "ok"}