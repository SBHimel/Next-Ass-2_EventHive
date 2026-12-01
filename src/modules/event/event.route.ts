import { Router } from "express";
import authMiddleware from "../../middlewares/auth.middleware.js";
import { eventController } from "./event.controller.js";
import roleMiddleware from "../../middlewares/role.middleware.js";

const router = Router();

router.post(
  "/", authMiddleware,
  roleMiddleware("organizer"),
  eventController.createEvent,
);

// Get all events
router.get("/", eventController.getAllEvents);

// Get single event by ID
router.get("/:id", eventController.getSingleEvent);

// Update event by ID
router.patch("/:id", authMiddleware,
 roleMiddleware("organizer"), eventController.updateEvent,
);

// Delete event by ID
router.delete("/:id", authMiddleware,
 roleMiddleware("organizer"), eventController.deleteEvent,
);


export default router;
