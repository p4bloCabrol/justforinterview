export const BUTTON_VARIANT = ['primary', 'secondary', 'ghost', 'danger'] as const;
export type ButtonVariant = (typeof BUTTON_VARIANT)[number];

export const BUTTON_SIZE = ['sm', 'md', 'lg'] as const;
export type ButtonSize = (typeof BUTTON_SIZE)[number];

interface BaseButtonProps extends React.ComponentProps<'button'> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    loading?: boolean;
    leftIcon?: React.ReactNode;
    rightIcon?: React.ReactNode;
}


// case 1: Only text button (mandatory children)
interface TextButtonProps extends BaseButtonProps {
    children: string;
}

// case 2: Only icon button (No children, flexible aria-label and aria-labelledby, Just one icon )
type IconOnlyButtonProps = BaseButtonProps & {
    children?: never;
} & (
    | { leftIcon: React.ReactNode; rightIcon?: never }
    | { rightIcon: React.ReactNode; leftIcon?: never }
) & (
     |   {'aria-labelledby': string; 'aria-label'?: never;}
     |   {'aria-labelledby'?: never; 'aria-label': string;}
)

export type ButtonProps = TextButtonProps | IconOnlyButtonProps;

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
        { leftIcon }
        { loading && <span className="jfi-spinner" aria-hidden="true"/>}
        { children }
        { rightIcon }
    </button>
  )
}
