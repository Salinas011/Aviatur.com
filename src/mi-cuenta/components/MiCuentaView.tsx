import React, { useEffect, useState } from 'react';
import { useApp } from '@aviatur/context/AppContext';
import type { DocType, Gender, BillingInfo } from '@shared/types';
import { InputField } from '@shared/components/InputField';
import { Button } from '@shared/components/Button';
import { PasswordStrength } from '@shared/components/PasswordStrength';
import { ConfirmModal } from '@shared/components/ConfirmModal';
import { Tooltip } from '@shared/components/Tooltip';
import { CardBrandBadge } from '@shared/components/CardBrandBadge';
import { ChevronLeft, ChevronRight, CreditCard, User, FileText, CheckCircle2, AlertCircle, Compass, Calendar, AlertTriangle, Copy, Check } from 'lucide-react';
import { getReservationCategoryMeta, getUpcomingTripCardData } from '@products/registry';
import {
  validateName,
  validateRequiredText,
  validateDocumentNumber,
  validateEmail,
  validatePhone,
  validateBirthDate,
  validatePassword,
  validateConfirmPassword,
  getFieldProps,
} from '@shared/utils/validators';

const isPassportExpiringSoon = (expiryDate: string): boolean => {
  if (!expiryDate) return false;
  const expiry = new Date(expiryDate);
  const sixMonthsAhead = new Date();
  sixMonthsAhead.setMonth(sixMonthsAhead.getMonth() + 6);
  return expiry <= sixMonthsAhead;
};

