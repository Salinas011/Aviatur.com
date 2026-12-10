import React from 'react';
import { Button } from './Button';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F4F6F8] p-6">
          <div className="bg-white rounded-3xl max-w-md w-full p-8 text-center border border-[#EBEBEB] space-y-4">
            <h1 className="text-xl font-bold text-[#042A44]">Ocurrió un problema inesperado</h1>
            <p className="text-sm text-[#5A5A5A]">
              No se pudo cargar esta vista. Puede recargar la página para continuar.
            </p>
            <Button variant="primary" size="sm" onClick={() => window.location.reload()}>
              Recargar página
            </Button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
