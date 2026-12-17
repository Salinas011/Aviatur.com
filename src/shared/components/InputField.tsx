import React, { useState, useId, useRef, useImperativeHandle } from 'react';
import { ChevronDown, Eye, EyeOff, Info, X } from 'lucide-react';
import { FundamentalsIcon } from './FundamentalsIcon';

export type InputState = 'default' | 'complete' | 'warning' | 'error' | 'disabled';
export type InputVariant = 'default' | 'search';

interface BaseProps {
  label?: string;
  state?: InputState;
  variant?: InputVariant;
  isActive?: boolean;
  helperText?: string;
  leftIcon?: React.ReactNode;
  containerClassName?: string;
  wrapperClassName?: string;
  labelClassName?: string;
  clearButtonClassName?: string;
}

interface TextInputProps
  extends BaseProps,
    Omit<React.InputHTMLAttributes<HTMLInputElement>, 'size'> {
  as?: 'input';
  clearable?: boolean;
  onClear?: () => void;
  inputRef?: React.Ref<HTMLInputElement>;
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
    border: 'border-[var(--ds-gray-300)] bg-[var(--ds-white)]',
    label: 'text-[var(--ds-gray-800)]',
    text: 'text-[var(--ds-secondary)] placeholder-[var(--ds-gray-500)]',
    icon: 'text-[var(--ds-gray-800)]',
    supporting: 'text-[var(--ds-gray-800)]',
  },
  complete: {
    border: 'border-[var(--ds-secondary)] bg-[var(--ds-white)]',
    label: 'text-[var(--ds-secondary)]',
    text: 'text-[var(--ds-secondary)] placeholder-[var(--ds-gray-500)]',
    icon: 'text-[var(--ds-secondary)]',
    supporting: 'text-[var(--ds-secondary)]',
  },
  warning: {
    border: 'border-[var(--ds-primary)] bg-[var(--ds-white)]',
    label: 'text-[var(--ds-primary)]',
    text: 'text-[var(--ds-primary)] placeholder-[var(--ds-primary)]/60',
    icon: 'text-[var(--ds-primary)]',
    supporting: 'text-[var(--ds-primary)]',
  },
  error: {
    border: 'border-[var(--ds-destructive)] bg-[var(--ds-white)]',
    label: 'text-[var(--ds-destructive)]',
    text: 'text-[var(--ds-destructive)] placeholder-[var(--ds-destructive)]/60',
    icon: 'text-[var(--ds-destructive)]',
    supporting: 'text-[var(--ds-destructive)]',
  },
  disabled: {
    border: 'border-[var(--ds-gray-300)] bg-[var(--ds-white)] cursor-not-allowed',
    label: 'text-[var(--ds-gray-500)]',
    text: 'text-[var(--ds-gray-500)] placeholder-[var(--ds-gray-500)] cursor-not-allowed',
    icon: 'text-[var(--ds-gray-500)]',
    supporting: 'text-[var(--ds-gray-800)]',
  },
};

