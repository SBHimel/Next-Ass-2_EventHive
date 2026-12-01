import e from "cors";
import type { NextFunction, Request, Response } from "express";
import { eventService } from "./event.service.js";
import { get } from "http";

const createEvent = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const eventData = req.body;
    const organizer_id = req.user!.id;

    // console.log("Event Body:", eventData);
    // console.log("Organizer:", organizer_id);

    const result = await eventService.createEvent(eventData, organizer_id);

    res.status(201).json({
      success: true,
      message: "Event created successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

const getAllEvents = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const search =
      typeof req.query.search === "string"
        ? req.query.search
        : undefined;

    const result = await eventService.getAllEvents(search);

    res.status(200).json({
      success: true,
      message: "Events retrieved successfully",
      data: result,
    });

    console.log("Search:", search);
  } catch (error) {
    next(error);
  }
};




export const eventController = {
  createEvent,
  getAllEvents,
};
