import React, { useState, useId, useRef } from 'react';
import { ChevronDown, Eye, EyeOff, Info, X } from 'lucide-react';

export type InputState = 'default' | 'complete' | 'warning' | 'error' | 'disabled';

interface BaseProps {
  label: string;
  state?: InputState;
  helperText?: string;
  leftIcon?: React.ReactNode;
  containerClassName?: string;
}

interface TextInputProps
  extends BaseProps,
    Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  as?: 'input';
  clearable?: boolean;
  onClear?: () => void;
}

interface SelectInputProps
  extends BaseProps,
    React.SelectHTMLAttributes<HTMLSelectElement> {
  as: 'select';
  children: React.ReactNode;
}

type InputFieldProps = TextInputProps | SelectInputProps;

type ResolvedState = 'default' | 'complete' | 'warning' | 'error' | 'disabled';

const STATE_STYLES: Record<
  ResolvedState,
  {
    border: string;
    label: string;
    text: string;
    icon: string;
    supporting: string;
  }
> = {
  default: {
    border: 'border-[#D9D9D9] bg-white',
    label: 'text-[#5A5A5A]',
    text: 'text-[#042A44] placeholder-[#B1B1B1]',
    icon: 'text-[#5A5A5A]',
    supporting: 'text-[#5A5A5A]',
  },
  complete: {
    border: 'border-[#042A44] bg-white',
    label: 'text-[#042A44]',
    text: 'text-[#042A44] placeholder-[#B1B1B1]',
    icon: 'text-[#042A44]',
    supporting: 'text-[#042A44]',
  },
  warning: {
    border: 'border-[#005CB9] bg-white',
    label: 'text-[#005CB9]',
    text: 'text-[#005CB9] placeholder-[#005CB9]/60',
    icon: 'text-[#005CB9]',
    supporting: 'text-[#005CB9]',
  },
  error: {
    border: 'border-[#AC1D1D] bg-white',
    label: 'text-[#AC1D1D]',
    text: 'text-[#AC1D1D] placeholder-[#AC1D1D]/60',
    icon: 'text-[#AC1D1D]',
    supporting: 'text-[#AC1D1D]',
  },
  disabled: {
    border: 'border-[#D9D9D9] bg-white cursor-not-allowed',
    label: 'text-[#B1B1B1]',
    text: 'text-[#B1B1B1] placeholder-[#B1B1B1] cursor-not-allowed',
    icon: 'text-[#B1B1B1]',
    supporting: 'text-[#5A5A5A]',
  },
};

