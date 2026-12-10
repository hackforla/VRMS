import Alert from '@mui/material/Alert';
import type { AlertColor } from '@mui/material/Alert';
import Slide from '@mui/material/Slide';
import Snackbar from '@mui/material/Snackbar';
import { createContext, useContext, useState } from 'react';
import type { ReactNode } from 'react';

interface SnackbarContextValue {
  showSnackbar: (message: string, severity: AlertColor) => void;
  hideSnackbar: () => void;
}

interface SnackbarState {
  open: boolean;
  message: string;
  // '' until the first showSnackbar; the Alert is closed then, so it never renders.
  severity: AlertColor | '';
}

const SnackbarContext = createContext<SnackbarContextValue | undefined>(undefined);

export const useSnackbar = (): SnackbarContextValue => {
  const context = useContext(SnackbarContext);
  if (!context) {
    throw new Error('useSnackbar must be used within SnackbarProvider');
  }
  return context;
};

export const SnackbarProvider = ({ children }: { children: ReactNode }) => {
  const [snackbarState, setSnackbarState] = useState<SnackbarState>({
    open: false,
    message: '',
    severity: '',
  });

  const showSnackbar = (message: string, severity: AlertColor) => {
    setSnackbarState({ open: true, message, severity });
  };

  const hideSnackbar = () => {
    setSnackbarState({ ...snackbarState, open: false });
  };

  return (
    <SnackbarContext.Provider value={{ showSnackbar, hideSnackbar }}>
      {children}
      <Snackbar
        open={snackbarState.open}
        autoHideDuration={7000}
        onClose={hideSnackbar}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'right',
        }}
        TransitionComponent={Slide}
      >
        <Alert
          onClose={hideSnackbar}
          severity={snackbarState.severity || undefined}
          sx={{ width: '100%' }}
        >
          {snackbarState.message}
        </Alert>
      </Snackbar>
    </SnackbarContext.Provider>
  );
};
