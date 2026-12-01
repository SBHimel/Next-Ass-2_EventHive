import e from "cors";
import type { NextFunction, Request, Response } from "express";
import { eventService } from "./event.service.js";
import { get } from "http";
import AppError from "../../utils/AppError.js";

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


// for singleEvent

const getSingleEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id = Number(req.params.id);

    // console.log("Event ID:", id);

    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError(400, "Invalid event ID");
    }

    const result = await eventService.getSingleEvent(id);

    res.status(200).json({
      success: true,
      message: "Event retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};


// For eventUpdate

const updateEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id = Number(req.params.id);
    const organizerId = req.user!.id;

    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError(400, "Invalid event ID");
    }

    const result = await eventService.updateEvent(
      id,
      organizerId,
      req.body,
    );

    res.status(200).json({
      success: true,
      message: "Event updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};



// Delete Event


const deleteEvent = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const id = Number(req.params.id);
    const organizerId = req.user!.id;

    if (!Number.isInteger(id) || id <= 0) {
      throw new AppError(400, "Invalid event ID");
    }

    await eventService.deleteEvent(id, organizerId);

    res.status(200).json({
      success: true,
      message: "Event deleted successfully",
      data: null,
    });
  } catch (error) {
    next(error);
  }
};





export const eventController = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};