export const InputField: React.FC<InputFieldProps> = ({
  label,
  state = 'default',
  variant = 'default',
  isActive = false,
  helperText,
  leftIcon,
  containerClassName = '',
  wrapperClassName = '',
  labelClassName = '',
  clearButtonClassName,
  className = '',
  ...props
}) => {
  const generatedId = useId();
  const inputId = props.id || generatedId;
  const helperId = helperText ? `${inputId}-helper` : undefined;
  const internalInputRef = useRef<HTMLInputElement>(null);
  const externalRef = props.as !== 'select' ? props.inputRef : undefined;
  useImperativeHandle(externalRef, () => internalInputRef.current as HTMLInputElement);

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

  if (variant === 'search' && props.as !== 'select') {
    const {
      as: _as,
      clearable = true,
      onClear,
      onFocus: inputOnFocus,
      onBlur: inputOnBlur,
      disabled: inputDisabled,
      type: inputType,
      inputRef: _inputRef,
      ...inputRest
    } = props;

    const showClearButton =
      clearable &&
      !isPasswordInput &&
      !isDisabled &&
      !inputDisabled &&
      !inputRest.readOnly &&
      hasValue;

    const handleClear = (e: React.MouseEvent<HTMLButtonElement>) => {
      e.stopPropagation();
      if (onClear) {
        onClear();
      } else if (internalInputRef.current) {
        const setter = Object.getOwnPropertyDescriptor(
          window.HTMLInputElement.prototype,
          'value'
        )?.set;
        setter?.call(internalInputRef.current, '');
        internalInputRef.current.dispatchEvent(new Event('input', { bubbles: true }));
      }
      internalInputRef.current?.focus();
    };

    const resolvedLabelColor =
      resolvedState === 'error'
        ? 'text-[var(--ds-destructive)]'
        : isActive || isFocused
          ? 'text-[var(--ds-secondary)]'
          : 'text-[var(--ds-gray-700)]';

    return (
      <div className={`flex items-center gap-2.5 tablet:gap-2 desk:gap-1.5 w-full min-w-0 ${containerClassName}`}>
        {leftIcon && (
          <span className="shrink-0 transition-colors" aria-hidden="true">
            {leftIcon}
          </span>
        )}
        <div className={`flex-1 min-w-0 ${wrapperClassName}`}>
          {label && (
            <label
              htmlFor={inputId}
              className={`block text-[12px] font-medium leading-[1.3] truncate cursor-text transition-colors ${resolvedLabelColor} ${labelClassName}`}
            >
              {label}
            </label>
          )}
          <input
            ref={internalInputRef}
            id={inputId}
            autoComplete={inputRest.autoComplete ?? 'off'}
            aria-invalid={resolvedState === 'error'}
            aria-describedby={helperId}
            disabled={isDisabled || inputDisabled}
            className={`w-full text-base tablet:text-sm font-semibold placeholder:font-normal leading-snug bg-transparent focus:outline-hidden truncate text-[var(--ds-secondary)] placeholder-[var(--ds-gray-500)] ${className}`}
            {...inputRest}
            type={inputType}
            onFocus={(e) => {
              setIsFocused(true);
              inputOnFocus?.(e);
            }}
            onBlur={(e) => {
              setIsFocused(false);
              inputOnBlur?.(e);
            }}
          />
        </div>
        {showClearButton && (
          <button
            type="button"
            onClick={handleClear}
            aria-label={`Limpiar ${(label || 'búsqueda').toLowerCase()}`}
            className={
              clearButtonClassName ??
              'w-10 h-10 rounded-full flex items-center justify-center text-[var(--ds-gray-700)] hover:bg-[var(--ds-surface)] hover:text-[var(--ds-secondary)] transition-colors cursor-pointer shrink-0'
            }
          >
            <FundamentalsIcon name="close" className="w-4 h-4" />
          </button>
        )}
      </div>
    );
  }

  return (
    <div className={`flex flex-col gap-1 ${containerClassName}`}>
      <div
        className={`relative border rounded-lg px-3.5 flex items-center transition-colors ${
          label ? 'pt-6 pb-2 min-h-[3.75rem]' : 'py-2 min-h-[2.75rem]'
        } ${styles.border} ${wrapperClassName}`}
      >
        {label && (
          <label
            htmlFor={inputId}
            className={`absolute top-1.5 left-3.5 right-3.5 text-xs font-medium leading-none truncate whitespace-nowrap pointer-events-none transition-colors ${styles.label} ${labelClassName}`}
          >
            {label}
          </label>
        )}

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
                inputRef: _inputRef,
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
                } else if (internalInputRef.current) {
                  const setter = Object.getOwnPropertyDescriptor(
                    window.HTMLInputElement.prototype,
                    'value'
                  )?.set;
                  setter?.call(internalInputRef.current, '');
                  internalInputRef.current.dispatchEvent(new Event('input', { bubbles: true }));
                }
                internalInputRef.current?.focus();
              };

              return (
                <>
                  <input
                    ref={internalInputRef}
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
                      className={`absolute right-1 top-1/2 -translate-y-1/2 min-w-[2.75rem] min-h-[2.75rem] flex items-center justify-center transition-colors cursor-pointer rounded-lg hover:bg-[var(--ds-surface)] ${styles.icon}`}
                      aria-label={`Limpiar ${(label || 'campo').replace(/^\*/, '')}`}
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
