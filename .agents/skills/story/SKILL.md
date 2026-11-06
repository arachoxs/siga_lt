---
name: story
description: Toma UNA historia de usuario del backlog, le agrega 2-3 criterios de aceptación y propone un mini plan de implementación para aprobar. Si supera los 3 criterios, se detiene y delega a /split. No escribe código.
disable-model-invocation: true
---

# Story

Refinamos una sola historia, justo antes de construirla. Tú propones y yo decido.

## Pasos

1. **Lee la historia** que te paso (texto pegado, issue de GitHub, ticket de Jira, etc.) y revisa el código actual y `CLAUDE.md` para entender el contexto.
2. **Mapeo preliminar de escenarios.** Identifica los distintos escenarios de prueba/aceptación que requiere la historia.
3. **Guardia de tamaño (Early Exit):**
   - **Si requiere MÁS de 3 escenarios:** DETENTE. No continúes con criterios Dado/Cuando/Entonces ni mini plan. Indica explícitamente: _"Esta historia supera los 3 criterios de aceptación (señal de Epic). Usa `/split` para descomponerla simétricamente en sub-issues para el tablero."_
   - **Si requiere HASTA 3 escenarios:** Procede con el flujo normal.
4. **Criterios de aceptación.** Redacta 2–3 en formato Dado/Cuando/Entonces. Solo describen _qué_ ve u obtiene el usuario, nunca _cómo_ se implementa.
5. **Mini plan.** Máximo 5 bullets, sin código ni nombres de archivo. Cómo atraviesa las capas, con lo mínimo que cumple los criterios.
6. **Espera mi aprobación.** Ajustamos hasta que diga que sí.

## Reglas

- **No inventes requerimientos.** Si falta información, pregúntame.
- **Lo más simple que cumple los criterios.** Nada de abstracciones, capas, configuraciones o patrones "para el futuro".
- **Sugiere, no decidas.** Si un patrón podría servir (Atomic Design, composición de middlewares, extraer un componente…), menciónalo bajo "Sugerencias" con su porqué. Solo sugiérelo si hay una señal concreta en el código (por ejemplo, algo que ya se repite), no por adelantado.
- **No escribas código.**

## Formato de salida

Un bloque listo para pegar en el issue. `/pair` lo usa como entrada.

```markdown
## Historia
Como <actor>, quiero <acción>, para <beneficio>.

## Criterios de aceptación
- [ ] Dado <contexto>, cuando <acción>, entonces <resultado>.
- [ ] ...

## Plan
- ...

## No incluye
- <lo que queda fuera de esta historia, para que no se cuele>

## Sugerencias (tú decides)
- <opcional>
```
