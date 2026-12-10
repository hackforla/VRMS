import { PostHog } from 'posthog-node';

// POSTHOG_KEY is unset in local development; the cast keeps the unchanged runtime behavior.
const client = new PostHog(process.env.POSTHOG_KEY as string, {
  host: process.env.POSTHOG_HOST,
});

export const getAllFlags = async (distinctId: string) => {
  return await client.getAllFlags(distinctId);
};
