import React from 'react';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: 'primary' | 'secondary' | 'outline' | 'destructive' | 'ghost';
    size?: 'sm' | 'md' | 'lg' | 'icon';
    isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
    ({ className, variant = 'primary', size = 'md', isLoading, children, ...props }, ref) => {
        const variantClass = {
            primary: 'bg-primary text-primary-foreground hover:bg-primary/90 shadow',
            secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
            outline: 'border border-input bg-background hover:bg-accent hover:text-accent-foreground',
            destructive: 'bg-destructive text-destructive-foreground hover:bg-destructive/90 shadow-sm',
            ghost: 'hover:bg-accent hover:text-accent-foreground',
        }[variant];

        const sizeClass = {
            sm: 'h-8 rounded-md px-3 text-xs',
            md: 'h-9 px-4 py-2',
            lg: 'h-10 rounded-md px-8',
            icon: 'h-9 w-9 p-0 flex items-center justify-center',
        }[size];

        return (
            <button
                className={`inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50 ${variantClass} ${sizeClass} ${className || ''} ${isLoading ? 'opacity-70 cursor-not-allowed' : ''
                    }`}
                disabled={isLoading || props.disabled}
                ref={ref}
                {...props}
            >
                {isLoading ? (
                    <span className="mr-2 h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                ) : null}
                {children}
            </button>
        );
    }
);
Button.displayName = 'Button';
