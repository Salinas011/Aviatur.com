import React, { useCallback, useEffect, useState } from 'react';
import { useApp } from '@aviatur/context/AppContext';
import type { BillingInfo, DocType } from '@shared/types';
import {
  validateDocumentNumber,
  validateName,
  validateRequiredText,
  validateEmail,
  validatePhone,
  getFieldProps,
} from '@shared/utils/validators';
import { InputField } from '@shared/components/InputField';
import { Button } from '@shared/components/Button';
import { EmptyState } from '@shared/components/EmptyState';
import { ConfirmModal } from '@shared/components/ConfirmModal';
import { Tooltip } from '@shared/components/Tooltip';
import {
  Building2,
  User,
  Pencil,
  Trash2,
  ChevronLeft,
  Star,
  Mail,
  MapPin,
  Search,
} from 'lucide-react';

export const FacturacionView: React.FC = () => {
  const {
    billingProfiles,
    addBillingProfile,
    updateBillingProfile,
    deleteBillingProfile,
    setDefaultBillingProfile,
    showToast,
    setDashboardFormOpen,
    pendingAddRoute,
    clearPendingAddRoute,
    navigateTo,
  } = useApp();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [openedFromProfile, setOpenedFromProfile] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [profileToDelete, setProfileToDelete] = useState<{ id: string; label: string } | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const [form, setForm] = useState({
    docType: 'C.C' as DocType,
    docNumber: '',
    firstName: '',
    lastName: '',
    businessName: '',
    email: '',
    address: '',
    country: 'Colombia',
    city: 'Bogotá',
    phone: '',
    isDefault: false,
  });

  const markTouched = (field: string) =>
    setTouched((prev) => ({ ...prev, [field]: true }));

  const handleOpenAdd = useCallback(() => {
    setEditingId(null);
    setForm({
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
      isDefault: billingProfiles.length === 0,
    });
    setSubmitted(false);
    setTouched({});
    setIsFormOpen(true);
  }, [billingProfiles.length]);

  useEffect(() => {
    setDashboardFormOpen(isFormOpen);
    return () => setDashboardFormOpen(false);
  }, [isFormOpen, setDashboardFormOpen]);

  useEffect(() => {
    if (pendingAddRoute === 'dashboard/facturacion') {
      setOpenedFromProfile(true);
      handleOpenAdd();
      clearPendingAddRoute();
    }
  }, [pendingAddRoute, clearPendingAddRoute, handleOpenAdd]);

  const handleOpenEdit = (profile: BillingInfo) => {
    setEditingId(profile.id);
    setForm({
      docType: profile.docType,
      docNumber: profile.docNumber,
      firstName: profile.firstName,
      lastName: profile.lastName,
      businessName: profile.businessName || '',
      email: profile.email,
      address: profile.address,
      country: profile.country,
      city: profile.city,
      phone: profile.phone,
      isDefault: Boolean(profile.isDefault),
    });
    setSubmitted(false);
    setTouched({});
    setIsFormOpen(true);
  };

  const isJuridica = form.docType === 'NIT';
  const formErrors = {
    docNumber: validateDocumentNumber(form.docNumber, form.docType),
    businessName: isJuridica
      ? validateRequiredText(form.businessName, 'la razón social', 3)
      : undefined,
    firstName: !isJuridica ? validateName(form.firstName, 'los nombres') : undefined,
    lastName: !isJuridica ? validateName(form.lastName, 'los apellidos') : undefined,
    email: validateEmail(form.email),
    address: validateRequiredText(form.address, 'la dirección', 5),
    country: validateName(form.country, 'el país'),
    city: validateRequiredText(form.city, 'la ciudad', 2),
    phone: validatePhone(form.phone),
  };

  const hasFormErrors = Object.values(formErrors).some(Boolean);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (hasFormErrors) {
      showToast(
        'Revise los datos de facturación',
        'Corrija los campos señalados en rojo antes de guardar.',
        'error'
      );
      return;
    }

    if (editingId) {
      updateBillingProfile(editingId, form);
    } else {
      addBillingProfile(form);
    }

    setSubmitted(false);
    setTouched({});
    setOpenedFromProfile(false);
    setIsFormOpen(false);
  };

  const handleCancelForm = () => {
    setSubmitted(false);
    setTouched({});
    setIsFormOpen(false);
    if (openedFromProfile) {
      setOpenedFromProfile(false);
      navigateTo('dashboard/mi-cuenta');
    }
  };

  const filteredProfiles = billingProfiles
    .filter((b) => {
      if (!searchTerm.trim()) return true;
      const q = searchTerm.toLowerCase();
      const displayName =
        b.docType === 'NIT' ? b.businessName || '' : `${b.firstName} ${b.lastName}`;
      return (
        displayName.toLowerCase().includes(q) ||
        b.docNumber.toLowerCase().includes(q) ||
        b.email.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => Number(Boolean(b.isDefault)) - Number(Boolean(a.isDefault)));

  if (isFormOpen) {
    return (
      <form noValidate onSubmit={handleSubmit} className="space-y-6 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleCancelForm}
            className="flex items-center gap-1 text-xs font-semibold text-[#005CB9] hover:underline cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Volver</span>
          </button>
          <span className="text-xs text-[#5A5A5A]">
            Facturación /{' '}
            <strong className="font-semibold text-[#042A44]">
              {editingId ? 'Actualizar facturador' : 'Agregar facturador'}
            </strong>
          </span>
        </div>

        <div>
          <h1 className="text-lg tablet:text-xl desk:text-2xl font-bold text-[#042A44]">
            {editingId ? 'Actualizar datos de facturador' : 'Agregar datos de facturador'}
          </h1>
          <p className="text-sm desk:text-base text-[#5A5A5A] mt-0.5 leading-relaxed">
            Guarde sus perfiles fiscales personales o empresariales para agilizar sus compras.
          </p>
        </div>

        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-5">
          <div className="grid grid-cols-1 tablet:grid-cols-2 desk:grid-cols-3 gap-4">
            <InputField
              as="select"
              label="*Tipo de documento"
              value={form.docType}
              onChange={(e) => setForm({ ...form, docType: e.target.value as DocType })}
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
              value={form.docNumber}
              onChange={(e) => setForm({ ...form, docNumber: e.target.value })}
              onBlur={() => markTouched('docNumber')}
              placeholder={isJuridica ? '900456123' : '1034777658'}
              {...getFieldProps(
                submitted || Boolean(touched.docNumber),
                formErrors.docNumber
              )}
            />

            {isJuridica ? (
              <InputField
                label="*Razón social"
                type="text"
                required
                value={form.businessName}
                onChange={(e) => setForm({ ...form, businessName: e.target.value })}
                onBlur={() => markTouched('businessName')}
                placeholder="Viajes Corporativos S.A.S."
                {...getFieldProps(
                  submitted || Boolean(touched.businessName),
                  formErrors.businessName
                )}
              />
            ) : (
              <>
                <InputField
                  label="*Nombres"
                  type="text"
                  required
                  value={form.firstName}
                  onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                  onBlur={() => markTouched('firstName')}
                  placeholder="Ej. Daniel"
                  {...getFieldProps(
                    submitted || Boolean(touched.firstName),
                    formErrors.firstName
                  )}
                />

                <InputField
                  label="*Apellidos"
                  type="text"
                  required
                  value={form.lastName}
                  onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                  onBlur={() => markTouched('lastName')}
                  placeholder="Ej. Galvis"
                  {...getFieldProps(
                    submitted || Boolean(touched.lastName),
                    formErrors.lastName
                  )}
                />
              </>
            )}

            <InputField
              label="*Correo electrónico"
              type="email"
              inputMode="email"
              required
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              onBlur={() => markTouched('email')}
              placeholder="facturacion@ejemplo.com"
              {...getFieldProps(submitted || Boolean(touched.email), formErrors.email)}
            />

            <InputField
              label="*Dirección"
              type="text"
              required
              value={form.address}
              onChange={(e) => setForm({ ...form, address: e.target.value })}
              onBlur={() => markTouched('address')}
              placeholder="Calle 20 #4-55"
              {...getFieldProps(submitted || Boolean(touched.address), formErrors.address)}
            />

            <InputField
              label="*País"
              type="text"
              required
              value={form.country}
              onChange={(e) => setForm({ ...form, country: e.target.value })}
              onBlur={() => markTouched('country')}
              {...getFieldProps(submitted || Boolean(touched.country), formErrors.country)}
            />

            <InputField
              label="*Ciudad"
              type="text"
              required
              value={form.city}
              onChange={(e) => setForm({ ...form, city: e.target.value })}
              onBlur={() => markTouched('city')}
              {...getFieldProps(submitted || Boolean(touched.city), formErrors.city)}
            />

            <InputField
              label="*Celular o teléfono"
              type="tel"
              inputMode="tel"
              required
              value={form.phone}
              onChange={(e) => setForm({ ...form, phone: e.target.value })}
              onBlur={() => markTouched('phone')}
              placeholder="3227603695"
              {...getFieldProps(submitted || Boolean(touched.phone), formErrors.phone)}
            />
          </div>

          <label className="flex items-center gap-2.5 cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={form.isDefault}
              onChange={(e) => setForm({ ...form, isDefault: e.target.checked })}
              className="w-4 h-4 rounded border-gray-300 accent-[#008767]"
            />
            <span className="text-sm text-[#042A44]">
              Establecer como facturador principal para futuras compras
            </span>
          </label>
        </div>

        <div className="flex flex-col tablet:flex-row tablet:items-center gap-3 pt-2">
          <Button
            type="button"
            variant="secondary"
            size="sm"
            onClick={handleCancelForm}
            className="w-full tablet:w-auto"
          >
            Cancelar
          </Button>
          <Button type="submit" variant="primary" size="sm" className="w-full tablet:w-auto">
            {editingId ? 'Guardar cambios' : 'Agregar facturador'}
          </Button>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-6">
      <div className="space-y-4">
        <div className="flex flex-col tablet:flex-row tablet:items-center justify-between gap-4">
          <div>
            <h1 className="text-lg tablet:text-xl desk:text-2xl font-bold text-[#042A44]">
              Datos de facturación
            </h1>
            <p className="text-sm desk:text-base text-[#5A5A5A] mt-1">
              Administre sus perfiles fiscales personales o empresariales para recibir sus facturas.
            </p>
          </div>

          {billingProfiles.length > 0 && (
            <Button
              variant="primary"
              size="sm"
              onClick={handleOpenAdd}
              className="shrink-0 self-start tablet:self-auto"
            >
              Agregar facturador
            </Button>
          )}
        </div>

        {billingProfiles.length > 0 && (
          <div>
            <InputField
              label="Buscar facturador"
              type="text"
              inputMode="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Nombre, razón social o documento..."
              leftIcon={<Search className="w-3.5 h-3.5" />}
              containerClassName="w-full tablet:w-72"
            />
          </div>
        )}
      </div>

      {filteredProfiles.length === 0 ? (
        billingProfiles.length === 0 ? (
          <EmptyState
            variant="facturacion"
            title="Sin datos de facturación todavía"
            description="Agregue sus datos fiscales personales o de empresa para facturar más rápido en Aviatur.com."
            actionLabel="Agregar facturador"
            onAction={handleOpenAdd}
            actionVariant="primary"
          />
        ) : (
          <EmptyState
            variant="facturacion"
            title="No se encontraron facturadores"
            description="Intente con otro nombre, razón social o número de documento."
            actionLabel="Limpiar búsqueda"
            onAction={() => setSearchTerm('')}
            actionVariant="secondary"
          />
        )
      ) : (
        <div className="grid grid-cols-1 tablet:grid-cols-2 desk:grid-cols-3 wide:grid-cols-4 gap-4 desk:gap-5">
          {filteredProfiles.map((profile) => {
            const isNit = profile.docType === 'NIT';
            const displayName = isNit
              ? profile.businessName || 'Empresa'
              : `${profile.firstName} ${profile.lastName}`.trim();

            return (
              <div
                key={profile.id}
                className={`bg-white rounded-xl border p-4 tablet:p-5 flex flex-col justify-between gap-4 transition-all ${profile.isDefault
                  ? 'border-[#005CB9] ring-1 ring-[#005CB9]/15 shadow-[0_2px_10px_rgba(0,92,185,0.08)]'
                  : 'border-gray-200 hover:border-gray-300'
                  }`}
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2 min-h-[2.5rem]">
                    <span className="px-2.5 py-0.5 rounded-md bg-[#F4F6F8] text-[#475569] text-xs font-medium truncate">
                      {isNit ? 'Persona jurídica' : 'Persona natural'}
                    </span>

                    <div className="flex items-center gap-0.5 shrink-0">
                      {profile.isDefault ? (
                        <Tooltip label="Facturador principal">
                          <span
                            aria-label={`Facturador principal ${displayName}`}
                            tabIndex={0}
                            className="min-w-[2.5rem] min-h-[2.5rem] flex items-center justify-center text-[#005CB9] rounded-lg"
                          >
                            <Star className="w-4 h-4 fill-current" aria-hidden="true" />
                          </span>
                        </Tooltip>
                      ) : (
                        <Tooltip label="Establecer como principal">
                          <button
                            type="button"
                            onClick={() => setDefaultBillingProfile(profile.id)}
                            aria-label={`Establecer a ${displayName} como facturador principal`}
                            className="min-w-[2.5rem] min-h-[2.5rem] flex items-center justify-center text-[#64748B] hover:text-[#005CB9] hover:bg-[#EBF4FD] rounded-lg transition-colors cursor-pointer"
                          >
                            <Star className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </Tooltip>
                      )}
                      <Tooltip label="Editar facturador">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(profile)}
                          className="min-w-[2.5rem] min-h-[2.5rem] flex items-center justify-center text-[#042A44] hover:text-[#005CB9] hover:bg-[#EBF4FD] rounded-lg transition-colors cursor-pointer"
                          aria-label={`Editar facturador ${displayName}`}
                        >
                          <Pencil className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </Tooltip>
                      <Tooltip label="Eliminar facturador" align="end">
                        <button
                          type="button"
                          onClick={() =>
                            setProfileToDelete({
                              id: profile.id,
                              label: displayName,
                            })
                          }
                          className="min-w-[2.5rem] min-h-[2.5rem] flex items-center justify-center text-[#042A44] hover:text-[#AC1D1D] hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                          aria-label={`Eliminar facturador ${displayName}`}
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </Tooltip>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-full bg-[#EFF3F6] text-[#042A44] flex items-center justify-center shrink-0">
                      {isNit ? (
                        <Building2 className="w-4 h-4" aria-hidden="true" />
                      ) : (
                        <User className="w-4 h-4" aria-hidden="true" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm desk:text-base font-bold text-[#042A44] truncate">{displayName}</p>
                      <p className="text-sm text-[#475569] tabular-nums">
                        {profile.docType}: <span className="font-medium text-[#042A44]">{profile.docNumber}</span>
                      </p>
                    </div>
                  </div>

                  <div className="space-y-1 text-sm desk:text-base text-[#5A5A5A]">
                    <p className="flex items-center gap-1.5 truncate">
                      <Mail className="w-3.5 h-3.5 text-[#005CB9] shrink-0" aria-hidden="true" />
                      <span className="truncate">{profile.email}</span>
                    </p>
                    <p className="flex items-center gap-1.5 truncate">
                      <MapPin className="w-3.5 h-3.5 text-[#005CB9] shrink-0" aria-hidden="true" />
                      <span className="truncate">
                        {profile.address}, {profile.city}
                      </span>
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(profileToDelete)}
        title="Eliminar facturador"
        description={
          <>
            ¿Está seguro de que desea eliminar los datos de facturación de{' '}
            <strong className="text-[#042A44]">{profileToDelete?.label}</strong>?
          </>
        }
        confirmLabel="Eliminar de todas formas"
        cancelLabel="Cancelar"
        onConfirm={() => {
          if (profileToDelete) {
            deleteBillingProfile(profileToDelete.id);
            setProfileToDelete(null);
          }
        }}
        onCancel={() => setProfileToDelete(null)}
      />
    </div>
  );
};
