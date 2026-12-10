import type { CronLike, EventPayload, FetchFn } from './types.ts';

export default (cron: CronLike, fetch: FetchFn) => {
  const url =
    process.env.NODE_ENV === 'prod'
      ? 'https://www.vrms.io'
      : `http://localhost:${process.env.BACKEND_PORT}`;
  // app.js asserts CUSTOM_REQUEST_HEADER is set before the workers are created.
  const headerToSend = process.env.CUSTOM_REQUEST_HEADER as string;

  async function fetchEvents(): Promise<EventPayload[] | undefined> {
    try {
      const res = await fetch(`${url}/api/events`, {
        headers: {
          'x-customrequired-header': headerToSend,
        },
      });
      const resJson = (await res.json()) as EventPayload[];

      return resJson;
    } catch (error) {
      console.log(error);
    }
  }

  async function updateEvents(
    eventsToUpdate: { _id: string; checkInReady: boolean }[],
  ) {
    try {
      const res = await fetch(`${url}/api/events/batchUpdate`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          'x-customrequired-header': headerToSend,
        },
        body: JSON.stringify(eventsToUpdate),
      });
      if (!res.ok) throw new Error('Failed to update event');
      return await res.json();
    } catch (error) {
      console.error('Error updating event:', error);
      return null;
    }
  }

  async function sortAndFilterEvents(_currentTime: Date) {
    const events = await fetchEvents();

    // Get current time in LA and set to date variable
    const now = new Date();
    const laNow = new Date(now.toLocaleString('en-US', { timeZone: 'America/Los_Angeles' }));
    const laNowMs = laNow.getTime();
    // Calculate thirty minutes from now
    const thirtyMinutesFromLaNow = laNowMs + 1800000;

    if (events && events.length > 0) {
      const sortedEvents = events.filter((event) => {
        if (!event.date) {
          // handle if event date is null/undefined
          // false meaning don't include in sortedEvents
          console.log('Events exist but no date');
          return false;
        }
        const startMs = new Date(event.date).getTime();
        if (Number.isNaN(startMs)) return false;
        return (
          startMs >= laNowMs && startMs <= thirtyMinutesFromLaNow && event.checkInReady === false
        );
      });
      return sortedEvents;
    }
  }

  async function openCheckins(events: EventPayload[] | undefined) {
    if (events && events.length > 0) {
      console.log('Opening check-ins');
      const batchEventsToUpdate = events.map((e) => ({
        _id: e._id,
        checkInReady: true,
      }));
      const updatedEvents = await updateEvents(batchEventsToUpdate);
      if (updatedEvents) console.log('Updated events:', updatedEvents);
      console.log('Check-ins opened');
    } else {
      console.log('No scheduled events to open');
    }
  }

  async function runTask() {
    console.log('Opening check-ins');

    const currentTime = new Date();

    const eventsToOpen = await sortAndFilterEvents(currentTime);
    await openCheckins(eventsToOpen);

    console.log('Check-ins opened');
  }

  const scheduledTask = cron.schedule('*/30 * * * *', () => {
    runTask();
  });

  return scheduledTask;
};
