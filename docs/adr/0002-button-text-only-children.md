# 0002 — Button children are text only; icons go through props, enforced by a union type

**English** · [Español](#español)

Status: accepted · Date: 2026-12-02 · Component: Button

## Context
An icon-only button with no accessible name is announced as just "button". It is a common bug and invisible on
screen, so the spec asks to make it impossible to write: a button with no text and no `aria-label` must not compile.

To the type system, `children: ReactNode` is the same whether it holds "Delete" or `<TrashIcon />`, so a union
keyed on "has children" cannot tell a labelled button from an unlabelled one if icons may come in as children.

## Options
1. **`children: ReactNode` (composition)** — fully flexible. Cost: the type cannot enforce the accessible name;
   only a runtime check or axe can.
2. **`children: string`, icons through `leftIcon`/`rightIcon` (configuration)** — `ButtonProps` is a union of two
   shapes: a text button, or an icon-only button with exactly one icon and a name. Cost: less flexible children.
3. **A separate `IconButton` component** — each component has one shape and no union. Cost: two components
   sharing styles and behavior.
4. **An explicit discriminant prop (`kind="icon"`)** — easy narrowing inside the component. Cost: consumers write a
   tag that repeats what the props already say, and the two can contradict each other.

## Decision
Option 2. The Button controls its shape, so it uses configuration: icons are part of that shape and go through
props, and `children` is the label. The union is keyed on the props themselves, with no extra tag:

- **Text button**: `children: string`; icons optional on either side.
- **Icon-only button**: `children?: never`; exactly one of `leftIcon` / `rightIcon` (the other is `never`); and
  exactly one of `aria-label` / `aria-labelledby` (both together are rejected: `aria-labelledby` would win and the
  `aria-label` would silently do nothing).

`aria-labelledby` is accepted because it is a valid way to name a control when the label is already visible
elsewhere on the page.

## Consequences
- Easier: a nameless button does not compile. Covered by `@ts-expect-error` cases in the tests.
- Harder: `<Button>Delete {count} files</Button>` does not compile, because mixed JSX children are an array, not a
  string. Use a template string: ``{`Delete ${count} files`}``.
- Harder: no rich text inside the label (`<strong>`), and the future `t()` of the I18nProvider must return strings.
- Limit: TypeScript only checks that `aria-labelledby` is a string, not that the id exists. That is axe's job.
- Limit: the union protects TypeScript consumers only. Story `args` are `Partial<…>`, so stories rely on the
  Storybook accessibility panel instead.

---

<a id="español"></a>

# 0002 — Los children del Button son sólo texto; los íconos van por props, con una unión de tipos — Español

Estado: aceptada · Fecha: 2026-12-02 · Componente: Button

## Contexto
Un botón de sólo ícono sin nombre accesible se anuncia como "botón" a secas. Es un bug común e invisible en
pantalla, así que la ficha pide que sea imposible de escribir: un botón sin texto y sin `aria-label` no tiene que
compilar.

Para el sistema de tipos, `children: ReactNode` es lo mismo si tiene "Borrar" o `<TrashIcon />`. Si los íconos pueden
entrar como children, una unión basada en "tiene children" no puede distinguir un botón con nombre de uno sin nombre.

## Opciones
1. **`children: ReactNode` (composición)**: totalmente flexible. Costo: el tipo no puede exigir el nombre accesible;
   sólo un chequeo en ejecución o axe.
2. **`children: string`, íconos por `leftIcon`/`rightIcon` (configuración)**: `ButtonProps` es una unión de dos
   formas: botón con texto, o botón de sólo ícono con exactamente un ícono y un nombre. Costo: children menos flexibles.
3. **Un componente `IconButton` aparte**: cada componente tiene una sola forma, sin unión. Costo: dos componentes que
   comparten estilos y comportamiento.
4. **Una prop discriminante explícita (`kind="icon"`)**: narrowing fácil dentro del componente. Costo: quien lo usa
   escribe una etiqueta que repite lo que ya dicen las props, y las dos pueden contradecirse.

## Decisión
La opción 2. El Button controla su forma, así que usa configuración: los íconos son parte de esa forma y van por
props, y `children` es el texto. La unión se distingue por las props mismas, sin etiqueta extra:

- **Botón con texto**: `children: string`; íconos opcionales a cualquier lado.
- **Botón de sólo ícono**: `children?: never`; exactamente uno entre `leftIcon` / `rightIcon` (el otro es `never`); y
  exactamente uno entre `aria-label` / `aria-labelledby` (los dos juntos se rechazan: `aria-labelledby` ganaría y el
  `aria-label` no haría nada sin avisar).

Se acepta `aria-labelledby` porque es una forma válida de nombrar un control cuando el texto ya está visible en otro
lugar de la página.

## Consecuencias
- Más fácil: un botón sin nombre no compila. Lo cubren casos con `@ts-expect-error` en los tests.
- Más difícil: `<Button>Borrar {count} archivos</Button>` no compila, porque los children mezclados de JSX son un
  array, no un string. Se usa un template string: ``{`Borrar ${count} archivos`}``.
- Más difícil: no hay texto enriquecido en el label (`<strong>`), y el futuro `t()` del I18nProvider tiene que
  devolver strings.
- Límite: TypeScript sólo verifica que `aria-labelledby` sea un string, no que el id exista. Eso lo controla axe.
- Límite: la unión protege sólo a quien usa TypeScript. Los `args` de las stories son `Partial<…>`, así que en las
  stories el control lo hace el panel de accesibilidad de Storybook.
