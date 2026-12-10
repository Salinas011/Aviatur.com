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
    'inline-flex items-center justify-center gap-2 font-medium rounded-full transition-all select-none';

  const sizeStyles: Record<ButtonSize, string> = {
    xs: 'px-3.5 py-2 text-xs min-h-[2.25rem]',
    sm: 'px-5 py-2.5 text-sm min-h-[2.5rem]',
    lg: 'px-6 py-3 text-base min-h-[2.75rem]',
    xl: 'px-8 py-3.5 text-base min-h-[3rem]',
  };

  const variantStyles: Record<ButtonVariant, string> = {
    primary: disabled
      ? 'bg-[#E2E8F0] text-[#475569] cursor-not-allowed'
      : 'bg-[#008767] hover:bg-[#007055] text-white shadow-sm cursor-pointer active:scale-[0.98]',
    secondary: disabled
      ? 'bg-[#E2E8F0] text-[#475569] cursor-not-allowed'
      : 'bg-white text-[#042A44] border border-gray-300/80 shadow-[0px_2px_6px_rgba(4,42,68,0.08),0px_1px_2px_rgba(4,42,68,0.05)] hover:bg-[#F4F6F8] hover:border-[#005CB9]/30 hover:shadow-[0px_3px_10px_rgba(4,42,68,0.1)] cursor-pointer active:scale-[0.98]',
    stroke: disabled
      ? 'border border-[#CBD5E1] text-[#64748B] cursor-not-allowed'
      : 'bg-white border border-gray-300 text-[#042A44] hover:bg-gray-50 cursor-pointer',
    ghost: disabled
      ? 'text-[#64748B] cursor-not-allowed'
      : 'text-[#005CB9] hover:bg-blue-50/70 cursor-pointer',
    transparent: disabled
      ? 'text-[#64748B] cursor-not-allowed'
      : 'bg-transparent text-[#042A44] hover:bg-gray-100/70 cursor-pointer',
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