export const InputField: React.FC<InputFieldProps> = ({
  label,
  state = 'default',
  helperText,
  leftIcon,
  containerClassName = '',
  className = '',
  ...props
}) => {
  const generatedId = useId();
  const inputId = props.id || generatedId;
  const helperId = helperText ? `${inputId}-helper` : undefined;
  const inputRef = useRef<HTMLInputElement>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const isDisabled = state === 'disabled' || Boolean(props.disabled);
  const hasValue = props.value !== undefined && String(props.value).trim().length > 0;

  let resolvedState: ResolvedState = 'default';
  if (isDisabled) {
    resolvedState = 'disabled';
  } else if (state === 'error' || state === 'warning' || state === 'complete') {
    resolvedState = state;
  } else if (isFocused || hasValue) {
    resolvedState = 'complete';
  }

  const styles = STATE_STYLES[resolvedState];

  const isPasswordInput =
    props.as !== 'select' &&
    (props as React.InputHTMLAttributes<HTMLInputElement>).type === 'password';

  return (
    <div className={`flex flex-col gap-1 ${containerClassName}`}>
      <div
        className={`relative border rounded-lg px-3.5 pt-6 pb-2 min-h-[3.75rem] flex items-center transition-colors ${styles.border}`}
      >
        <label
          htmlFor={inputId}
          className={`absolute top-1.5 left-3.5 right-3.5 text-xs font-medium leading-none truncate whitespace-nowrap pointer-events-none transition-colors ${styles.label}`}
        >
          {label}
        </label>

        <div className="flex items-center gap-2 w-full">
          {leftIcon && (
            <span className={`shrink-0 transition-colors ${styles.icon}`} aria-hidden="true">
              {leftIcon}
            </span>
          )}

          {props.as === 'select' ? (
            (() => {
              const {
                as: _as,
                onFocus: selectOnFocus,
                onBlur: selectOnBlur,
                children,
                disabled: selectDisabled,
                ...selectRest
              } = props;
              return (
                <>
                  <select
                    id={inputId}
                    aria-invalid={resolvedState === 'error'}
                    aria-describedby={helperId}
                    disabled={isDisabled || selectDisabled}
                    className={`w-full text-base font-normal bg-transparent appearance-none focus:outline-hidden pr-6 ${
                      isDisabled ? 'cursor-not-allowed' : 'cursor-pointer'
                    } ${styles.text} ${className}`}
                    {...selectRest}
                    onFocus={(e) => {
                      setIsFocused(true);
                      selectOnFocus?.(e);
                    }}
                    onBlur={(e) => {
                      setIsFocused(false);
                      selectOnBlur?.(e);
                    }}
                  >
                    {children}
                  </select>
                  <ChevronDown
                    aria-hidden="true"
                    className={`w-4 h-4 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none transition-colors ${styles.icon}`}
                  />
                </>
              );
            })()
          ) : (
            (() => {
              const {
                as: _as,
                clearable = true,
                onClear,
                onFocus: inputOnFocus,
                onBlur: inputOnBlur,
                disabled: inputDisabled,
                type: inputType,
                ...inputRest
              } = props;

              const showClearButton =
                clearable &&
                !isPasswordInput &&
                !isDisabled &&
                !inputDisabled &&
                !inputRest.readOnly &&
                inputType !== 'date' &&
                hasValue;

              const handleClear = () => {
                if (onClear) {
                  onClear();
                } else if (inputRef.current) {
                  const setter = Object.getOwnPropertyDescriptor(
                    window.HTMLInputElement.prototype,
                    'value'
                  )?.set;
                  setter?.call(inputRef.current, '');
                  inputRef.current.dispatchEvent(new Event('input', { bubbles: true }));
                }
                inputRef.current?.focus();
              };

              return (
                <>
                  <input
                    ref={inputRef}
                    id={inputId}
                    aria-invalid={resolvedState === 'error'}
                    aria-describedby={helperId}
                    disabled={isDisabled || inputDisabled}
                    className={`w-full text-base font-normal bg-transparent focus:outline-hidden ${
                      isPasswordInput || showClearButton ? 'pr-10' : ''
                    } ${styles.text} ${className}`}
                    {...inputRest}
                    type={isPasswordInput && showPassword ? 'text' : inputType}
                    onFocus={(e) => {
                      setIsFocused(true);
                      inputOnFocus?.(e);
                    }}
                    onBlur={(e) => {
                      setIsFocused(false);
                      inputOnBlur?.(e);
                    }}
                  />
                  {showClearButton && (
                    <button
                      type="button"
                      onClick={handleClear}
                      className={`absolute right-1 top-1/2 -translate-y-1/2 min-w-[2.75rem] min-h-[2.75rem] flex items-center justify-center transition-colors cursor-pointer rounded-lg hover:bg-gray-100/70 ${styles.icon}`}
                      aria-label={`Limpiar ${label.replace(/^\*/, '')}`}
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  )}
                  {isPasswordInput && !isDisabled && (
                    <button
                      type="button"
                      onClick={() => setShowPassword((prev) => !prev)}
                      className={`absolute right-1 top-1/2 -translate-y-1/2 min-w-[2.75rem] min-h-[2.75rem] flex items-center justify-center transition-colors cursor-pointer rounded-lg ${styles.icon}`}
                      aria-label={showPassword ? 'Ocultar contraseña' : 'Ver contraseña'}
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <Eye className="w-4 h-4" aria-hidden="true" />
                      )}
                    </button>
                  )}
                </>
              );
            })()
          )}
        </div>
      </div>

      {helperText && (
        <span
          id={helperId}
          role={resolvedState === 'error' ? 'alert' : undefined}
          className={`flex items-center gap-1 text-xs font-medium px-0.5 ${styles.supporting}`}
        >
          <Info className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{helperText}</span>
        </span>
      )}
    </div>
  );
};
