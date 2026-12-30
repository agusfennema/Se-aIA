export function BrailleCell({
  letra,
  puntosActivos,
  descripcion,
  selectedDots = [],
  onToggleDot,
  interactive = false,
}) {
  const ordenVisual = [1, 4, 2, 5, 3, 6];
  const activos = interactive ? selectedDots : puntosActivos;

  return (
    <figure aria-label={descripcion || `Celda Braille de ${letra}`}>
      <div
        role={interactive ? "group" : "img"}
        aria-label={
          interactive
            ? `Seleccionar puntos para la letra ${letra}`
            : `Puntos activos: ${activos.join(", ")}`
        }
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(2, 48px)",
          gap: "8px",
          padding: "12px",
          border: "2px solid #1f2937",
          borderRadius: "8px",
          width: "fit-content",
        }}
      >
        {ordenVisual.map((punto) => {
          const estaActivo = activos.includes(punto);
          if (!interactive) {
            return (
              <span
                key={punto}
                aria-hidden="true"
                style={{
                  width: "48px",
                  height: "48px",
                  borderRadius: "999px",
                  display: "grid",
                  placeItems: "center",
                  fontWeight: 700,
                  border: "2px solid #111827",
                  backgroundColor: estaActivo ? "#111827" : "#ffffff",
                  color: estaActivo ? "#ffffff" : "#111827",
                }}
              >
                {punto}
              </span>
            );
          }

          return (
            <button
              key={punto}
              type="button"
              aria-pressed={estaActivo}
              aria-label={`Punto ${punto}`}
              onClick={() => onToggleDot(punto)}
              style={{
                width: "48px",
                height: "48px",
                borderRadius: "999px",
                fontWeight: 700,
                border: "2px solid #111827",
                backgroundColor: estaActivo ? "#0f766e" : "#ffffff",
                color: estaActivo ? "#ffffff" : "#111827",
                cursor: "pointer",
              }}
            >
              {punto}
            </button>
          );
        })}
      </div>
      <figcaption>{descripcion}</figcaption>
    </figure>
  );
}