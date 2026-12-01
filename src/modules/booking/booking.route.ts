import { Router } from "express";
import { bookingController } from "./booking.controller.js";
import authMiddleware from "../../middlewares/auth.middleware.js";


const router = Router();

// Create a new booking
router.post("/", authMiddleware, bookingController.createBooking);

// Get all bookings for a specific attendee
router.get("/", authMiddleware, bookingController.getMyBookings);

// Cancel a booking
router.patch("/:id/cancel", authMiddleware, bookingController.cancelBooking);

export default router;