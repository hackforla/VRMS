import type { FeatureFlagsPayload } from '@shared/types';
import { createContext, useContext, useEffect, useState } from 'react';
import type { ReactNode } from 'react';
import { fetchFeatureFlags } from '../api/featureFlagApiService';

interface FeatureFlagContextValue {
  flags: FeatureFlagsPayload;
  loading: boolean;
}

const FeatureFlagContext = createContext<FeatureFlagContextValue | undefined>(undefined);

export const useFeatureFlags = () => {
  const context = useContext(FeatureFlagContext);

  if (!context) {
    throw new Error('useFeatureFlags must be used within FeatureFlagProvider');
  }

  return context;
};

export const FeatureFlagProvider = ({ children }: { children: ReactNode }) => {
  const [flags, setFlags] = useState<FeatureFlagsPayload>({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const getFlags = async () => {
      try {
        const flags = await fetchFeatureFlags();
        setFlags(flags);
      } catch (err) {
        console.error('Failed to load feature flags', err);
      } finally {
        setLoading(false);
      }
    };

    getFlags();
  }, []);

  return (
    <FeatureFlagContext.Provider value={{ flags, loading }}>{children}</FeatureFlagContext.Provider>
  );
};
