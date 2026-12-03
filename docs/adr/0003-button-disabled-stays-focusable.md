# 0003 — A disabled Button stays focusable (`aria-disabled`, not native `disabled`)

**English** · [Español](#español)

Status: accepted · Date: 2026-12-02 · Component: Button

## Context
A native `disabled` button is skipped by Tab, ignores clicks and doesn't submit its form. That is the standard,
but it has two costs:
- **Discoverability:** a keyboard or screen-reader user moving through a form never learns that a disabled
  "Submit" exists, so they don't know something is missing before they can submit.
- **Focus loss:** if a button becomes disabled while it has focus (a form turning invalid, an action starting),
  focus jumps to `<body>`.

[ADR 0001](0001-button-loading-blocks-without-disabling.md) already uses `aria-disabled` for `loading`.

## Options
1. **Native `disabled`** — standard behavior, the browser does the blocking. Cost: not discoverable, focus can be lost.
2. **`aria-disabled` for both `disabled` and `loading`** — one derived value, `isDisabled = loading || disabled`,
   drives both the announcement and the click blocking. Cost: an extra Tab stop that does nothing, a departure from
   what keyboard users expect, and the blocking is ours.
3. **Native for `disabled`, `aria-disabled` for `loading`** — standard where it can be. Cost: two mechanisms for
   two similar states.

## Decision
Option 2. The `disabled` prop is taken out of `rest`, so it never reaches the DOM as the native attribute. The
button stays focusable: it is visibly inactive (the CSS dims it and shows a `not-allowed` cursor through
`[aria-disabled="true"]`), it is announced as unavailable, and its click and form submission are blocked by the
same wrapper as `loading`. The WAI-ARIA Authoring Practices ("Focusability of disabled controls") recognize this
as a valid exception when discoverability matters.

## Consequences
- Easier: focus is never lost, whether the button is disabled before or while it has focus.
- Easier: one rule for both states, from a single derived value.
- Harder: the button doesn't explain *why* it is disabled. That is the consumer's job, for example with
  `aria-describedby` pointing to a hint.
- Harder: `:disabled` no longer matches, and `HTMLButtonElement.disabled` is `false`. Styles and code must look at
  `aria-disabled`.
- Different from native: Tab stops on a disabled button. Pressing it does nothing.

---

<a id="español"></a>

# 0003 — Un Button deshabilitado sigue siendo enfocable (`aria-disabled`, no `disabled` nativo) — Español

Estado: aceptada · Fecha: 2026-12-02 · Componente: Button

## Contexto
Un botón con `disabled` nativo se saltea con Tab, ignora los clics y no envía su formulario. Es el estándar, pero
tiene dos costos:
- **Descubrimiento:** quien recorre un formulario con teclado o lector de pantalla nunca se entera de que existe un
  "Enviar" deshabilitado, así que no sabe que le falta algo para poder enviar.
- **Pérdida de foco:** si un botón se deshabilita mientras tiene foco (el formulario se vuelve inválido, empieza una
  acción), el foco salta al `<body>`.

El [ADR 0001](0001-button-loading-blocks-without-disabling.md) ya usa `aria-disabled` para `loading`.

## Opciones
1. **`disabled` nativo**: comportamiento estándar, el navegador bloquea. Costo: no se descubre, el foco se puede perder.
2. **`aria-disabled` para `disabled` y para `loading`**: un valor derivado, `isDisabled = loading || disabled`, maneja
   el anuncio y el bloqueo del clic. Costo: una parada de Tab que no hace nada, se aparta de lo que espera quien usa
   teclado, y el bloqueo es nuestro.
3. **Nativo para `disabled`, `aria-disabled` para `loading`**: estándar donde se puede. Costo: dos mecanismos para
   dos estados parecidos.

## Decisión
La opción 2. La prop `disabled` se saca de `rest`, así que nunca llega al DOM como atributo nativo. El botón sigue
enfocable: se ve inactivo (el CSS lo atenúa y muestra el cursor `not-allowed` vía `[aria-disabled="true"]`), se
anuncia como no disponible, y su clic y el envío del formulario se bloquean con el mismo wrapper que `loading`.
Las WAI-ARIA Authoring Practices ("Focusability of disabled controls") lo reconocen como una excepción válida cuando
importa que el control se pueda descubrir.

## Consecuencias
- Más fácil: el foco nunca se pierde, se deshabilite el botón antes o mientras tiene foco.
- Más fácil: una sola regla para los dos estados, desde un único valor derivado.
- Más difícil: el botón no explica *por qué* está deshabilitado. Eso queda a cargo de quien lo usa, por ejemplo con
  `aria-describedby` apuntando a un texto de ayuda.
- Más difícil: `:disabled` ya no aplica, y `HTMLButtonElement.disabled` es `false`. Estilos y código tienen que mirar
  `aria-disabled`.
- Distinto del nativo: Tab se detiene en un botón deshabilitado. Apretarlo no hace nada.
