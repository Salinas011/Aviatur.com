import React from 'react';
import { Check } from 'lucide-react';

interface PasswordStrengthProps {
  password: string;
}

export const PasswordStrength: React.FC<PasswordStrengthProps> = ({ password }) => {
  if (!password) return null;

  const requirements = [
    { ok: password.length >= 8, text: '8 caracteres' },
    { ok: /[a-z]/.test(password), text: 'Una minúscula' },
    { ok: /[A-Z]/.test(password), text: 'Una mayúscula' },
    { ok: /\d/.test(password), text: 'Un número' },
    {
      ok: /[@#$^&+=.!?\-_*]/.test(password),
      text: 'Un carácter especial @ # $ ^ & + = . ! ? - _ *',
      fullSpan: true,
    },
  ];

  return (
    <ul
      aria-label="Requisitos de contraseña"
      className="grid grid-cols-1 phone:grid-cols-2 gap-x-4 gap-y-1 text-xs pt-0.5"
    >
      {requirements.map((req) => (
        <li
          key={req.text}
          className={`flex items-start gap-1.5 transition-colors ${req.fullSpan ? 'phone:col-span-2' : ''
            } ${req.ok ? 'text-[#008767] font-medium' : 'text-[#5A5A5A]'}`}
        >
          <Check
            className={`w-3.5 h-3.5 shrink-0 mt-0.5 transition-colors ${req.ok ? 'text-[#008767]' : 'text-gray-400'
              }`}
            aria-hidden="true"
          />
          <span>{req.text}</span>
        </li>
      ))}
    </ul>
  );
};
