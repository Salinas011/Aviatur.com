import React, { useCallback, useEffect, useState } from 'react';
import { useApp } from '@aviatur/context/AppContext';
import type { Passenger, DocType, Gender } from '@shared/types';
import {
  validateDocumentNumber,
  validateName,
  validateBirthDate,
  validateRequiredText,
  validatePassportExpiry,
  getFieldProps,
} from '@shared/utils/validators';
import { InputField } from '@shared/components/InputField';
import { Button } from '@shared/components/Button';
import { EmptyState } from '@shared/components/EmptyState';
import { ConfirmModal } from '@shared/components/ConfirmModal';
import { Tooltip } from '@shared/components/Tooltip';
import { Pencil, Trash2, ChevronLeft, Search, AlertTriangle, Award, Globe } from 'lucide-react';

const isPassportExpiringSoon = (expiryDate: string): boolean => {
  if (!expiryDate) return false;
  const expiry = new Date(expiryDate);
  const sixMonthsAhead = new Date();
  sixMonthsAhead.setMonth(sixMonthsAhead.getMonth() + 6);
  return expiry <= sixMonthsAhead;
};

export const MisPasajerosView: React.FC = () => {
  const {
    passengers,
    addPassenger,
    updatePassenger,
    deletePassenger,
    setOwnerPassenger,
    showToast,
    setDashboardFormOpen,
    pendingAddRoute,
    clearPendingAddRoute,
    navigateTo,
  } = useApp();

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [openedFromProfile, setOpenedFromProfile] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [passengerToDelete, setPassengerToDelete] = useState<{ id: string; fullName: string } | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const markTouched = (field: string) =>
    setTouched((prev) => ({ ...prev, [field]: true }));

  const [form, setForm] = useState({
    docType: 'C.C' as DocType,
    docNumber: '',
    firstName: '',
    lastName: '',
    birthDate: '',
    gender: '' as Gender | '',
    nationality: 'Colombia (CO)',
    passportExpiry: '',
    frequentFlyerProgram: '',
    frequentFlyerNumber: '',
  });

  const handleOpenAdd = useCallback(() => {
    setEditingId(null);
    setForm({
      docType: 'C.C',
      docNumber: '',
      firstName: '',
      lastName: '',
      birthDate: '',
      gender: '',
      nationality: 'Colombia (CO)',
      passportExpiry: '',
      frequentFlyerProgram: '',
      frequentFlyerNumber: '',
    });
    setSubmitted(false);
    setTouched({});
    setIsFormOpen(true);
  }, []);

  useEffect(() => {
    setDashboardFormOpen(isFormOpen);
    return () => setDashboardFormOpen(false);
  }, [isFormOpen, setDashboardFormOpen]);

  useEffect(() => {
    if (pendingAddRoute === 'dashboard/mis-pasajeros') {
      setOpenedFromProfile(true);
      handleOpenAdd();
      clearPendingAddRoute();
    }
  }, [pendingAddRoute, clearPendingAddRoute, handleOpenAdd]);

  const handleOpenEdit = (p: Passenger) => {
    setEditingId(p.id);
    setForm({
      docType: p.docType,
      docNumber: p.docNumber,
      firstName: p.firstName,
      lastName: p.lastName,
      birthDate: p.birthDate,
      gender: p.gender,
      nationality: p.nationality,
      passportExpiry: p.passportExpiry,
      frequentFlyerProgram: p.frequentFlyerProgram || '',
      frequentFlyerNumber: p.frequentFlyerNumber || '',
    });
    setSubmitted(false);
    setTouched({});
    setIsFormOpen(true);
  };

  const passportFeedback = validatePassportExpiry(form.passportExpiry, form.docType);
  const passengerErrors = {
    docNumber: validateDocumentNumber(form.docNumber, form.docType),
    firstName: validateName(form.firstName, 'el nombre'),
    lastName: validateName(form.lastName, 'el apellido'),
    birthDate: validateBirthDate(form.birthDate, false),
    gender: !form.gender ? 'Seleccione el género' : undefined,
    nationality: validateRequiredText(form.nationality, 'la nacionalidad', 2),
    passportExpiry: passportFeedback.error,
    frequentFlyerNumber: form.frequentFlyerProgram
      ? validateRequiredText(form.frequentFlyerNumber, 'el número de viajero frecuente', 4)
      : undefined,
  };

  const hasPassengerErrors = Object.values(passengerErrors).some(Boolean);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    if (hasPassengerErrors) {
      showToast(
        'Revise los datos del pasajero',
        'Corrija los campos marcados en rojo antes de guardar.',
        'error'
      );
      return;
    }
    if (editingId) {
      updatePassenger(editingId, form);
    } else {
      addPassenger(form);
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

  const filteredPassengers = passengers
    .filter((p) => {
      if (!searchTerm.trim()) return true;
      const q = searchTerm.toLowerCase();
      return (
        `${p.firstName} ${p.lastName}`.toLowerCase().includes(q) ||
        p.docNumber.toLowerCase().includes(q)
      );
    })
    .sort((a, b) => Number(Boolean(b.isOwner)) - Number(Boolean(a.isOwner)));

  if (isFormOpen) {
    return (
      <form noValidate onSubmit={handleSubmit} className="space-y-6 animate-fade-in">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleCancelForm}
            className="flex items-center gap-1 text-sm font-semibold text-[#005CB9] hover:underline cursor-pointer"
          >
            <ChevronLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Volver</span>
          </button>
          <span className="text-xs text-[#5A5A5A]">
            Mis pasajeros /{' '}
            <strong className="font-semibold text-[#042A44]">
              {editingId ? 'Actualizar pasajero' : 'Agregar pasajero'}
            </strong>
          </span>
        </div>

        <h1 className="text-lg tablet:text-xl desk:text-2xl font-bold text-[#042A44]">
          {editingId ? 'Actualizar pasajero' : 'Agregar pasajero'}
        </h1>

        <div className="bg-white rounded-xl border border-gray-200 p-6 space-y-6">
          {/* Section: Datos personales */}
          <div className="space-y-4">
            <h2 className="text-sm font-bold text-[#042A44]">
              Datos personales
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <InputField
                as="select"
                label="Tipo de documento"
                value={form.docType}
                onChange={(e) => setForm({ ...form, docType: e.target.value as DocType })}
              >
                <option value="C.C">Cédula de ciudadanía</option>
                <option value="C.E">Cédula de extranjería</option>
                <option value="PASAPORTE">Pasaporte</option>
                <option value="T.I">Tarjeta de identidad</option>
              </InputField>

              <InputField
                label="Número de documento"
                type="text"
                inputMode={form.docType === 'PASAPORTE' ? 'text' : 'numeric'}
                required
                value={form.docNumber}
                onChange={(e) => setForm({ ...form, docNumber: e.target.value })}
                onBlur={() => markTouched('docNumber')}
                placeholder="1034589659"
                {...getFieldProps(
                  submitted || Boolean(touched.docNumber),
                  passengerErrors.docNumber
                )}
              />

              <InputField
                label="Nombre"
                type="text"
                required
                value={form.firstName}
                onChange={(e) => setForm({ ...form, firstName: e.target.value })}
                onBlur={() => markTouched('firstName')}
                placeholder="Mario Julián"
                {...getFieldProps(
                  submitted || Boolean(touched.firstName),
                  passengerErrors.firstName
                )}
              />

              <InputField
                label="Apellido"
                type="text"
                required
                value={form.lastName}
                onChange={(e) => setForm({ ...form, lastName: e.target.value })}
                onBlur={() => markTouched('lastName')}
                placeholder="Ej. Reyes"
                {...getFieldProps(
                  submitted || Boolean(touched.lastName),
                  passengerErrors.lastName
                )}
              />

              <InputField
                label="Fecha de nacimiento"
                type="date"
                required
                value={form.birthDate}
                onChange={(e) => setForm({ ...form, birthDate: e.target.value })}
                onBlur={() => markTouched('birthDate')}
                {...getFieldProps(
                  submitted || Boolean(touched.birthDate),
                  passengerErrors.birthDate
                )}
              />

              <InputField
                as="select"
                label="Género"
                value={form.gender}
                onChange={(e) => setForm({ ...form, gender: e.target.value as Gender })}
                onBlur={() => markTouched('gender')}
                {...getFieldProps(
                  submitted || Boolean(touched.gender),
                  passengerErrors.gender
                )}
              >
                <option value="">Seleccionar género</option>
                <option value="Masculino">Masculino</option>
                <option value="Femenino">Femenino</option>
                <option value="Otro">Otro</option>
              </InputField>

              <InputField
                label="Nacionalidad"
                type="text"
                required
                value={form.nationality}
                onChange={(e) => setForm({ ...form, nationality: e.target.value })}
                onBlur={() => markTouched('nationality')}
                placeholder="Colombia (CO)"
                {...getFieldProps(
                  submitted || Boolean(touched.nationality),
                  passengerErrors.nationality
                )}
              />
            </div>
          </div>

          {/* Section: Documentación internacional */}
          <div className="pt-5 border-t border-gray-100 space-y-4">
            <h2 className="text-sm font-bold text-[#042A44]">
              Documentación internacional
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <InputField
                label="Expiración del pasaporte"
                type="date"
                value={form.passportExpiry}
                onChange={(e) => setForm({ ...form, passportExpiry: e.target.value })}
                onBlur={() => markTouched('passportExpiry')}
                {...getFieldProps(
                  submitted || Boolean(touched.passportExpiry) || form.passportExpiry.length > 0,
                  passportFeedback
                )}
              />
            </div>
          </div>

          {/* Section: Programa de viajero frecuente */}
          <div className="pt-5 border-t border-gray-100 space-y-4">
            <h2 className="text-sm font-bold text-[#042A44]">
              Programa de viajero frecuente (opcional)
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <InputField
                as="select"
                label="Programa / Aerolínea"
                value={form.frequentFlyerProgram}
                onChange={(e) => setForm({ ...form, frequentFlyerProgram: e.target.value })}
              >
                <option value="">Ninguno</option>
                <option value="LifeMiles">LifeMiles (Avianca)</option>
                <option value="LATAM Pass">LATAM Pass</option>
                <option value="ConnectMiles">ConnectMiles (Copa)</option>
                <option value="Iberia Plus">Iberia Plus</option>
              </InputField>

              {form.frequentFlyerProgram && (
                <InputField
                  label="Número de viajero frecuente"
                  type="text"
                  value={form.frequentFlyerNumber}
                  onChange={(e) => setForm({ ...form, frequentFlyerNumber: e.target.value })}
                  onBlur={() => markTouched('frequentFlyerNumber')}
                  placeholder="Ej. LM-9283710"
                  {...getFieldProps(
                    submitted || Boolean(touched.frequentFlyerNumber),
                    passengerErrors.frequentFlyerNumber
                  )}
                />
              )}
            </div>
          </div>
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
            {editingId ? 'Guardar cambios' : 'Agregar pasajero'}
          </Button>
        </div>
      </form>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header + Primary Action, Search on second row */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-lg tablet:text-xl desk:text-2xl font-bold text-[#042A44]">
              Pasajeros frecuentes
            </h1>
            <p className="text-sm desk:text-base text-[#5A5A5A] mt-1">
              Agregue la información de los pasajeros con los que viaja frecuentemente.
            </p>
          </div>

          {passengers.length > 0 && (
            <Button
              variant="primary"
              size="sm"
              onClick={handleOpenAdd}
              className="shrink-0 self-start sm:self-auto"
            >
              Agregar pasajero
            </Button>
          )}
        </div>

        {passengers.length > 0 && (
          <div>
            <InputField
              label="Buscar pasajero"
              type="text"
              inputMode="search"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Nombre o documento..."
              leftIcon={<Search className="w-3.5 h-3.5" />}
              containerClassName="w-full tablet:w-72"
            />
          </div>
        )}
      </div>

      {filteredPassengers.length === 0 ? (
        passengers.length === 0 ? (
          <EmptyState
            variant="pasajeros"
            title="Sin pasajeros frecuentes todavía"
            description="Agregue los datos de sus acompañantes para reservar más rápido en Aviatur.com."
            actionLabel="Agregar pasajero"
            onAction={handleOpenAdd}
            actionVariant="primary"
          />
        ) : (
          <EmptyState
            variant="pasajeros"
            title="No se encontraron pasajeros"
            description="Intente con otro nombre o número de documento."
            actionLabel="Limpiar búsqueda"
            onAction={() => setSearchTerm('')}
            actionVariant="secondary"
          />
        )
      ) : (
        <div className="grid grid-cols-1 tablet:grid-cols-2 desk:grid-cols-3 wide:grid-cols-4 gap-4 desk:gap-5">
          {filteredPassengers.map((p) => {
            const expiringSoon = isPassportExpiringSoon(p.passportExpiry);
            const initials =
              `${(p.firstName ?? '').charAt(0)}${(p.lastName ?? '').charAt(0)}`.toUpperCase() || 'P';
            return (
              <div
                key={p.id}
                className="bg-white rounded-xl border border-gray-200 hover:border-gray-300 transition-colors p-4 tablet:p-5 space-y-4 flex flex-col justify-between"
              >
                {/* Card Header: Initials + Name/Doc left, Edit/Delete right */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div
                      aria-hidden="true"
                      className="w-10 h-10 rounded-full bg-[#EFF3F6] text-[#042A44] flex items-center justify-center font-bold text-xs shrink-0"
                    >
                      {initials}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-[#042A44] truncate">
                        {p.firstName} {p.lastName}
                      </p>
                      <p className="text-sm desk:text-base text-[#5A5A5A] mt-0.5">
                        {p.docType}: <span className="font-medium text-[#042A44]">{p.docNumber}</span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-0.5 shrink-0">
                    <Tooltip label="Editar pasajero">
                      <button
                        type="button"
                        onClick={() => handleOpenEdit(p)}
                        className="min-w-[2.5rem] min-h-[2.5rem] flex items-center justify-center text-[#042A44] hover:text-[#005CB9] hover:bg-[#EBF4FD] rounded-lg transition-colors cursor-pointer"
                        aria-label={`Editar pasajero ${p.firstName} ${p.lastName}`}
                      >
                        <Pencil className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </Tooltip>
                    <Tooltip label="Eliminar pasajero" align="end">
                      <button
                        type="button"
                        onClick={() =>
                          setPassengerToDelete({
                            id: p.id,
                            fullName: `${p.firstName} ${p.lastName}`,
                          })
                        }
                        className="min-w-[2.5rem] min-h-[2.5rem] flex items-center justify-center text-[#042A44] hover:text-[#AC1D1D] hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                        aria-label={`Eliminar pasajero ${p.firstName} ${p.lastName}`}
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </Tooltip>
                  </div>
                </div>

                {/* Consistent Card Footer */}
                <div className="pt-3 border-t border-gray-100 space-y-2">
                  <div className="flex items-center justify-between gap-2 text-sm desk:text-base text-[#5A5A5A]">
                    <span className="inline-flex items-center gap-1.5 truncate">
                      <Globe className="w-3.5 h-3.5 text-[#5A5A5A] shrink-0" aria-hidden="true" />
                      <span className="truncate">{p.nationality}</span>
                    </span>
                    {p.isOwner ? (
                      <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-[#008767] text-xs font-semibold shrink-0">
                        Titular
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setOwnerPassenger(p.id)}
                        className="text-sm font-semibold text-[#005CB9] hover:underline cursor-pointer shrink-0"
                      >
                        Marcar titular
                      </button>
                    )}
                  </div>

                  {(expiringSoon || p.frequentFlyerProgram) && (
                    <div className="flex flex-wrap gap-1.5">
                      {p.frequentFlyerProgram && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#EBF4FD] text-[#005CB9] text-xs font-semibold">
                          <Award className="w-3 h-3 shrink-0" aria-hidden="true" />
                          {p.frequentFlyerProgram}: {p.frequentFlyerNumber}
                        </span>
                      )}
                      {expiringSoon && (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-50 text-amber-800 text-xs font-semibold">
                          <AlertTriangle className="w-3 h-3 shrink-0" aria-hidden="true" />
                          Pasaporte por vencer
                        </span>
                      )}
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmModal
        isOpen={Boolean(passengerToDelete)}
        title="Eliminar Pasajero"
        description={
          <>
            ¿Está seguro de que desea eliminar a{' '}
            <strong className="text-[#042A44]">{passengerToDelete?.fullName}</strong> de su lista de pasajeros frecuentes?
          </>
        }
        confirmLabel="Eliminar de todas formas"
        cancelLabel="Cancelar"
        onConfirm={() => {
          if (passengerToDelete) {
            deletePassenger(passengerToDelete.id);
            setPassengerToDelete(null);
          }
        }}
        onCancel={() => setPassengerToDelete(null)}
      />
    </div>
  );
};
