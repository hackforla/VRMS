import type { AuthSessionPayload } from '@shared/types';
import type { ComponentType } from 'react';
import { Redirect } from 'react-router-dom';
import useAuth from './useAuth';

// The wrapped component receives the signed-in session as `auth`.
const withAuth =
  <P extends { auth?: AuthSessionPayload | null }>(Component: ComponentType<P>) =>
  (props: Omit<P, 'auth'>) => {
    const { auth } = useAuth();

    if (!auth) {
      return <Redirect to="/login" />;
    }

    return <Component {...(props as P)} auth={auth} />;
  };

export default withAuth;
