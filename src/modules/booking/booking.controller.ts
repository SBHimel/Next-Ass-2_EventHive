import type { Request, Response, NextFunction } from "express";
import { bookingService } from "./booking.service.js";

const createBooking = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const attendeeId = req.user!.id;
    const bookingData = req.body;

    const result = await bookingService.createBooking(
      attendeeId,
      bookingData,
    );

    res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};






export const bookingController = {
  createBooking,
};