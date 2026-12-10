---
name: ux-heuristics-audit
description: Audita y guía la usabilidad de interfaces aplicando las 10 Heurísticas de Jakob Nielsen, leyes clave de UX (Fitts, Hick, Jakob, Umbral de Doherty) y la verificación obligatoria de los 4 estados de UI (Loading, Empty, Error, Success). Activar al diseñar, implementar o revisar flujos de usuario, formularios, vistas de datos, modales, navegación o feedback interactivo.
---

# Auditoría de Usabilidad y Heurísticas UX

Aplica este marco en cada diseño, componente o flujo interactivo para garantizar claridad cognitiva, previsibilidad y recuperación ante fallos.

## 1. Las 10 Heurísticas de Usabilidad de Jakob Nielsen

1. **Visibilidad del estado del sistema:** Informa siempre al usuario qué está ocurriendo mediante feedback inmediato y claro (progreso, guardado, carga, selección activa).
2. **Coincidencia entre el sistema y el mundo real:** Usa el lenguaje, conceptos y convenciones del dominio del usuario (ej. términos de viaje, reservas, pasajeros), evitando jerga técnica o códigos internos.
3. **Control y libertad del usuario:** Ofrece salidas claras y visibles ("Cancelar", "Volver", "Deshacer", cerrar modal con `Esc` y clic fuera cuando no sea destructivo) para salir de estados no deseados sin fricción.
4. **Consistencia y estándares:** Mantén coherencia visual, terminológica y de comportamiento en toda la aplicación. Un mismo término y patrón deben significar y hacer siempre lo mismo.
5. **Prevención de errores:** Diseña para evitar fallos antes de que ocurran: validación inline temprana, máscaras/formatos claros, confirmación explícita en acciones destructivas y deshabilitación o guía clara cuando falten requisitos.
6. **Reconocimiento antes que recuerdo:** Haz visibles las opciones, acciones y contexto relevante en pantalla en lugar de exigir al usuario memorizar datos de pasos anteriores.
7. **Flexibilidad y eficiencia de uso:** Optimiza el flujo tanto para usuarios nuevos (guía clara) como recurrentes (valores por defecto inteligentes, autocompletado, atajos de teclado, acciones rápidas).
8. **Diseño estético y minimalista:** Elimina ruido visual e información irrelevante. Cada elemento en pantalla debe competir lo mínimo posible con la tarea principal.
9. **Ayuda para reconocer, diagnosticar y recuperarse de errores:** Muestra mensajes en lenguaje humano (qué falló, por qué y cómo resolverlo exactamente), nunca códigos crudos ni stack traces.
10. **Ayuda y documentación:** Proporciona microcopy contextual, tooltips breves o ayuda accesible en el punto de fricción sin sacar al usuario de su flujo.

## 2. Leyes Clave de UX

- **Ley de Fitts:** El tiempo para alcanzar un objetivo depende de su tamaño y distancia.
  - Mantén acciones primarias cerca del foco de atención o en la zona natural de interacción.
  - Garantiza áreas táctiles y clicables generosas (mínimo `44x44px` en controles táctiles) y separación suficiente entre acciones opuestas (ej. "Guardar" vs. "Eliminar").
- **Ley de Hick:** El tiempo de decisión aumenta con el número y complejidad de opciones.
  - Limita las opciones visibles por paso; agrupa decisiones relacionadas, usa divulgación progresiva (*progressive disclosure*) y destaca una sola acción primaria por vista o tarjeta.
- **Ley de Jakob:** Los usuarios esperan que tu interfaz funcione como los sitios y apps que ya conocen.
  - Respeta convenciones establecidas (ubicación de búsqueda, cierre de modales, estructura de formularios, carritos/resúmenes) salvo que exista una mejora medible y evidente.
- **Umbral de Doherty (< 400 ms):** La productividad y percepción de fluidez caen si el sistema tarda más de `400 ms` sin responder.
  - Toda interacción debe producir respuesta visual en `< 100 ms` (estado activo/optimista) y feedback de progreso en `< 400 ms` si la operación continúa en segundo plano.

## 3. Auditoría Obligatoria de los 4 Estados de Interfaz

Ninguna vista, lista, tabla, formulario o petición asíncrona está completa sin diseñar e implementar explícitamente estos 4 estados:

| Estado | Regla de Implementación Obligatoria | Qué Evitar |
| :--- | :--- | :--- |
| **Loading** | Usa *skeletons* que respeten la geometría del contenido real en cargas iniciales y *spinners* contextuales en acciones puntuales (ej. dentro del botón con `disabled` y texto claro). | Pantallas en blanco, saltos de layout (*CLS*) o bloquear toda la página por una acción local. |
| **Empty State** | Explica por qué está vacío en lenguaje humano e incluye un **CTA claro** para resolverlo (ej. "Agregar pasajero", "Limpiar filtros"). | Tablas vacías sin mensaje, "No data" genérico o callejones sin salida sin acción siguiente. |
| **Error State** | Indica qué ocurrió, conserva los datos ingresados por el usuario y ofrece recuperación directa ("Reintentar", editar campo específico, contacto de soporte si es crítico). | Borrar el formulario al fallar, mostrar `Error 500` / mensajes técnicos crudos o usar solo color sin texto/icono. |
| **Success** | Confirma explícitamente la finalización de la acción (toast no intrusivo, banner o pantalla de confirmación con siguiente paso claro). | Silencio tras guardar o redirecciones abruptas sin confirmar que el cambio se aplicó. |

## Checklist Rápido de Revisión

- [ ] ¿El usuario sabe en todo momento dónde está y qué está pasando?
- [ ] ¿Se respetan Fitts, Hick, Jakob y respuesta < 400 ms?
- [ ] ¿Están cubiertos los 4 estados: Loading, Empty, Error y Success?
- [ ] ¿Las acciones destructivas tienen prevención y confirmación clara?
