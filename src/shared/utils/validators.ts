import type { DocType, CardBrand } from '@shared/types';
import type { InputState } from '@shared/components/InputField';
import { isCardExpired } from './currency';

export interface ValidationFeedback {
  error?: string;
  warning?: string;
}

const NAME_REGEX = /^[A-Za-zÁÉÍÓÚáéíóúÑñÜü\s'-]+$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function validateName(value: string, fieldName: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return `Ingrese ${fieldName}`;
  if (trimmed.length < 2) return 'Debe tener al menos 2 caracteres';
  if (!NAME_REGEX.test(trimmed)) return 'Solo se permiten letras y espacios';
  return undefined;
}

export function validateRequiredText(
  value: string,
  label: string,
  minLength = 2
): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return `Ingrese ${label}`;
  if (trimmed.length < minLength) return `Debe tener al menos ${minLength} caracteres`;
  return undefined;
}

export function validateDocumentNumber(value: string, docType: DocType): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return 'Ingrese el número de documento';

  if (docType === 'PASAPORTE') {
    if (!/^[A-Za-z0-9]{5,15}$/.test(trimmed)) {
      return 'El pasaporte debe tener entre 5 y 15 caracteres alfanuméricos';
    }
    return undefined;
  }

  if (docType === 'NIT') {
    if (!/^\d{8,10}$/.test(trimmed)) {
      return 'El NIT debe tener entre 8 y 10 dígitos sin dígito de verificación';
    }
    return undefined;
  }

  if (!/^\d{5,12}$/.test(trimmed)) {
    return 'Ingrese un documento válido (5 a 12 dígitos)';
  }
  return undefined;
}

export function validateEmail(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return 'Ingrese el correo electrónico';
  if (!EMAIL_REGEX.test(trimmed)) return 'Ingrese un correo válido (ej. nombre@correo.com)';
  return undefined;
}

export function validatePhone(value: string): string | undefined {
  const digits = value.replace(/\D/g, '');
  if (!digits) return 'Ingrese el número de celular';
  if (digits.length < 7 || digits.length > 15) {
    return 'Ingrese un número válido (7 a 15 dígitos)';
  }
  return undefined;
}

export function validateBirthDate(
  value: string,
  requireAdult = false
): string | undefined {
  if (!value) return 'Seleccione la fecha de nacimiento';
  const parsed = new Date(`${value}T00:00:00`);
  if (Number.isNaN(parsed.getTime()) || parsed < new Date('1900-01-01')) {
    return 'Ingrese una fecha de nacimiento válida';
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (parsed > today) return 'La fecha no puede ser futura';

  if (requireAdult) {
    const minAdultDate = new Date(
      today.getFullYear() - 18,
      today.getMonth(),
      today.getDate()
    );
    if (parsed > minAdultDate) return 'Debe ser mayor de 18 años';
  }
  return undefined;
}

export function validatePassword(value: string): ValidationFeedback {
  if (!value) return { error: 'Ingrese una contraseña' };
  if (value.length < 8) return { error: 'Mínimo 8 caracteres' };
  if (
    !/[a-z]/.test(value) ||
    !/[A-Z]/.test(value) ||
    !/\d/.test(value) ||
    !/[@#$^&+=.!?\-_*]/.test(value)
  ) {
    return { warning: '' };
  }
  return {};
}

export function validateConfirmPassword(
  password: string,
  confirm: string
): string | undefined {
  if (!confirm) return 'Confirme la contraseña';
  if (password !== confirm) return 'Las contraseñas no coinciden';
  return undefined;
}

export function validateCardNumber(rawDigits: string): string | undefined {
  if (!rawDigits) return 'Ingrese el número de la tarjeta';
  if (rawDigits.length < 15) return 'Ingrese entre 15 y 16 dígitos';
  return undefined;
}

export function validateCardExpiry(expiry: string): ValidationFeedback {
  if (!expiry) return { error: 'Ingrese el vencimiento (MM/AA)' };
  if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiry)) {
    return { error: 'Use el formato MM/AA (ej. 08/28)' };
  }
  if (isCardExpired(expiry)) {
    return { error: 'Esta tarjeta se encuentra vencida' };
  }
  const [mm, yy] = expiry.split('/').map(Number);
  const cardDate = new Date(2000 + yy, mm - 1, 1);
  const now = new Date();
  const threeMonthsAhead = new Date(now.getFullYear(), now.getMonth() + 3, 1);
  if (cardDate <= threeMonthsAhead) {
    return { warning: 'Esta tarjeta vencerá pronto' };
  }
  return {};
}

export function validateCvv(cvv: string, brand: CardBrand): string | undefined {
  if (!cvv) return 'Ingrese el código CVV';
  if ((brand === 'AMEX' || brand === 'AMERICAN EXPRESS') && cvv.length !== 4) {
    return 'Amex requiere 4 dígitos';
  }
  if (cvv.length < 3) return 'Ingrese 3 o 4 dígitos';
  return undefined;
}

export function validatePassportExpiry(
  expiryDate: string,
  docType?: DocType
): ValidationFeedback {
  if (!expiryDate) {
    if (docType === 'PASAPORTE') {
      return { warning: 'Recomendado: agregue el vencimiento del pasaporte' };
    }
    return {};
  }
  const expiry = new Date(`${expiryDate}T00:00:00`);
  if (Number.isNaN(expiry.getTime())) {
    return { error: 'Ingrese una fecha válida' };
  }
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (expiry < today) {
    return { error: 'Este pasaporte se encuentra vencido' };
  }
  const sixMonthsAhead = new Date(
    today.getFullYear(),
    today.getMonth() + 6,
    today.getDate()
  );
  if (expiry <= sixMonthsAhead) {
    return { warning: 'Pasaporte próximo a vencer (menos de 6 meses)' };
  }
  return {};
}

export function getFieldProps(
  showError: boolean,
  result: string | ValidationFeedback | undefined,
  defaultHelper?: string
): { state: InputState; helperText?: string } {
  const feedback: ValidationFeedback =
    typeof result === 'string' ? { error: result } : (result ?? {});

  if (showError && feedback.error) {
    return { state: 'error', helperText: feedback.error };
  }
  if (feedback.warning !== undefined) {
    return { state: 'warning', helperText: feedback.warning || undefined };
  }
  return {
    state: 'default',
    helperText: defaultHelper,
  };
}
