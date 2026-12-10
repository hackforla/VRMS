import { useContext } from 'react';

import type { AuthContextValue } from '../context/authContext';
import { AuthContext } from '../context/authContext';

const useAuth = (): AuthContextValue => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }
  return context;
};

export default useAuth;
