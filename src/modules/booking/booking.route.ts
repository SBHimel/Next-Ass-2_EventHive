import { Router } from "express";
import { bookingController } from "./booking.controller.js";
import authMiddleware from "../../middlewares/auth.middleware.js";


const router = Router();

// Create a new booking
router.post("/", authMiddleware, bookingController.createBooking);



export default router;