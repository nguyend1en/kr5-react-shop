import { useContext } from 'react';
import { AccountContext } from '../context/contexts.js';

export function useAccount() {
  const context = useContext(AccountContext);
  if (!context) throw new Error('useAccount нужно вызывать внутри <AccountProvider>');
  return context;
}
