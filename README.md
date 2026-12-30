# SeñaIA

Plataforma web educativa (MVP) para iniciarse en **Braille** y **Lengua de Señas Argentina (LSA)** con enfoque de inclusión, accesibilidad (WCAG 2.2) y material validado. Funciona como apoyo complementario y no reemplaza instancias formales ni validación por referentes.

## Módulos del MVP
- **Academia Braille:** exploración de celdas de 6 puntos, pistas táctiles, descripciones para lector de pantalla y práctica interactiva.
- **Academia LSA:** vocabulario inicial con contexto lingüístico (Ley 27.710), marcas no manuales y notas de validación pendientes.
- **Juegos y desafíos:** actividades de opción múltiple con retroalimentación inmediata.
- **Asistente IA:** consultas restringidas al conocimiento validado del MVP para evitar alucinaciones.
- **Mi aprendizaje:** seguimiento básico del progreso durante la sesión.

## Estructura del repositorio
- `backend/`: API en FastAPI (rutas, esquemas en `models/`, datos en `data/` y punto de entrada `main.py`).
- `frontend/`: interfaz en React + Vite (`src/components/BrailleCell.jsx`, `src/services/api.js`, `src/App.jsx`).
- `docs/`: documentación y notas del proyecto.

## Cómo levantar el proyecto en local

### 1. Backend (FastAPI)
```bash
cd backend
python3 -m venv venv
source venv/bin/activate
pip install fastapi uvicorn
uvicorn main:app --reload