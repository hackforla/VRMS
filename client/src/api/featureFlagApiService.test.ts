import { beforeEach, describe, expect, test, vi } from 'vitest';
import { fetchFeatureFlags } from './featureFlagApiService';

describe('featureFlagApiService', () => {
  let mockFetch: ReturnType<typeof vi.mocked<typeof fetch>>;

  beforeEach(() => {
    vi.restoreAllMocks();
    global.fetch = vi.fn();
    mockFetch = vi.mocked(global.fetch);
  });

  test('calls fetch with correct URL', async () => {
    mockFetch.mockResolvedValue({
      json: () => Promise.resolve({}),
    } as Response);

    await fetchFeatureFlags();

    expect(mockFetch).toHaveBeenCalledWith('/api/featureflags', expect.any(Object));
  });

  test('calls fetch with correct headers including x-customrequired-header', async () => {
    mockFetch.mockResolvedValue({
      json: () => Promise.resolve({}),
    } as Response);

    await fetchFeatureFlags();

    const callArgs = mockFetch.mock.calls[0];
    expect(callArgs[1]?.headers).toEqual(
      expect.objectContaining({
        'x-customrequired-header': expect.any(String),
      }),
    );
  });

  test('calls fetch with credentials include', async () => {
    mockFetch.mockResolvedValue({
      json: () => Promise.resolve({}),
    } as Response);

    await fetchFeatureFlags();

    const callArgs = mockFetch.mock.calls[0];
    expect(callArgs[1]?.credentials).toBe('include');
  });

  test('calls fetch with GET method', async () => {
    mockFetch.mockResolvedValue({
      json: () => Promise.resolve({}),
    } as Response);

    await fetchFeatureFlags();

    const callArgs = mockFetch.mock.calls[0];
    expect(callArgs[1]?.method).toBe('GET');
  });

  test('returns parsed JSON response', async () => {
    const mockFlags = { 'feature-x': true };
    mockFetch.mockResolvedValue({
      json: () => Promise.resolve(mockFlags),
    } as Response);

    const result = await fetchFeatureFlags();

    expect(result).toEqual(mockFlags);
  });
});
