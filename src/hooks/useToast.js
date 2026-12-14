import { useContext } from 'react';
import { ToastContext } from '../context/contexts.js';

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) throw new Error('useToast нужно вызывать внутри <ToastProvider>');
  return context;
}
