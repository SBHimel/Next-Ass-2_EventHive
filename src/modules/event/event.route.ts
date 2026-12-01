import { Router } from "express";
import authMiddleware from "../../middlewares/auth.middleware.js";
import { eventController } from "./event.controller.js";
import roleMiddleware from "../../middlewares/role.middleware.js";

const router = Router();

router.post(
  "/",
  authMiddleware,
  roleMiddleware("organizer"),
  eventController.createEvent,
);

router.get("/", eventController.getAllEvents);
router.get("/:id", eventController.getSingleEvent);



export default router;
