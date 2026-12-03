export const BUTTON_VARIANT = ['primary', 'secondary', 'ghost', 'danger'] as const;
export type ButtonVariant = (typeof BUTTON_VARIANT)[number];

export const BUTTON_SIZE = ['sm', 'md', 'lg'] as const;
export type ButtonSize = (typeof BUTTON_SIZE)[number];

interface BaseButtonProps extends React.ComponentProps<'button'> {
    /** Visual emphasis. Use `danger` only for destructive actions. @default 'secondary' */
    variant?: ButtonVariant;
    /** @default 'md' */
    size?: ButtonSize;
    /**
     * Shows a spinner next to the label and blocks the action (no `onClick`, no form submission).
     * The button stays focusable and is announced as busy.
     * @default false
     */
    loading?: boolean;
    /**
     * Blocks the action like `loading`, but rendered as `aria-disabled`, not the native attribute:
     * the button stays in the tab order. Explain why it is disabled with `aria-describedby`.
     */
    disabled?: boolean;
    /** Icon before the label. Make it decorative (`aria-hidden`): the label names the button. */
    leftIcon?: React.ReactNode;
    /** Icon after the label. Make it decorative (`aria-hidden`): the label names the button. */
    rightIcon?: React.ReactNode;
}


/** Text button: the label is plain text (use a template string for dynamic values). */
interface TextButtonProps extends BaseButtonProps {
    /** Visible label. It is also the accessible name. */
    children: string;
}

/**
 * Icon-only button: no children, exactly one icon, and an accessible name
 * through `aria-label` or `aria-labelledby` (not both).
 */
type IconOnlyButtonProps = BaseButtonProps & {
    children?: never;
} & (
    | { leftIcon: React.ReactNode; rightIcon?: never }
    | { rightIcon: React.ReactNode; leftIcon?: never }
) & (
     |   {'aria-labelledby': string; 'aria-label'?: never;}
     |   {'aria-labelledby'?: never; 'aria-label': string;}
)

/** Either a text button or an icon-only button with an accessible name. */
export type ButtonProps = TextButtonProps | IconOnlyButtonProps;

/**
 * A native `<button>` with variants, sizes, icons and a loading state.
 * Defaults to `type="button"`; native props and `ref` reach the element.
 *
 * @example
 * <Button variant="primary" onClick={save}>Save</Button>
 * <Button leftIcon={<TrashIcon />} aria-label="Delete" />
 */
export const Button = ({
    children,
    leftIcon,
    className,
    rightIcon,
    variant = "secondary",
    size = "md",
    loading = false,
    disabled,
    type,
    onClick,
    ...rest
}:ButtonProps) => {
  const isDisabled = loading || disabled;
  const spinner = <span className="jfi-spinner" aria-hidden="true"/>;
  const spinnerOnRight = loading && Boolean(rightIcon) && !leftIcon;
  const spinnerOnLeft = loading && !spinnerOnRight;
  return (
    <button 
    type = {type ?? "button"}
    {...rest}
    data-variant = {variant}
    data-size = {size}
    className= { className ? "jfi-btn" + " " + className : "jfi-btn" }
    aria-disabled = { isDisabled || undefined  }
    aria-busy = {loading || undefined}
    data-loading = {loading || undefined}
    onClick={(e) => {
        if ( isDisabled ) {
            e.preventDefault();
            return
        }
        onClick?.(e);
    }
    }

    >
        { spinnerOnLeft ? spinner : leftIcon }
        { children }
        { spinnerOnRight ? spinner : rightIcon }
    </button>
  )
}
