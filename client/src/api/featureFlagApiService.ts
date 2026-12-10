import type { FeatureFlags } from '../context/featureFlagsContext';
import { REACT_APP_CUSTOM_REQUEST_HEADER } from '../utils/globalSettings';

const BASE_URL = '/api/featureflags';

const DEFAULT_HEADERS: Record<string, string> = {
  'x-customrequired-header': REACT_APP_CUSTOM_REQUEST_HEADER,
};

export const fetchFeatureFlags = async (): Promise<FeatureFlags> => {
  const response = await fetch(BASE_URL, {
    method: 'GET',
    headers: DEFAULT_HEADERS,
    credentials: 'include',
  });

  return response.json();
};
