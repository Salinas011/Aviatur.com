import React, { useState, useEffect } from 'react';
import { useApp } from '../context/AppContext';
import type { DocType } from '@shared/types';
import { InputField } from '@shared/components/InputField';
import { Button } from '@shared/components/Button';
import { PasswordStrength } from '@shared/components/PasswordStrength';
import {
  validateDocumentNumber,
  validateName,
  validateEmail,
  validatePhone,
  validatePassword,
  validateConfirmPassword,
  getFieldProps,
} from '@shared/utils/validators';
import { X, Info, ChevronLeft, CheckCircle2 } from 'lucide-react';

type AuthViewMode =
  | 'login'
  | 'register'
  | 'forgotPassword'
  | 'emailSent'
  | 'resetPassword'
  | 'resetSuccess'
  | 'passwordExpired';

export const LoginModal: React.FC = () => {
  const { isLoginModalOpen, setIsLoginModalOpen, login, showToast, updateUser } = useApp();

  const [mode, setMode] = useState<AuthViewMode>('login');

  const [docType, setDocType] = useState<DocType>('C.C');
  const [docNumber, setDocNumber] = useState('');
  const [password, setPassword] = useState('');
  const [remember, setRemember] = useState(false);

  const [regForm, setRegForm] = useState({
    firstName: '',
    lastName: '',
    docType: 'C.C' as DocType,
    docNumber: '',
    phone: '',
    email: '',
    password: '',
    confirmPassword: '',
    acceptPolicies: false,
  });

  const [recoveryEmail, setRecoveryEmail] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmNewPass, setConfirmNewPass] = useState('');

  const [touched, setTouched] = useState<Record<string, boolean>>({});
  const [submitted, setSubmitted] = useState(false);

  const markTouched = (field: string) =>
    setTouched((prev) => ({ ...prev, [field]: true }));

  const switchMode = (nextMode: AuthViewMode) => {
    setTouched({});
    setSubmitted(false);
    setMode(nextMode);
  };

  const handleClose = () => {
    setTouched({});
    setSubmitted(false);
    setIsLoginModalOpen(false);
    setMode('login');
  };

  useEffect(() => {
    if (!isLoginModalOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') handleClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isLoginModalOpen]);

  if (!isLoginModalOpen) return null;

  const loginErrors = {
    docNumber: validateDocumentNumber(docNumber, docType),
    password: !password.trim()
      ? 'Ingrese su contraseña'
      : password.length < 6
        ? 'Mínimo 6 caracteres'
        : undefined,
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (loginErrors.docNumber || loginErrors.password) {
      showToast('Revise sus credenciales', 'Complete los campos señalados para iniciar sesión.', 'error');
      return;
    }
    login(docNumber);
  };

  const regPasswordFeedback = validatePassword(regForm.password);
  const regErrors = {
    firstName: validateName(regForm.firstName, 'sus nombres'),
    lastName: validateName(regForm.lastName, 'sus apellidos'),
    docNumber: validateDocumentNumber(regForm.docNumber, regForm.docType),
    phone: validatePhone(regForm.phone),
    email: validateEmail(regForm.email),
    password: regPasswordFeedback.error,
    confirmPassword: validateConfirmPassword(regForm.password, regForm.confirmPassword),
  };

  const hasRegErrors = Object.values(regErrors).some(Boolean);

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (hasRegErrors) {
      showToast('Revise el formulario', 'Corrija los campos señalados en rojo antes de continuar.', 'error');
      return;
    }
    if (!regForm.acceptPolicies) {
      showToast('Políticas requeridas', 'Debe aceptar las políticas de uso de datos.', 'error');
      return;
    }
    updateUser({
      name: regForm.firstName.trim(),
      lastName: regForm.lastName.trim(),
      docType: regForm.docType,
      docNumber: regForm.docNumber.trim(),
      phone: regForm.phone.trim(),
      email: regForm.email.trim(),
    });
    login(regForm.docNumber.trim(), `${regForm.firstName.trim()} ${regForm.lastName.trim()}`);
  };

  const forgotEmailError = validateEmail(recoveryEmail);

  const handleForgotSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (forgotEmailError) {
      showToast('Correo inválido', forgotEmailError, 'error');
      return;
    }
    switchMode('emailSent');
  };

  const resetPasswordFeedback = validatePassword(newPass);
  const resetConfirmError = validateConfirmPassword(newPass, confirmNewPass);

  const handleResetSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (resetPasswordFeedback.error || resetConfirmError) {
      showToast('Revise la nueva contraseña', 'Corrija los campos señalados antes de continuar.', 'error');
      return;
    }
    setNewPass('');
    setConfirmNewPass('');
    setPassword('');
    switchMode('resetSuccess');
  };

  const isLoginFilled = docNumber.trim().length > 0 && password.trim().length > 0;

  return (
    <div
      onClick={handleClose}
      role="dialog"
      aria-modal="true"
      aria-label="Autenticación de usuario"
      className="fixed inset-0 z-50 flex items-end tablet:items-center justify-center overflow-y-auto pt-16 pb-0 tablet:pb-8 px-0 tablet:px-4 bg-black/50 backdrop-blur-[2px] animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white rounded-t-3xl tablet:rounded-3xl max-w-none tablet:max-w-[480px] w-full p-7 sm:p-8 shadow-2xl relative mt-auto tablet:my-auto animate-sheet-up tablet:animate-scale-in"
      >
        <button
          type="button"
          onClick={handleClose}
          className="absolute -top-14 tablet:-top-12 right-4 tablet:right-0 w-10 h-10 rounded-full bg-white shadow-lg flex items-center justify-center text-[#042A44] hover:bg-gray-50 transition-colors cursor-pointer"
          aria-label="Cerrar ventana"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>

        {/* ---------------- VISTA 1: INICIAR SESIÓN ---------------- */}
        {mode === 'login' && (
          <>
            <h2 className="text-[clamp(1.25rem,1.8vw,1.5rem)] font-bold text-[#042A44] text-center mb-6">
              Iniciar sesión
            </h2>

            <form noValidate onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="flex gap-3">
                <InputField
                  as="select"
                  label="Tipo"
                  value={docType}
                  onChange={(e) => setDocType(e.target.value as DocType)}
                  containerClassName="w-24 shrink-0"
                >
                  <option value="C.C">C.C</option>
                  <option value="C.E">C.E</option>
                  <option value="PASAPORTE">PAS</option>
                </InputField>

                <InputField
                  label="Número de documento"
                  type="text"
                  inputMode={docType === 'PASAPORTE' ? 'text' : 'numeric'}
                  required
                  value={docNumber}
                  onChange={(e) => setDocNumber(e.target.value)}
                  onBlur={() => markTouched('loginDoc')}
                  containerClassName="flex-1"
                  {...getFieldProps(
                    submitted || Boolean(touched.loginDoc),
                    loginErrors.docNumber
                  )}
                />
              </div>

              <InputField
                label="Contraseña"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onBlur={() => markTouched('loginPass')}
                {...getFieldProps(
                  submitted || Boolean(touched.loginPass),
                  loginErrors.password
                )}
              />

              <label className="flex items-center gap-2.5 cursor-pointer py-1 min-h-[2rem]">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                  className="w-4 h-4 rounded border-gray-300 accent-[#008767]"
                />
                <span className="text-sm text-[#042A44]">Recordar contraseña</span>
              </label>

              <div>
                <button
                  type="button"
                  onClick={() => switchMode('forgotPassword')}
                  className="text-sm text-[#005CB9] underline hover:text-[#042A44] cursor-pointer py-1"
                >
                  ¿Olvidó su contraseña?
                </button>
              </div>

              <button
                type="submit"
                className={`w-full py-3.5 rounded-full text-base font-medium text-white transition-all cursor-pointer min-h-[2.75rem] ${isLoginFilled
                  ? 'bg-[#008767] hover:bg-[#007055] shadow-sm'
                  : 'bg-[#117A60] hover:bg-[#008767]'
                  }`}
              >
                Continuar
              </button>
            </form>

            <div className="relative my-5 text-center">
              <div className="absolute inset-0 flex items-center">
                <div className="w-full border-t border-gray-200" />
              </div>
              <span className="relative px-3 bg-white text-xs text-[#5A5A5A]">
                o también
              </span>
            </div>

            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <Button
                  type="button"
                  variant="stroke"
                  size="sm"
                  onClick={() => login('1034777658')}
                  className="py-2.5"
                >
                  <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                  </svg>
                  <span className="truncate">
                    <span className="hidden tablet:inline">Continuar con </span>Google
                  </span>
                </Button>

                <Button
                  type="button"
                  variant="stroke"
                  size="sm"
                  onClick={() => login('1034777658')}
                  className="py-2.5"
                >
                  <svg className="w-4 h-4 shrink-0 text-[#1877F2] fill-current" viewBox="0 0 24 24">
                    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                  </svg>
                  <span className="truncate">
                    <span className="hidden tablet:inline">Continuar con </span>Facebook
                  </span>
                </Button>
              </div>

              <div className="flex justify-center">
                <Button
                  type="button"
                  variant="stroke"
                  size="sm"
                  onClick={() => login('1034777658')}
                  className="px-6 py-2.5"
                >
                  <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
                    <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.84c.65-.82 1.1-1.95.97-3.09-.98.04-2.2 1.02-2.85 1.83-.58.71-.98 1.87-.97 2.99 1.11.09 2.2-.91 2.85-1.73z" />
                  </svg>
                  <span>Continuar con Apple</span>
                </Button>
              </div>
            </div>

            <p className="text-center text-xs text-[#5A5A5A] mt-6">
              ¿No tiene cuenta?{' '}
              <button
                type="button"
                onClick={() => switchMode('register')}
                className="text-[#005CB9] underline font-medium cursor-pointer"
              >
                Regístrese aquí
              </button>
            </p>
          </>
        )}

        {/* ---------------- VISTA 2: CREAR UNA CUENTA NUEVA ---------------- */}
        {mode === 'register' && (
          <>
            <h2 className="text-xl font-bold text-[#042A44] text-center mb-6">
              Crear una cuenta nueva
            </h2>

            <form noValidate onSubmit={handleRegisterSubmit} className="space-y-3.5">
              <div className="grid grid-cols-1 tablet:grid-cols-2 gap-3.5">
                <InputField
                  label="Nombres"
                  type="text"
                  autoComplete="given-name"
                  required
                  value={regForm.firstName}
                  onChange={(e) => setRegForm({ ...regForm, firstName: e.target.value })}
                  onBlur={() => markTouched('regFirstName')}
                  {...getFieldProps(
                    submitted || Boolean(touched.regFirstName),
                    regErrors.firstName
                  )}
                />

                <InputField
                  label="Apellidos"
                  type="text"
                  autoComplete="family-name"
                  required
                  value={regForm.lastName}
                  onChange={(e) => setRegForm({ ...regForm, lastName: e.target.value })}
                  onBlur={() => markTouched('regLastName')}
                  {...getFieldProps(
                    submitted || Boolean(touched.regLastName),
                    regErrors.lastName
                  )}
                />
              </div>

              <div className="flex gap-3">
                <InputField
                  as="select"
                  label="Tipo"
                  value={regForm.docType}
                  onChange={(e) => setRegForm({ ...regForm, docType: e.target.value as DocType })}
                  containerClassName="w-24 shrink-0"
                >
                  <option value="C.C">C.C</option>
                  <option value="C.E">C.E</option>
                  <option value="PASAPORTE">PAS</option>
                </InputField>

                <InputField
                  label="Número de documento"
                  type="text"
                  inputMode={regForm.docType === 'PASAPORTE' ? 'text' : 'numeric'}
                  required
                  value={regForm.docNumber}
                  onChange={(e) => setRegForm({ ...regForm, docNumber: e.target.value })}
                  onBlur={() => markTouched('regDocNumber')}
                  containerClassName="flex-1"
                  {...getFieldProps(
                    submitted || Boolean(touched.regDocNumber),
                    regErrors.docNumber
                  )}
                />
              </div>

              <InputField
                label="Correo electrónico"
                type="email"
                inputMode="email"
                autoComplete="email"
                required
                value={regForm.email}
                onChange={(e) => setRegForm({ ...regForm, email: e.target.value })}
                onBlur={() => markTouched('regEmail')}
                {...getFieldProps(
                  submitted || Boolean(touched.regEmail),
                  regErrors.email
                )}
              />

              <InputField
                label="Celular"
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                required
                value={regForm.phone}
                onChange={(e) => setRegForm({ ...regForm, phone: e.target.value })}
                onBlur={() => markTouched('regPhone')}
                {...getFieldProps(
                  submitted || Boolean(touched.regPhone),
                  regErrors.phone
                )}
              />

              <InputField
                label="Contraseña"
                type="password"
                autoComplete="new-password"
                required
                value={regForm.password}
                onChange={(e) => setRegForm({ ...regForm, password: e.target.value })}
                onBlur={() => markTouched('regPassword')}
                {...getFieldProps(
                  submitted || Boolean(touched.regPassword),
                  regPasswordFeedback
                )}
              />

              <PasswordStrength password={regForm.password} />

              <InputField
                label="Repetir contraseña"
                type="password"
                autoComplete="new-password"
                required
                value={regForm.confirmPassword}
                onChange={(e) => setRegForm({ ...regForm, confirmPassword: e.target.value })}
                onBlur={() => markTouched('regConfirm')}
                {...getFieldProps(
                  submitted || Boolean(touched.regConfirm) || regForm.confirmPassword.length > 0,
                  regErrors.confirmPassword
                )}
              />

              <div className="space-y-1.5 pt-1">
                <label className="flex items-center gap-2.5 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={regForm.acceptPolicies}
                    onChange={(e) => setRegForm({ ...regForm, acceptPolicies: e.target.checked })}
                    className="w-4 h-4 rounded border-gray-300 accent-[#008767]"
                  />
                  <span className="text-xs text-[#042A44]">
                    Acepto las{' '}
                    <span className="text-[#005CB9] underline font-semibold">
                      políticas de uso de datos
                    </span>
                  </span>
                </label>
                {submitted && !regForm.acceptPolicies && (
                  <p role="alert" className="flex items-center gap-1 text-xs font-medium text-[#AC1D1D]">
                    <Info className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>Debe aceptar las políticas de uso de datos</span>
                  </p>
                )}
              </div>

              <Button type="submit" variant="primary" size="lg" fullWidth className="mt-2">
                Crear cuenta
              </Button>
            </form>

            <p className="text-center text-xs text-[#5A5A5A] mt-5">
              ¿Ya tiene cuenta?{' '}
              <button
                type="button"
                onClick={() => switchMode('login')}
                className="text-[#005CB9] underline font-medium cursor-pointer"
              >
                Iniciar sesión
              </button>
            </p>
          </>
        )}

        {/* ---------------- VISTA 3: OLVIDÉ MI CONTRASEÑA ---------------- */}
        {mode === 'forgotPassword' && (
          <>
            <button
              type="button"
              onClick={() => switchMode('login')}
              className="flex items-center gap-1 text-xs font-medium text-[#005CB9] hover:underline mb-3 cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>Volver a iniciar sesión</span>
            </button>

            <h2 className="text-xl font-bold text-[#042A44] text-center mb-6">
              Olvidé mi contraseña
            </h2>

            <form noValidate onSubmit={handleForgotSubmit} className="space-y-4">
              <InputField
                label="Correo electrónico"
                type="email"
                inputMode="email"
                required
                value={recoveryEmail}
                onChange={(e) => setRecoveryEmail(e.target.value)}
                onBlur={() => markTouched('forgotEmail')}
                {...getFieldProps(
                  submitted || Boolean(touched.forgotEmail),
                  forgotEmailError
                )}
              />

              <div className="bg-[#EBF4FD] text-[#005CB9] rounded-xl px-3.5 py-2.5 flex items-center gap-2 text-[11px] font-medium">
                <Info className="w-4 h-4 shrink-0" />
                <span>En su correo electrónico recibirá un link para restablecer su contraseña.</span>
              </div>

              <div className="flex justify-center pt-1">
                <Button type="submit" variant="primary" size="lg" className="px-10">
                  Continuar
                </Button>
              </div>
            </form>
          </>
        )}

        {/* ---------------- VISTA 4: ENLACE DE RECUPERACIÓN ENVIADO ---------------- */}
        {mode === 'emailSent' && (
          <div className="text-center space-y-4">
            <h2 className="text-xl font-bold text-[#042A44]">
              Enlace de recuperación enviado
            </h2>

            <p className="text-xs text-[#5A5A5A] leading-relaxed">
              Se ha enviado un correo electrónico a la cuenta registrada con un enlace para restablecer la contraseña. Si no recibe el correo, revise la carpeta de correo no deseado o intente nuevamente.
            </p>

            <div className="bg-[#EBF4FD] text-[#005CB9] rounded-xl px-3.5 py-2.5 flex items-center justify-center gap-2 text-[11px] font-medium">
              <Info className="w-4 h-4 shrink-0" />
              <span>Nota: solo es posible solicitar una nueva contraseña cada 2 horas.</span>
            </div>

            <div className="pt-2 flex flex-col items-center gap-3">
              <Button
                type="button"
                variant="primary"
                size="lg"
                onClick={() => switchMode('resetPassword')}
                className="px-10"
              >
                Aceptar
              </Button>
              <button
                type="button"
                onClick={() =>
                  showToast('Enlace reenviado', `Se ha reenviado el enlace a ${recoveryEmail || 'su correo'}.`)
                }
                className="text-xs text-[#005CB9] underline hover:text-[#042A44] cursor-pointer py-1"
              >
                Reenviar correo de recuperación
              </button>
            </div>
          </div>
        )}

        {/* ---------------- VISTA 5: REESTABLECER CONTRASEÑA ---------------- */}
        {mode === 'resetPassword' && (
          <>
            <h2 className="text-xl font-bold text-[#042A44] text-center mb-6">
              Restablecer contraseña
            </h2>

            <form noValidate onSubmit={handleResetSubmit} className="space-y-4">
              <InputField
                label="Nueva contraseña"
                type="password"
                required
                value={newPass}
                onChange={(e) => setNewPass(e.target.value)}
                onBlur={() => markTouched('resetNewPass')}
                {...getFieldProps(
                  submitted || Boolean(touched.resetNewPass),
                  resetPasswordFeedback
                )}
              />

              <PasswordStrength password={newPass} />

              <InputField
                label="Confirmar contraseña"
                type="password"
                required
                value={confirmNewPass}
                onChange={(e) => setConfirmNewPass(e.target.value)}
                onBlur={() => markTouched('resetConfirm')}
                {...getFieldProps(
                  submitted || Boolean(touched.resetConfirm) || confirmNewPass.length > 0,
                  resetConfirmError
                )}
              />

              <div className="flex justify-center pt-2">
                <Button type="submit" variant="primary" size="lg" className="px-10">
                  Restablecer contraseña
                </Button>
              </div>
            </form>
          </>
        )}

        {/* ---------------- VISTA 5B: CONTRASEÑA RESTABLECIDA ---------------- */}
        {mode === 'resetSuccess' && (
          <div className="text-center space-y-4 py-2">
            <div className="mx-auto w-14 h-14 rounded-full bg-[var(--ds-success-50)] text-[var(--ds-success-600)] flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
            </div>

            <h2 className="text-xl font-bold text-[var(--ds-secondary)]">
              Contraseña restablecida
            </h2>

            <p className="text-sm text-[var(--ds-gray-800)] leading-relaxed">
              Su contraseña ha sido actualizada correctamente. Ya puede iniciar sesión con su nueva clave.
            </p>

            <div className="pt-2 flex flex-col gap-2.5">
              <Button
                type="button"
                variant="primary"
                size="lg"
                fullWidth
                onClick={() => switchMode('login')}
              >
                Iniciar sesión
              </Button>

              <Button
                type="button"
                variant="ghost"
                size="lg"
                fullWidth
                onClick={handleClose}
              >
                Cerrar
              </Button>
            </div>
          </div>
        )}

        {/* ---------------- VISTA 6: ACTUALIZAR CONTRASEÑA (VENCIDA) ---------------- */}
        {mode === 'passwordExpired' && (
          <div className="text-center space-y-4">
            <h2 className="text-xl font-bold text-[#042A44]">
              Es momento de actualizar su contraseña
            </h2>

            <p className="text-xs text-[#5A5A5A] leading-relaxed">
              Por su seguridad, en Aviatur le solicitamos renovar su contraseña periódicamente.
            </p>

            <p className="text-xs text-[#5A5A5A] leading-relaxed">
              Su contraseña actual ha cumplido su período de vigencia. Actualícela ahora para continuar utilizando su cuenta.
            </p>

            <div className="bg-[#EBF4FD] text-[#005CB9] rounded-xl px-3.5 py-2.5 flex items-center justify-center gap-2 text-[11px] font-medium">
              <Info className="w-4 h-4 shrink-0" />
              <span>Use una contraseña nueva y segura.</span>
            </div>

            <div className="pt-2 flex flex-col items-center gap-3">
              <Button
                type="button"
                variant="primary"
                size="lg"
                onClick={() => switchMode('resetPassword')}
                className="w-full sm:w-auto px-10"
              >
                Actualizar contraseña
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
