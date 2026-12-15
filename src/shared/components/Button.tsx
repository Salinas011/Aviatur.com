import React from 'react';

export type ButtonVariant = 'primary' | 'secondary' | 'stroke' | 'ghost' | 'transparent';
export type ButtonSize = 'xs' | 'sm' | 'lg' | 'xl';

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
  children: React.ReactNode;
}

export const Button: React.FC<ButtonProps> = ({
  variant = 'primary',
  size = 'lg',
  fullWidth = false,
  disabled = false,
  className = '',
  children,
  ...props
}) => {
  const baseStyles =
    'inline-flex items-center justify-center gap-1.5 font-medium rounded-full transition-all select-none focus-visible:outline-2 focus-visible:outline-offset-2';

  const sizeStyles: Record<ButtonSize, string> = {
    xs: 'px-3.5 py-2 text-xs leading-[1.4] min-h-[2.75rem] tablet:min-h-[2.25rem]',
    sm: 'px-5 py-2.5 text-sm min-h-[2.75rem] tablet:min-h-[2.5rem]',
    lg: 'px-6 py-3 text-base min-h-[2.75rem]',
    xl: 'px-8 py-3.5 text-base min-h-[3rem]',
  };

  const variantStyles: Record<ButtonVariant, string> = {
    primary: disabled
      ? 'bg-[var(--ds-gray-200)] text-[var(--ds-gray-700)] cursor-not-allowed'
      : 'bg-[var(--ds-action)] hover:bg-[var(--ds-action-hover)] text-[var(--ds-white)] shadow-sm cursor-pointer active:scale-[0.98]',
    secondary: disabled
      ? 'bg-[var(--ds-gray-200)] text-[var(--ds-gray-700)] cursor-not-allowed'
      : 'bg-[var(--ds-white)] text-[var(--ds-secondary)] shadow-[var(--ds-shadow-lg)] hover:bg-[var(--ds-surface)] focus-visible:outline-[var(--ds-primary)] cursor-pointer active:scale-[0.98]',
    stroke: disabled
      ? 'border border-[var(--ds-gray-300)] text-[var(--ds-gray-700)] cursor-not-allowed'
      : 'bg-[var(--ds-white)] border border-[var(--ds-gray-300)] text-[var(--ds-secondary)] hover:bg-[var(--ds-surface)] hover:border-[var(--ds-gray-500)] cursor-pointer active:scale-[0.98]',
    ghost: disabled
      ? 'text-[var(--ds-gray-700)] cursor-not-allowed'
      : 'text-[var(--ds-primary)] underline underline-offset-4 hover:bg-[var(--ds-primary-25)] cursor-pointer',
    transparent: disabled
      ? 'bg-[var(--ds-white)]/20 text-[var(--ds-white)]/60 cursor-not-allowed'
      : 'bg-[var(--ds-white)]/25 backdrop-blur-xs border border-[var(--ds-white)]/35 text-[var(--ds-white)] shadow-[var(--ds-shadow-lg)] hover:bg-[var(--ds-white)]/35 cursor-pointer active:scale-[0.98]',
  };

  return (
    <button
      disabled={disabled}
      className={`${baseStyles} ${sizeStyles[size]} ${variantStyles[variant]} ${
        fullWidth ? 'w-full' : ''
      } ${className}`}
      {...props}
    >
      {children}
    </button>
  );
};