export const MiCuentaView: React.FC = () => {
  const {
    user,
    updateUser,
    billingInfo,
    billingProfiles,
    updateBillingInfo,
    cards,
    passengers,
    reservations,
    setSelectedReservation,
    navigateTo,
    showToast,
    setDashboardFormOpen,
  } = useApp();

  const [subView, setSubView] = useState<'overview' | 'editPersonal' | 'editBilling'>('overview');

  useEffect(() => {
    setDashboardFormOpen(subView !== 'overview');
    return () => setDashboardFormOpen(false);
  }, [subView, setDashboardFormOpen]);
  const [discardModalOpen, setDiscardModalOpen] = useState(false);
  const [activeTripIndex, setActiveTripIndex] = useState(0);
  const [copiedTripRef, setCopiedTripRef] = useState(false);
  const [personalTouched, setPersonalTouched] = useState<Record<string, boolean>>({});
  const [personalSubmitted, setPersonalSubmitted] = useState(false);
  const [billingTouched, setBillingTouched] = useState<Record<string, boolean>>({});
  const [billingSubmitted, setBillingSubmitted] = useState(false);

  const initialPersonal = {
    docType: user.docType,
    docNumber: user.docNumber,
    name: user.name,
    lastName: user.lastName,
    birthDate: user.birthDate,
    gender: user.gender,
    address: user.address,
    country: user.country,
    city: user.city,
    phone: user.phone,
    email: user.email,
    receiveEmailPromo: user.receiveEmailPromo,
    receiveSmsPromo: user.receiveSmsPromo,
  };

  const [personalForm, setPersonalForm] = useState(initialPersonal);

  const [changePassword, setChangePassword] = useState<'si' | 'no'>('no');
  const [passwords, setPasswords] = useState({
    current: '',
    next: '',
    confirm: '',
  });

  const [billingForm, setBillingForm] = useState<BillingInfo>(
    billingInfo || {
      id: 'bill-01',
      docType: 'C.C',
      docNumber: '',
      firstName: '',
      lastName: '',
      businessName: '',
      email: '',
      address: '',
      country: 'Colombia',
      city: 'Bogotá',
      phone: '',
    }
  );

  const initials =
    `${(user.name ?? '').charAt(0)}${(user.lastName ?? '').charAt(0)}`.toUpperCase() || 'U';

  const hasPersonalChanges =
    JSON.stringify(personalForm) !== JSON.stringify(initialPersonal) ||
    (changePassword === 'si' && (passwords.current.length > 0 || passwords.next.length > 0));

  const nextPasswordFeedback =
    changePassword === 'si' ? validatePassword(passwords.next) : {};

  const personalErrors = {
    docNumber: validateDocumentNumber(personalForm.docNumber, personalForm.docType),
    name: validateName(personalForm.name, 'sus nombres'),
    lastName: validateName(personalForm.lastName, 'sus apellidos'),
    birthDate: validateBirthDate(personalForm.birthDate, true),
    address: validateRequiredText(personalForm.address, 'la dirección', 5),
    country: validateName(personalForm.country, 'el país'),
    city: validateRequiredText(personalForm.city, 'la ciudad o departamento', 2),
    phone: validatePhone(personalForm.phone),
    email: validateEmail(personalForm.email),
    currentPassword:
      changePassword === 'si' && !passwords.current.trim()
        ? 'Ingrese su contraseña actual'
        : undefined,
    nextPassword: nextPasswordFeedback.error,
    confirmPassword:
      changePassword === 'si'
        ? validateConfirmPassword(passwords.next, passwords.confirm)
        : undefined,
  };

  const hasPersonalValidationErrors = Object.values(personalErrors).some(Boolean);

  const isJuridicaBilling = billingForm.docType === 'NIT';
  const billingErrors = {
    docNumber: validateDocumentNumber(billingForm.docNumber, billingForm.docType),
    businessName: isJuridicaBilling
      ? validateRequiredText(billingForm.businessName || '', 'la razón social', 3)
      : undefined,
    firstName: !isJuridicaBilling
      ? validateName(billingForm.firstName, 'los nombres')
      : undefined,
    lastName: !isJuridicaBilling
      ? validateName(billingForm.lastName, 'los apellidos')
      : undefined,
    email: validateEmail(billingForm.email),
    address: validateRequiredText(billingForm.address, 'la dirección', 5),
    country: validateName(billingForm.country, 'el país'),
    city: validateRequiredText(billingForm.city, 'la ciudad', 2),
    phone: validatePhone(billingForm.phone),
  };

  const hasBillingValidationErrors = Object.values(billingErrors).some(Boolean);

  const markPersonalTouched = (field: string) =>
    setPersonalTouched((prev) => ({ ...prev, [field]: true }));

  const markBillingTouched = (field: string) =>
    setBillingTouched((prev) => ({ ...prev, [field]: true }));

  const handleBackFromPersonal = () => {
    if (hasPersonalChanges) {
      setDiscardModalOpen(true);
    } else {
      setPersonalTouched({});
      setPersonalSubmitted(false);
      setSubView('overview');
    }
  };

  const handleSavePersonal = (e: React.FormEvent) => {
    e.preventDefault();
    setPersonalSubmitted(true);
    if (hasPersonalValidationErrors) {
      showToast(
        'Revise los campos marcados',
        'Corrija los datos señalados en rojo antes de guardar.',
        'error'
      );
      return;
    }
    updateUser(personalForm);
    setChangePassword('no');
    setPasswords({ current: '', next: '', confirm: '' });
    setPersonalTouched({});
    setPersonalSubmitted(false);
    setSubView('overview');
  };

  const handleSaveBilling = (e: React.FormEvent) => {
    e.preventDefault();
    setBillingSubmitted(true);
    if (hasBillingValidationErrors) {
      showToast(
        'Revise los datos de facturación',
        'Corrija los campos señalados en rojo antes de guardar.',
        'error'
      );
      return;
    }
    updateBillingInfo(billingForm);
    setBillingTouched({});
    setBillingSubmitted(false);
    setSubView('overview');
  };

  if (subView === 'editPersonal') {
    return (
      <form noValidate onSubmit={handleSavePersonal} className="space-y-6 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleBackFromPersonal}
            className="flex items-center gap-1 text-xs font-semibold text-[#005CB9] hover:underline cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Volver</span>
          </button>
          <span className="text-xs text-[#5A5A5A]">
            Mi perfil / <strong className="font-semibold text-[#042A44]">Actualización de datos</strong>
          </span>
        </div>

        <div>
          <h1 className="text-lg tablet:text-xl desk:text-2xl font-bold text-[#042A44]">
            Actualización de datos
          </h1>
          <p className="text-sm desk:text-base text-[#5A5A5A] mt-0.5 leading-relaxed">
            Para disfrutar de una mejor experiencia, se recomienda mantener la información actualizada.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#EBEBEB] p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <InputField
              as="select"
              label="*Tipo de documento"
              value={personalForm.docType}
              onChange={(e) => setPersonalForm({ ...personalForm, docType: e.target.value as DocType })}
            >
              <option value="C.C">Cédula de ciudadanía</option>
              <option value="C.E">Cédula de extranjería</option>
              <option value="PASAPORTE">Pasaporte</option>
            </InputField>

            <InputField
              label="*Número de documento"
              type="text"
              inputMode={personalForm.docType === 'PASAPORTE' ? 'text' : 'numeric'}
              required
              value={personalForm.docNumber}
              onChange={(e) => setPersonalForm({ ...personalForm, docNumber: e.target.value })}
              onBlur={() => markPersonalTouched('docNumber')}
              {...getFieldProps(
                personalSubmitted || Boolean(personalTouched.docNumber),
                personalErrors.docNumber
              )}
            />

            <InputField
              label="*Nombres"
              type="text"
              required
              value={personalForm.name}
              onChange={(e) => setPersonalForm({ ...personalForm, name: e.target.value })}
              onBlur={() => markPersonalTouched('name')}
              {...getFieldProps(
                personalSubmitted || Boolean(personalTouched.name),
                personalErrors.name
              )}
            />

            <InputField
              label="*Apellidos"
              type="text"
              required
              value={personalForm.lastName}
              onChange={(e) => setPersonalForm({ ...personalForm, lastName: e.target.value })}
              onBlur={() => markPersonalTouched('lastName')}
              {...getFieldProps(
                personalSubmitted || Boolean(personalTouched.lastName),
                personalErrors.lastName
              )}
            />

            <InputField
              label="*Fecha de nacimiento"
              type="date"
              required
              value={personalForm.birthDate}
              onChange={(e) => setPersonalForm({ ...personalForm, birthDate: e.target.value })}
              onBlur={() => markPersonalTouched('birthDate')}
              {...getFieldProps(
                personalSubmitted || Boolean(personalTouched.birthDate),
                personalErrors.birthDate
              )}
            />

            <InputField
              as="select"
              label="*Género"
              value={personalForm.gender}
              onChange={(e) => setPersonalForm({ ...personalForm, gender: e.target.value as Gender })}
            >
              <option value="Masculino">Masculino</option>
              <option value="Femenino">Femenino</option>
              <option value="Otro">Otro</option>
            </InputField>

            <InputField
              label="*Dirección"
              type="text"
              required
              value={personalForm.address}
              onChange={(e) => setPersonalForm({ ...personalForm, address: e.target.value })}
              onBlur={() => markPersonalTouched('address')}
              {...getFieldProps(
                personalSubmitted || Boolean(personalTouched.address),
                personalErrors.address
              )}
            />

            <InputField
              label="*País"
              type="text"
              required
              value={personalForm.country}
              onChange={(e) => setPersonalForm({ ...personalForm, country: e.target.value })}
              onBlur={() => markPersonalTouched('country')}
              {...getFieldProps(
                personalSubmitted || Boolean(personalTouched.country),
                personalErrors.country
              )}
            />

            <InputField
              label="*Ciudad/Departamento"
              type="text"
              required
              value={personalForm.city}
              onChange={(e) => setPersonalForm({ ...personalForm, city: e.target.value })}
              onBlur={() => markPersonalTouched('city')}
              {...getFieldProps(
                personalSubmitted || Boolean(personalTouched.city),
                personalErrors.city
              )}
            />

            <InputField
              label="*Celular"
              type="tel"
              inputMode="tel"
              required
              value={personalForm.phone}
              onChange={(e) => setPersonalForm({ ...personalForm, phone: e.target.value })}
              onBlur={() => markPersonalTouched('phone')}
              {...getFieldProps(
                personalSubmitted || Boolean(personalTouched.phone),
                personalErrors.phone
              )}
            />

            <InputField
              label="*Correo electrónico"
              type="email"
              inputMode="email"
              required
              value={personalForm.email}
              onChange={(e) => setPersonalForm({ ...personalForm, email: e.target.value })}
              onBlur={() => markPersonalTouched('email')}
              {...getFieldProps(
                personalSubmitted || Boolean(personalTouched.email),
                personalErrors.email
              )}
            />
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-[#EBEBEB] p-5 tablet:p-6 space-y-4">
          <div className="flex items-center justify-between gap-4 min-h-[44px]">
            <div>
              <p className="text-sm font-bold text-[#042A44]">Seguridad y contraseña</p>
              <p className="text-xs text-[#64748B]">
                {changePassword === 'si'
                  ? 'Complete los campos para actualizar su clave de acceso.'
                  : 'Active esta opción solo si desea cambiar su contraseña actual.'}
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={changePassword === 'si'}
              aria-label="Cambiar contraseña"
              onClick={() => {
                if (changePassword === 'si') {
                  setChangePassword('no');
                  setPasswords({ current: '', next: '', confirm: '' });
                } else {
                  setChangePassword('si');
                }
              }}
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#005CB9] ${changePassword === 'si' ? 'bg-[#005CB9]' : 'bg-gray-300'
                }`}
            >
              <span
                className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${changePassword === 'si' ? 'translate-x-6' : 'translate-x-1'
                  }`}
              />
            </button>
          </div>

          {changePassword === 'si' && (
            <div className="space-y-4 pt-3 border-t border-gray-100 animate-fade-in">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <InputField
                  label="Contraseña anterior"
                  type="password"
                  value={passwords.current}
                  onChange={(e) => setPasswords({ ...passwords, current: e.target.value })}
                  onBlur={() => markPersonalTouched('currentPassword')}
                  {...getFieldProps(
                    personalSubmitted || Boolean(personalTouched.currentPassword),
                    personalErrors.currentPassword
                  )}
                />
                <InputField
                  label="Nueva contraseña"
                  type="password"
                  value={passwords.next}
                  onChange={(e) => setPasswords({ ...passwords, next: e.target.value })}
                  onBlur={() => markPersonalTouched('nextPassword')}
                  {...getFieldProps(
                    personalSubmitted || Boolean(personalTouched.nextPassword),
                    nextPasswordFeedback
                  )}
                />
                <InputField
                  label="Confirmar contraseña"
                  type="password"
                  value={passwords.confirm}
                  onChange={(e) => setPasswords({ ...passwords, confirm: e.target.value })}
                  onBlur={() => markPersonalTouched('confirmPassword')}
                  {...getFieldProps(
                    personalSubmitted ||
                    Boolean(personalTouched.confirmPassword) ||
                    passwords.confirm.length > 0,
                    personalErrors.confirmPassword
                  )}
                />
              </div>

              <PasswordStrength password={passwords.next} />
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-[#EBEBEB] p-5 tablet:p-6 space-y-3 text-sm text-[#042A44]">
          <p className="font-bold">Preferencias de comunicación</p>

          <div className="divide-y divide-gray-100">
            <div className="flex items-center justify-between gap-4 py-2.5 min-h-[44px]">
              <div>
                <p className="text-sm font-medium text-[#042A44]">Correo electrónico</p>
                <p className="text-xs text-[#64748B]">Recibir información y ofertas promocionales al correo.</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={personalForm.receiveEmailPromo}
                aria-label="Recibir información al correo electrónico"
                onClick={() =>
                  setPersonalForm({ ...personalForm, receiveEmailPromo: !personalForm.receiveEmailPromo })
                }
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#005CB9] ${personalForm.receiveEmailPromo ? 'bg-[#005CB9]' : 'bg-gray-300'
                  }`}
              >
                <span
                  className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${personalForm.receiveEmailPromo ? 'translate-x-6' : 'translate-x-1'
                    }`}
                />
              </button>
            </div>

            <div className="flex items-center justify-between gap-4 py-2.5 min-h-[44px]">
              <div>
                <p className="text-sm font-medium text-[#042A44]">Mensajes SMS</p>
                <p className="text-xs text-[#64748B]">Recibir alertas y promociones por mensaje de texto.</p>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={personalForm.receiveSmsPromo}
                aria-label="Recibir mensajes SMS"
                onClick={() =>
                  setPersonalForm({ ...personalForm, receiveSmsPromo: !personalForm.receiveSmsPromo })
                }
                className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full transition-colors duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#005CB9] ${personalForm.receiveSmsPromo ? 'bg-[#005CB9]' : 'bg-gray-300'
                  }`}
              >
                <span
                  className={`inline-block h-5 w-5 rounded-full bg-white shadow-sm transition-transform duration-200 ${personalForm.receiveSmsPromo ? 'translate-x-6' : 'translate-x-1'
                    }`}
                />
              </button>
            </div>
          </div>
        </div>

        <div className="flex flex-col tablet:flex-row tablet:items-center gap-3 pt-2">
          <Button type="button" variant="secondary" size="sm" onClick={handleBackFromPersonal} className="w-full tablet:w-auto">
            Cancelar
          </Button>
          <Button type="submit" variant="primary" size="sm" disabled={!hasPersonalChanges} className="w-full tablet:w-auto">
            Actualizar datos
          </Button>
        </div>

        <ConfirmModal
          isOpen={discardModalOpen}
          title="Cambios sin guardar"
          description="Tiene modificaciones pendientes en su perfil. ¿Desea salir sin guardar los cambios?"
          confirmLabel="Salir sin guardar"
          cancelLabel="Seguir editando"
          variant="warning"
          onConfirm={() => {
            setPersonalForm(initialPersonal);
            setPersonalTouched({});
            setPersonalSubmitted(false);
            setDiscardModalOpen(false);
            setSubView('overview');
          }}
          onCancel={() => setDiscardModalOpen(false)}
        />
      </form>
    );
  }

  if (subView === 'editBilling') {
    const isJuridica = billingForm.docType === 'NIT';

    return (
      <form noValidate onSubmit={handleSaveBilling} className="space-y-6 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => {
              setBillingTouched({});
              setBillingSubmitted(false);
              setSubView('overview');
            }}
            className="flex items-center gap-1 text-xs font-semibold text-[#005CB9] hover:underline cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Volver</span>
          </button>
          <span className="text-xs text-[#5A5A5A]">
            Mi perfil / <strong className="font-semibold text-[#042A44]">Datos de facturación</strong>
          </span>
        </div>

        <div>
          <h1 className="text-lg tablet:text-xl desk:text-2xl font-bold text-[#042A44]">
            {billingInfo ? 'Actualizar datos de facturador' : 'Agregar datos de facturador'}
          </h1>
          <p className="text-sm desk:text-base text-[#5A5A5A] mt-0.5 leading-relaxed">
            Para disfrutar de una mejor experiencia, se recomienda agregar la información para futuras compras.
          </p>
        </div>

        <div className="bg-white rounded-2xl border border-[#EBEBEB] p-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <InputField
              as="select"
              label="*Tipo de documento"
              value={billingForm.docType}
              onChange={(e) => setBillingForm({ ...billingForm, docType: e.target.value as DocType })}
            >
              <option value="C.C">Cédula de ciudadanía (Natural)</option>
              <option value="NIT">NIT (Persona Jurídica)</option>
              <option value="C.E">Cédula de extranjería</option>
            </InputField>

            <InputField
              label={isJuridica ? '*NIT (sin dígito de verificación)' : '*Número de documento'}
              type="text"
              inputMode="numeric"
              required
              value={billingForm.docNumber}
              onChange={(e) => setBillingForm({ ...billingForm, docNumber: e.target.value })}
              onBlur={() => markBillingTouched('docNumber')}
              placeholder={isJuridica ? '860000018' : '1034777658'}
              {...getFieldProps(
                billingSubmitted || Boolean(billingTouched.docNumber),
                billingErrors.docNumber
              )}
            />

            {isJuridica ? (
              <InputField
                label="*Razón social"
                type="text"
                required
                value={billingForm.businessName || ''}
                onChange={(e) => setBillingForm({ ...billingForm, businessName: e.target.value })}
                onBlur={() => markBillingTouched('businessName')}
                placeholder="Agencia de Viajes S.A.S"
                {...getFieldProps(
                  billingSubmitted || Boolean(billingTouched.businessName),
                  billingErrors.businessName
                )}
              />
            ) : (
              <>
                <InputField
                  label="*Nombres"
                  type="text"
                  required
                  value={billingForm.firstName}
                  onChange={(e) => setBillingForm({ ...billingForm, firstName: e.target.value })}
                  onBlur={() => markBillingTouched('firstName')}
                  placeholder="Ej. Daniel"
                  {...getFieldProps(
                    billingSubmitted || Boolean(billingTouched.firstName),
                    billingErrors.firstName
                  )}
                />

                <InputField
                  label="*Apellidos"
                  type="text"
                  required
                  value={billingForm.lastName}
                  onChange={(e) => setBillingForm({ ...billingForm, lastName: e.target.value })}
                  onBlur={() => markBillingTouched('lastName')}
                  placeholder="Ej. Galvis"
                  {...getFieldProps(
                    billingSubmitted || Boolean(billingTouched.lastName),
                    billingErrors.lastName
                  )}
                />
              </>
            )}

            <InputField
              label="*Correo electrónico"
              type="email"
              inputMode="email"
              required
              value={billingForm.email}
              onChange={(e) => setBillingForm({ ...billingForm, email: e.target.value })}
              onBlur={() => markBillingTouched('email')}
              placeholder="correo@ejemplo.com"
              {...getFieldProps(
                billingSubmitted || Boolean(billingTouched.email),
                billingErrors.email
              )}
            />

            <InputField
              label="*Dirección"
              type="text"
              required
              value={billingForm.address}
              onChange={(e) => setBillingForm({ ...billingForm, address: e.target.value })}
              onBlur={() => markBillingTouched('address')}
              placeholder="Calle 20 #4-55"
              {...getFieldProps(
                billingSubmitted || Boolean(billingTouched.address),
                billingErrors.address
              )}
            />

            <InputField
              label="*País"
              type="text"
              required
              value={billingForm.country}
              onChange={(e) => setBillingForm({ ...billingForm, country: e.target.value })}
              onBlur={() => markBillingTouched('country')}
              {...getFieldProps(
                billingSubmitted || Boolean(billingTouched.country),
                billingErrors.country
              )}
            />

            <InputField
              label="*Ciudad"
              type="text"
              required
              value={billingForm.city}
              onChange={(e) => setBillingForm({ ...billingForm, city: e.target.value })}
              onBlur={() => markBillingTouched('city')}
              {...getFieldProps(
                billingSubmitted || Boolean(billingTouched.city),
                billingErrors.city
              )}
            />

            <InputField
              label="*Celular"
              type="tel"
              inputMode="tel"
              required
              value={billingForm.phone}
              onChange={(e) => setBillingForm({ ...billingForm, phone: e.target.value })}
              onBlur={() => markBillingTouched('phone')}
              placeholder="3227603695"
              {...getFieldProps(
                billingSubmitted || Boolean(billingTouched.phone),
                billingErrors.phone
              )}
            />
          </div>
        </div>

        <div className="flex flex-col tablet:flex-row tablet:items-center gap-3 pt-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => {
              setBillingTouched({});
              setBillingSubmitted(false);
              setSubView('overview');
            }}
            className="w-full tablet:w-auto"
          >
            Cancelar
          </Button>
          <Button type="submit" variant="primary" size="sm" className="w-full tablet:w-auto">
            {billingInfo ? 'Guardar datos' : 'Agregar datos'}
          </Button>
        </div>
      </form>
    );
  }

  const firstCard = cards.find((c) => c.isDefault) || cards[0];
  const firstPassenger = passengers.find((p) => p.isOwner) || passengers[0];
  const upcomingTrips = reservations.filter((r) => r.isUpcoming && r.status !== 'Cancelada');
  const safeTripIndex = upcomingTrips.length > 0 ? Math.min(activeTripIndex, upcomingTrips.length - 1) : 0;
  const nextUpcomingTrip = upcomingTrips[safeTripIndex];
  const isProfileComplete = Boolean(billingInfo);
  const hasExpiringPassport = passengers.some((p) => isPassportExpiringSoon(p.passportExpiry));

  const tripMeta = nextUpcomingTrip ? getReservationCategoryMeta(nextUpcomingTrip.category) : null;
  const tripCardData = nextUpcomingTrip ? getUpcomingTripCardData(nextUpcomingTrip) : null;

  const handleCopyTripRef = (refCode: string) => {
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(refCode).catch(() => { });
    }
    setCopiedTripRef(true);
    showToast('Referencia copiada', `Código ${refCode} copiado al portapapeles.`, 'info');
    setTimeout(() => setCopiedTripRef(false), 1800);
  };

  const handleOpenNextTrip = () => {
    if (!nextUpcomingTrip) return;
    setSelectedReservation(nextUpcomingTrip);
    navigateTo('dashboard/mis-reservas');
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-lg tablet:text-xl desk:text-2xl font-bold text-[#042A44]">
          Mi perfil
        </h1>
        <p className="text-sm desk:text-base text-[#5A5A5A] mt-1">
          Gestione su información personal, próximo viaje y preferencias de compra.
        </p>
      </div>

      {/* 1. Unified Profile & Personal Info Card */}
      <div className="bg-white rounded-xl border border-[#EBEBEB] p-5 tablet:p-6 space-y-5">
        <div className="flex flex-col tablet:flex-row tablet:items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-12 h-12 rounded-full bg-[#042A44] text-white flex items-center justify-center font-bold text-base shrink-0 shadow-xs">
              {initials}
            </div>
            <div className="min-w-0 space-y-1">
              <h2 className="text-base tablet:text-lg font-bold text-[#042A44] truncate">
                {user.name} {user.lastName}
              </h2>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#5A5A5A]">
                <span className="truncate">{user.email}</span>
                <span className="text-gray-300" aria-hidden="true">|</span>
                <span className="tabular-nums font-medium text-[#042A44]">
                  {reservations.length} {reservations.length === 1 ? 'compra' : 'compras'}
                </span>
                {isProfileComplete && (
                  <>
                    <span className="text-gray-300" aria-hidden="true">|</span>
                    <span className="inline-flex items-center gap-1 text-[#008767] font-medium">
                      <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
                      Perfil completo
                    </span>
                  </>
                )}
              </div>

              {(!isProfileComplete || hasExpiringPassport) && (
                <div className="flex flex-wrap items-center gap-2 pt-1">
                  {!isProfileComplete && (
                    <button
                      type="button"
                      onClick={() => navigateTo('dashboard/facturacion')}
                      className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-amber-50 text-amber-800 text-xs font-medium hover:bg-amber-100 transition-colors cursor-pointer"
                    >
                      <AlertCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      Falta facturación
                    </button>
                  )}
                  {hasExpiringPassport && (
                    <button
                      type="button"
                      onClick={() => navigateTo('dashboard/mis-pasajeros')}
                      className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-amber-50 text-amber-800 text-xs font-medium hover:bg-amber-100 transition-colors cursor-pointer"
                    >
                      <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                      Pasaporte por vencer
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>

          <Button
            variant="secondary"
            size="sm"
            onClick={() => setSubView('editPersonal')}
            className="shrink-0 self-start tablet:self-center whitespace-nowrap"
          >
            Actualizar datos
          </Button>
        </div>

        <dl className="pt-4 border-t border-gray-200/80 grid grid-cols-1 tablet:grid-cols-2 desk:grid-cols-4 gap-4 text-sm desk:text-base">
          <div>
            <dt className="text-xs desk:text-sm font-medium text-[#5A5A5A] mb-0.5">Documento</dt>
            <dd className="font-semibold text-[#042A44] tabular-nums">{user.docType} {user.docNumber}</dd>
          </div>
          <div>
            <dt className="text-xs desk:text-sm font-medium text-[#5A5A5A] mb-0.5">Teléfono</dt>
            <dd className="font-semibold text-[#042A44] tabular-nums">{user.phone}</dd>
          </div>
          <div>
            <dt className="text-xs desk:text-sm font-medium text-[#5A5A5A] mb-0.5">Ubicación</dt>
            <dd className="font-semibold text-[#042A44]">{user.city}, {user.country}</dd>
          </div>
          <div>
            <dt className="text-xs desk:text-sm font-medium text-[#5A5A5A] mb-0.5">Dirección</dt>
            <dd className="font-semibold text-[#042A44] truncate">{user.address || 'Sin registrar'}</dd>
          </div>
        </dl>
      </div>

      {/* 2. Next Upcoming Trip Section */}
      <section aria-label="Próximos viajes" className="space-y-3">
        <div className="flex items-center justify-between gap-3">
          <h2 className="text-base desk:text-lg font-bold text-[#042A44]">
            {upcomingTrips.length > 1 ? 'Próximos viajes' : 'Próximo viaje'}
          </h2>

          {upcomingTrips.length > 1 && (
            <div
              role="group"
              aria-label="Cambiar próximo viaje"
              className="flex items-center gap-1.5"
            >
              <button
                type="button"
                onClick={() =>
                  setActiveTripIndex(
                    (safeTripIndex - 1 + upcomingTrips.length) % upcomingTrips.length
                  )
                }
                className="min-w-[2.75rem] min-h-[2.75rem] flex items-center justify-center rounded-lg bg-white border border-gray-200 hover:bg-gray-50 text-[#042A44] transition-colors cursor-pointer"
                aria-label="Viaje próximo anterior"
              >
                <ChevronLeft className="w-4 h-4" aria-hidden="true" />
              </button>
              <span className="px-1.5 text-xs font-medium text-[#5A5A5A] tabular-nums">
                {safeTripIndex + 1} / {upcomingTrips.length}
              </span>
              <button
                type="button"
                onClick={() =>
                  setActiveTripIndex((safeTripIndex + 1) % upcomingTrips.length)
                }
                className="min-w-[2.75rem] min-h-[2.75rem] flex items-center justify-center rounded-lg bg-white border border-gray-200 hover:bg-gray-50 text-[#042A44] transition-colors cursor-pointer"
                aria-label="Siguiente viaje próximo"
              >
                <ChevronRight className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>

        <div className="bg-gradient-to-r from-[#EBF4FD]/55 via-white to-white rounded-xl border border-[#005CB9]/20 border-l-4 border-l-[#005CB9] p-5 tablet:p-6">
          {nextUpcomingTrip && tripMeta && tripCardData ? (
            <div className="grid grid-cols-1 tablet:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)_auto] tablet:items-center justify-between gap-4 tablet:gap-6">
              {/* Column 1: Product Icon + Category/Status + Headline */}
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-11 h-11 rounded-full bg-[#EBF4FD] text-[#005CB9] flex items-center justify-center shrink-0">
                  <tripMeta.Icon className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-semibold text-[#005CB9]">
                      {tripCardData.categoryLabel}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-md text-xs font-semibold shrink-0 ${nextUpcomingTrip.status === 'Aprobada'
                        ? 'bg-emerald-50 text-[#006B52]'
                        : nextUpcomingTrip.status === 'Pendiente'
                          ? 'bg-amber-50 text-amber-900'
                          : 'bg-rose-50 text-[#AC1D1D]'
                        }`}
                    >
                      {nextUpcomingTrip.status}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-[#042A44] leading-snug truncate">
                    {tripCardData.headline}
                  </h3>
                </div>
              </div>

              {/* Column 2: Validity / Dates & Universal Operational Scope */}
              <div className="min-w-0 space-y-1">
                <p className="inline-flex items-center gap-1.5 text-sm desk:text-base font-semibold text-[#042A44] tabular-nums">
                  <Calendar className="w-4 h-4 text-[#005CB9] shrink-0" aria-hidden="true" />
                  <span>{tripCardData.dateRange}</span>
                </p>
                <p className="text-sm text-[#475569] truncate">
                  {tripCardData.scopeSummary}
                </p>
              </div>

              {/* Column 3: Reference + Primary CTA */}
              <div className="flex flex-col tablet:items-end gap-2.5 shrink-0 pt-3 tablet:pt-0 border-t tablet:border-t-0 border-gray-200/80">
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#475569] tabular-nums">
                  <span>Ref. {nextUpcomingTrip.reference}</span>
                  <Tooltip label={copiedTripRef ? '¡Copiado!' : 'Copiar referencia'} align="end">
                    <button
                      type="button"
                      onClick={() => handleCopyTripRef(nextUpcomingTrip.reference)}
                      className="inline-flex items-center justify-center w-7 h-7 rounded-md text-[#005CB9] hover:bg-[#EBF4FD] transition-colors cursor-pointer"
                      aria-label={`Copiar referencia ${nextUpcomingTrip.reference}`}
                    >
                      {copiedTripRef ? (
                        <Check className="w-3.5 h-3.5 text-[#006B52]" aria-hidden="true" />
                      ) : (
                        <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                      )}
                    </button>
                  </Tooltip>
                </div>
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleOpenNextTrip}
                  className="w-full tablet:w-auto whitespace-nowrap"
                >
                  Ver detalles
                </Button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col tablet:flex-row tablet:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5">
                <div className="w-11 h-11 rounded-full bg-[#EBF4FD] text-[#005CB9] flex items-center justify-center shrink-0">
                  <Compass className="w-5 h-5" aria-hidden="true" />
                </div>
                <div className="space-y-0.5">
                  <h3 className="text-base font-bold text-[#042A44]">
                    Aún no tiene viajes próximos
                  </h3>
                  <p className="text-sm text-[#475569]">
                    Explore vuelos, hoteles, paquetes, cruceros, parques o autos para su próxima escapada.
                  </p>
                </div>
              </div>
              <Button
                variant="primary"
                size="sm"
                onClick={() => navigateTo('home')}
                className="shrink-0 w-full tablet:w-auto whitespace-nowrap"
              >
                Explorar viajes
              </Button>
            </div>
          )}
        </div>
      </section>

      {/* 3. Purchase Preferences Section */}
      <section aria-label="Preferencias de compra" className="space-y-3">
        <h2 className="text-base desk:text-lg font-bold text-[#042A44]">
          Preferencias de compra
        </h2>

        <div className="grid grid-cols-1 tablet:grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-5">
          {/* Card 1: Tarjetas de crédito */}
          <div className="bg-white rounded-xl border border-[#EBEBEB] p-5 flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-lg bg-[#EBF4FD] text-[#005CB9] flex items-center justify-center shrink-0">
                  <CreditCard className="w-4 h-4" aria-hidden="true" />
                </span>
                <h3 className="text-sm desk:text-base font-bold text-[#042A44] truncate">Tarjetas de crédito</h3>
              </div>
              {cards.length > 0 && (
                <button
                  type="button"
                  onClick={() => navigateTo('dashboard/mis-tarjetas')}
                  className="text-xs font-bold text-[#005CB9] hover:underline cursor-pointer shrink-0"
                >
                  Ver todas ({cards.length})
                </button>
              )}
            </div>

            {firstCard ? (
              <div className="bg-[#F4F6F8] rounded-xl px-4 py-3.5 flex flex-col justify-between gap-3 min-h-[86px]">
                <div className="min-w-0">
                  <CardBrandBadge brand={firstCard.brand} />
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <div className="text-sm desk:text-base font-mono tracking-widest tabular-nums text-[#042A44]">
                    <span className="text-[#94A3B8]">••••</span>{' '}
                    <strong className="font-bold">{firstCard.last4}</strong>
                  </div>
                  <span className="text-xs desk:text-sm text-[#5A5A5A] tabular-nums shrink-0">
                    Vence {firstCard.expiry}
                  </span>
                </div>
              </div>
            ) : (
              <div className="bg-[#F4F6F8] rounded-xl p-5 flex items-center justify-center text-center min-h-[86px]">
                <p className="text-sm desk:text-base text-[#5A5A5A]">Ahorre tiempo en el proceso de pago</p>
              </div>
            )}

            <div>
              <Button
                variant="secondary"
                size="sm"
                className="whitespace-nowrap"
                onClick={() => navigateTo('dashboard/mis-tarjetas', { openAdd: true })}
              >
                Agregar tarjeta
              </Button>
            </div>
          </div>

          {/* Card 2: Datos de facturación */}
          <div className="bg-white rounded-xl border border-[#EBEBEB] p-5 flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-lg bg-[#EBF4FD] text-[#005CB9] flex items-center justify-center shrink-0">
                  <FileText className="w-4 h-4" aria-hidden="true" />
                </span>
                <h3 className="text-sm desk:text-base font-bold text-[#042A44] truncate">Datos de facturación</h3>
              </div>
              {billingProfiles.length > 0 && (
                <button
                  type="button"
                  onClick={() => navigateTo('dashboard/facturacion')}
                  className="text-xs font-bold text-[#005CB9] hover:underline cursor-pointer shrink-0"
                >
                  Ver todos ({billingProfiles.length})
                </button>
              )}
            </div>

            {billingInfo ? (
              <div className="bg-[#F4F6F8] rounded-xl px-4 py-3.5 flex flex-col justify-between gap-2 min-h-[86px]">
                <p className="text-sm desk:text-base font-bold text-[#042A44] truncate">
                  {billingInfo.docType === 'NIT'
                    ? billingInfo.businessName
                    : `${billingInfo.firstName} ${billingInfo.lastName}`}
                </p>
                <p className="text-sm desk:text-base text-[#5A5A5A] tabular-nums truncate">
                  {billingInfo.docType}: {billingInfo.docNumber}
                </p>
              </div>
            ) : (
              <div className="bg-[#F4F6F8] rounded-xl p-5 flex items-center justify-center text-center min-h-[86px]">
                <p className="text-sm desk:text-base text-[#5A5A5A]">Agregue sus datos de facturación</p>
              </div>
            )}

            <div>
              <Button
                variant="secondary"
                size="sm"
                className="whitespace-nowrap"
                onClick={() => navigateTo('dashboard/facturacion', { openAdd: true })}
              >
                Agregar datos
              </Button>
            </div>
          </div>

          {/* Card 3: Mis pasajeros */}
          <div className="bg-white rounded-xl border border-[#EBEBEB] p-5 flex flex-col justify-between space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-lg bg-[#EBF4FD] text-[#005CB9] flex items-center justify-center shrink-0">
                  <User className="w-4 h-4" aria-hidden="true" />
                </span>
                <h3 className="text-sm desk:text-base font-bold text-[#042A44] truncate">Mis pasajeros</h3>
              </div>
              {passengers.length > 0 && (
                <button
                  type="button"
                  onClick={() => navigateTo('dashboard/mis-pasajeros')}
                  className="text-xs font-bold text-[#005CB9] hover:underline cursor-pointer shrink-0"
                >
                  Ver todos ({passengers.length})
                </button>
              )}
            </div>

            {firstPassenger ? (
              <div className="bg-[#F4F6F8] rounded-xl px-4 py-3.5 space-y-1.5 min-h-[86px]">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-sm desk:text-base font-bold text-[#042A44] truncate min-w-0">
                    {firstPassenger.firstName} {firstPassenger.lastName}
                  </p>
                  {firstPassenger.isOwner && (
                    <span className="px-2 py-0.5 rounded-md bg-[#EBF4FD] text-[#005CB9] text-[11px] font-semibold shrink-0">
                      Titular
                    </span>
                  )}
                </div>
                <p className="text-sm desk:text-base text-[#5A5A5A] tabular-nums truncate">
                  {firstPassenger.docType}: {firstPassenger.docNumber}
                </p>
              </div>
            ) : (
              <div className="bg-[#F4F6F8] rounded-xl p-5 flex items-center justify-center text-center min-h-[86px]">
                <p className="text-sm desk:text-base text-[#5A5A5A]">Agregue la información de sus pasajeros</p>
              </div>
            )}

            <div>
              <Button
                variant="secondary"
                size="sm"
                className="whitespace-nowrap"
                onClick={() => navigateTo('dashboard/mis-pasajeros', { openAdd: true })}
              >
                Agregar pasajero
              </Button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};
