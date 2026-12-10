import type * as nodeCron from 'node-cron';
import type nodeFetch from 'node-fetch';

export type {
  EventPayload,
  RecurringEventPayload,
} from '../../shared/types/index.ts';

import type { RecurringEventPayload } from '../../shared/types/index.ts';

/**
 * A recurring event as /api/recurringevents sends it, with the fields the
 * workers rely on. The payload type marks them optional.
 */
export type RecurringEventTemplate = RecurringEventPayload & {
  date: string;
  startTime: string;
  hours: number;
};

/** The slice of node-fetch the workers call; app.js passes the real one, tests pass a mock. */
export type FetchFn = typeof nodeFetch;

/** The slice of node-cron the workers call. */
export type CronLike = Pick<typeof nodeCron, 'schedule'>;
