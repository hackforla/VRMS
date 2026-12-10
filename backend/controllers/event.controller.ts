import type { Request, Response } from 'express';
import { Event } from '../models/index.ts';

type Handler = (req: Request, res: Response) => Promise<unknown>;

const EventController = {} as {
  event_list: Handler;
  event_by_id: Handler;
  create: Handler;
  destroy: Handler;
  update: Handler;
};

EventController.event_list = async (req: Request, res: Response) => {
  const { query } = req;

  try {
    const events = await Event.find(query).populate('project');
    return res.status(200).send(events);
  } catch (err) {
    console.error('[event.controller]', err);
    return res.sendStatus(400);
  }
};

EventController.event_by_id = async (req: Request, res: Response) => {
  const { EventId } = req.params;

  try {
    const events = await Event.findById(EventId).populate('project');
    return res.status(200).send(events);
  } catch (err) {
    console.error('[event.controller]', err);
    return res.sendStatus(400);
  }
};

EventController.create = async (req: Request, res: Response) => {
  const { body } = req;

  try {
    if (Array.isArray(body)) {
      const events = await Event.insertMany(body);
      return res.status(201).send(events);
    } else {
      const event = await Event.create(body);
      return res.status(201).send(event);
    }
  } catch (err) {
    console.error('[event.controller]', err);
    return res.sendStatus(400);
  }
};

EventController.destroy = async (req: Request, res: Response) => {
  const { EventId } = req.params;

  try {
    const event = await Event.findByIdAndDelete(EventId);
    return res.status(200).send(event);
  } catch (err) {
    console.error('[event.controller]', err);
    return res.sendStatus(400);
  }
};

EventController.update = async (req: Request, res: Response) => {
  const { body } = req;

  try {
    if (Array.isArray(body)) {
      const ops = body.map((e: { _id: string; checkInReady?: boolean }) => ({
        updateOne: {
          filter: { _id: e._id },
          update: { $set: { checkInReady: e.checkInReady } },
        },
      }));
      const events = await Event.bulkWrite(ops);
      return res.status(200).send(events);
    } else {
      const { EventId } = req.params;
      const event = await Event.findByIdAndUpdate(EventId, req.body);
      return res.status(200).send(event);
    }
  } catch (err) {
    console.error('[event.controller]', err);
    return res.sendStatus(400);
  }
};

export default EventController;
