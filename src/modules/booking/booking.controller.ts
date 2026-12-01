import type { Request, Response, NextFunction } from "express";
import { bookingService } from "./booking.service.js";
import AppError from "../../utils/AppError.js";

const createBooking = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const attendeeId = req.user!.id;
    const bookingData = req.body;

    const result = await bookingService.createBooking(attendeeId, bookingData);

    res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// Get all bookings for a specific attendee
const getMyBookings = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const attendeeId = req.user!.id;

    const result = await bookingService.getMyBookings(attendeeId);

    res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};

// booking cancellation
const cancelBooking = async (
  req: Request,
  res: Response,
  next: NextFunction,
) => {
  try {
    const attendeeId = req.user!.id;
    const { id } = req.params;

    if (!Number.isInteger(Number(id)) || Number(id) <= 0) {
      throw new AppError(400, "Invalid booking ID");
    }

    const result = await bookingService.cancelBooking(Number(id), attendeeId);
    res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};




export const bookingController = {
  createBooking,
  getMyBookings,
  cancelBooking,
};
