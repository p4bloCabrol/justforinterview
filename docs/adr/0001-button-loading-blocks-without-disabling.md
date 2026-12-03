# 0001 — A loading Button blocks the action without disabling the button

**English** · [Español](#español)

Status: accepted · Date: 2026-12-02 · Component: Button

## Context
While `loading`, the button must prevent a second submission (double payment, duplicate request) and tell
assistive technology that it is busy. The spec also requires that the button keeps its focus and its width.

A native `disabled` attribute would block the click, but it also takes the button out of the tab order. If the
button turns disabled while it has focus (the usual case: the user just pressed it), focus jumps to `<body>`
and a keyboard or screen-reader user loses their place.

## Options
1. **Native `disabled` while loading** — the browser blocks everything for free. Cost: focus is lost mid-action
   and the button disappears from Tab navigation.
2. **`aria-disabled` + `aria-busy`, and intercept the click** — the button stays focusable and announced as busy;
   our `onClick` wrapper does not call the consumer's handler and calls `preventDefault()` so a `type="submit"`
   button does not submit its form. Cost: we implement the blocking ourselves, so it needs tests.
3. **Option 2 plus `stopPropagation()`** — the click doesn't reach any ancestor either. Cost: it breaks
   listeners that other components own, such as a Modal's or Tooltip's "click outside" and analytics.

## Decision
Option 2. The button decides what *it* does; whether a Modal closes is the Modal's decision, so propagation is
left alone. The three parts of the click are kept apart on purpose:
- the consumer's code → not called;
- the browser's default action (form submission) → `preventDefault()`;
- propagation to ancestors → untouched.

The spinner (`.jfi-spinner`, `aria-hidden="true"`) is rendered **next to** the text, not instead of it:
the action is in progress, the label is not "loading". The text keeps the accessible name ("Pay, button, busy"),
tells the user *which* action is running, and keeps the width stable. No user-facing "Loading…" string is
hardcoded in the component.

The spinner takes an icon's place, so there is only ever one: it replaces `rightIcon` when that is the only icon,
and otherwise goes at the start (replacing `leftIcon` if there is one). Both positions are derived values
(`spinnerOnLeft`, `spinnerOnRight`) computed before the JSX, so the template only reads them.

`aria-busy`, `aria-disabled` and `data-loading` exist only while loading (`loading || undefined`). In HTML every
attribute is a string, and the CSS selects `[data-loading]` by presence, so `data-loading="false"` would still match.

## Consequences
- Easier: focus is never lost during an async action; screen readers announce the busy state.
- Easier: other components keep receiving the click event.
- Harder: blocking is our code, not the browser's. It is covered by tests (mouse, Enter, Space, form submission).
- While loading, the replaced icon is hidden; with both icons, only the right one stays visible.

---

<a id="español"></a>

# 0001 — Un Button en loading bloquea la acción sin deshabilitar el botón — Español

Estado: aceptada · Fecha: 2026-12-02 · Componente: Button

## Contexto
Mientras está en `loading`, el botón tiene que evitar un segundo envío (doble pago, pedido duplicado) y avisarle
a la tecnología asistiva que está ocupado. La ficha además pide que el botón conserve el foco y el ancho.

Un `disabled` nativo bloquearía el clic, pero también saca al botón del orden del Tab. Si el botón se deshabilita
mientras tiene foco (el caso normal: el usuario acaba de apretarlo), el foco salta al `<body>` y quien usa teclado
o lector de pantalla pierde su lugar.

## Opciones
1. **`disabled` nativo mientras carga**: el navegador bloquea todo gratis. Costo: el foco se pierde a mitad de la
   acción y el botón desaparece de la navegación con Tab.
2. **`aria-disabled` + `aria-busy`, e interceptar el clic**: el botón sigue enfocable y se anuncia como ocupado;
   nuestro `onClick` no llama al del consumidor y hace `preventDefault()` para que un `type="submit"` no envíe el
   formulario. Costo: el bloqueo lo implementamos nosotros, así que necesita tests.
3. **La opción 2 más `stopPropagation()`**: el clic tampoco llega a los ancestros. Costo: rompe listeners de otros
   componentes, como el "clic afuera" de un Modal o un Tooltip, y los analytics.

## Decisión
La opción 2. El botón decide lo que hace *él*; si un Modal se cierra o no lo decide el Modal, así que la propagación
no se toca. Los tres problemas del evento se separan a propósito:
- el código del consumidor → no se llama;
- la acción por defecto del navegador (enviar el formulario) → `preventDefault()`;
- la propagación a los ancestros → no se toca.

El spinner (`.jfi-spinner`, `aria-hidden="true"`) se renderiza **al lado** del texto, no en su lugar: lo que está en
curso es la acción, el texto no está "cargando". El texto mantiene el nombre accesible ("Pagar, botón, ocupado"),
le dice al usuario *qué* acción corre y mantiene el ancho estable. El componente no tiene ningún "Cargando…" escrito
a mano.

El spinner ocupa el lugar de un ícono, así que nunca hay más de uno: reemplaza a `rightIcon` cuando es el único ícono,
y si no va al principio (reemplazando a `leftIcon` si existe). Las dos posiciones son valores derivados
(`spinnerOnLeft`, `spinnerOnRight`) calculados antes del JSX, así que el template sólo los lee.

`aria-busy`, `aria-disabled` y `data-loading` existen sólo mientras carga (`loading || undefined`). En HTML todo
atributo es texto, y el CSS selecciona `[data-loading]` por presencia, así que `data-loading="false"` también aplicaría.

## Consecuencias
- Más fácil: el foco nunca se pierde durante una acción asíncrona; el lector de pantalla anuncia que está ocupado.
- Más fácil: los demás componentes siguen recibiendo el evento de clic.
- Más difícil: el bloqueo es código nuestro, no del navegador. Lo cubren tests (mouse, Enter, Espacio, envío del form).
- Mientras carga, el ícono reemplazado no se ve; con los dos íconos, sólo queda visible el de la derecha.
