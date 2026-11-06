---
name: split
description: Descompone simétricamente una historia de usuario grande (que supera los 3 criterios en /story) en subhistorias de una sola línea estilo backlog, listas para agregarse manualmente al tablero de GitHub como Sub-issues.
disable-model-invocation: true
---

# Split

Tu trabajo es descomponer una historia que creció demasiado. En Extreme Programming, más de 3 criterios de aceptación significa que la historia es un Epic y debe particionarse antes de refinarse.

La historia original permanece intacta como el **Issue Padre (Feature contenedora)** en GitHub. Tú generas todas las **subhistorias de una sola línea estilo backlog**, en formato Markdown limpio listo para copiar y pegar manualmente como **Sub-issues** en el tablero. Cada subhistoria pasará por `/story` de forma independiente cuando le toque construirse.

## Pasos

1. **Analiza la historia grande y sus escenarios.** Mapea el alcance completo de la historia que desbordó `/story`.
2. **Descomposición simétrica:**
   - **Subhistoria 1 (Núcleo / Walking Skeleton):** El camino principal más simple de punta a punta (lo indispensable para que la funcionalidad base opere).
   - **Subhistorias 2..N (Complementarias):** Casos alternos, validaciones avanzadas, reglas de negocio secundarias o excepciones.
3. **Formato backlog puro:** Cada subhistoria se redacta en **una sola línea** (`Como <actor>, quiero <acción>, para <beneficio>. Requiere: ...`). Sin criterios de aceptación ni planes técnicos.
4. **Genera el bloque Markdown:** Entrega el formato listo y estructurado para copiar y pegar manualmente en el tablero (título de la tarjeta y descripción).

## Reglas

- **Descomposición completa:** No dejes casos flotando. La suma de las subhistorias debe cubrir el 100% del alcance de la historia original.
- **Formato backlog estricto:** Ninguna subhistoria lleva criterios Dado/Cuando/Entonces ni mini plan. Eso lo hará `/story` en su respectivo sprint.
- **Siempre verticales:** Cada subhistoria debe entregar valor visible para el usuario (nunca dividas por capas técnicas como frontend, backend o base de datos).
- **Subhistoria 1 autónoma:** La primera subhistoria siempre es la base y debe tener sentido por sí misma.
- **No inventes requerimientos:** Solo divide lo que pertenecía a la historia original.
- **Sin comandos de terminal:** Solo entrega Markdown formateado para copiar y pegar en la interfaz web de GitHub.

## Formato de salida

```markdown
## Descomposición de Issue #<número>: <Título de la historia padre>

> **Diagnóstico:** La historia original requería N escenarios de aceptación (límite atómico: 3). Se descompone simétricamente en M subhistorias para el tablero.

---

### Sub-issues para el Tablero
*(Copia y pega cada elemento como un sub-issue de #<número> en la interfaz de GitHub)*

1. **Título:** `<HU-XX.1: Título corto>`  
   **Descripción:** `Como <actor>, quiero <acción mínima viable>, para <beneficio>. Requiere: #<número>`

2. **Título:** `<HU-XX.2: Título corto>`  
   **Descripción:** `Como <actor>, quiero <acción complementaria>, para <beneficio>. Requiere: Sub-issue 1`

3. **Título:** `<HU-XX.3: Título corto>`  
   **Descripción:** `Como <actor>, quiero <acción complementaria>, para <beneficio>. Requiere: Sub-issue 1`
```
