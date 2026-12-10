/**
 * Intent: a recurring event's description reaches the event created from it.
 * Recurring events store the text in `description` (see recurringEvent.model.ts),
 * but both builders read a field named `eventDescription` that no document has,
 * so every created event lost its description.
 */
import { describe, expect, test } from 'vitest';
import { generateEventData } from './generateEventData.ts';
import { buildNewEvent } from './recurringEventOps.ts';

const today = new Date('2025-01-07T20:00:00Z');

describe('generateEventData', () => {
  test('copies the recurring event description to the new event', () => {
    const event = generateEventData(
      {
        name: 'Tuesday Hacknight',
        description: 'Weekly project meeting',
        startTime: '2025-01-08T03:00:00Z',
        hours: 2,
      },
      today,
    );
    expect(event.description).toBe('Weekly project meeting');
  });

  test('falls back to REMOTE when location is present but undefined', () => {
    const event = generateEventData(
      { startTime: '2025-01-08T03:00:00Z', hours: 2, location: undefined },
      today,
    );
    expect(event.location).toEqual({ city: 'REMOTE', state: 'REMOTE', country: 'REMOTE' });
  });
});

describe('buildNewEvent', () => {
  test('copies the recurring event description to the new event', async () => {
    const event = await buildNewEvent(
      {
        _id: 'abc',
        name: 'Tuesday Hacknight',
        description: 'Weekly project meeting',
        date: '2025-01-08T03:00:00Z',
        startTime: '2025-01-08T03:00:00Z',
        hours: 2,
      },
      today,
    );
    expect(event.description).toBe('Weekly project meeting');
  });
});
