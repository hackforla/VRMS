// These GET routes populate project, and EventPayload and RecurringEventPayload
// say so. The project.name reads below only compile while the shared types
// describe the populated project, and the assertions fail if a route stops
// populating it.
import express from 'express';
import supertest from 'supertest';
import { beforeAll, describe, expect, test } from 'vitest';

import type { EventPayload, RecurringEventPayload } from '../../shared/types/index.ts';
import { Event, Project, RecurringEvent } from '../models/index.ts';
import eventsRouter from '../routers/events.router.js';
import recurringEventsRouter from '../routers/recurringEvents.router.js';
import { setupIntegrationDB } from '../setup-test.js';

setupIntegrationDB('event-payloads');

const app = express();
app.use('/api/events', eventsRouter);
app.use('/api/recurringevents', recurringEventsRouter);
const request = supertest(app);

const PROJECT_NAME = 'Populated Project';
let projectId: string;
let meetingId: string;

const byName = <T extends { name?: string }>(list: T[], name: string): T => {
  const found = list.find((item) => item.name === name);
  expect(found, name).toBeDefined();
  return found as T;
};

beforeAll(async () => {
  const project = await Project.create({ name: PROJECT_NAME });
  const deletedProject = await Project.create({ name: 'Deleted Project' });
  await Project.findByIdAndDelete(deletedProject._id);
  projectId = project._id.toString();

  const meeting = await Event.create({ name: 'Project meeting', project: project._id });
  meetingId = meeting._id.toString();
  await Event.create({ name: 'Orphaned meeting', project: deletedProject._id });
  await Event.create({ name: 'Orientation' });

  await RecurringEvent.create({ name: 'Weekly meeting', project: project._id });
  await RecurringEvent.create({ name: 'Orphaned weekly meeting', project: deletedProject._id });
  await RecurringEvent.create({ name: 'Weekly orientation' });
});

describe('GET /api/events', () => {
  test('sends the project document, null for a deleted project, and no project when none was set', async () => {
    const res = await request.get('/api/events');
    expect(res.status).toBe(200);
    const events: EventPayload[] = res.body;

    const meeting = byName(events, 'Project meeting');
    expect(meeting.project?._id).toBe(projectId);
    expect(meeting.project?.name).toBe(PROJECT_NAME);
    expect(byName(events, 'Orphaned meeting').project).toBeNull();
    expect(byName(events, 'Orientation')).not.toHaveProperty('project');
  });
});

describe('GET /api/events/:id', () => {
  test('sends the project document', async () => {
    const res = await request.get(`/api/events/${meetingId}`);
    expect(res.status).toBe(200);
    const event: EventPayload = res.body;

    expect(event.project?._id).toBe(projectId);
    expect(event.project?.name).toBe(PROJECT_NAME);
  });
});

describe.each(['/api/recurringevents', '/api/recurringevents/internal'])('GET %s', (path) => {
  test('sends the project document, null for a deleted project, and no project when none was set', async () => {
    const res = await request.get(path);
    expect(res.status).toBe(200);
    const recurringEvents: RecurringEventPayload[] = res.body;

    const meeting = byName(recurringEvents, 'Weekly meeting');
    expect(meeting.project?._id).toBe(projectId);
    expect(meeting.project?.name).toBe(PROJECT_NAME);
    expect(byName(recurringEvents, 'Orphaned weekly meeting').project).toBeNull();
    expect(byName(recurringEvents, 'Weekly orientation')).not.toHaveProperty('project');
  });
});
