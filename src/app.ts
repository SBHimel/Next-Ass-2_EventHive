import express from "express";
import cors from "cors";
import globalErrorHandler from "./middlewares/globalErrorHandler.js";
import authRouter from "./modules/auth/auth.route.js";
import eventRouter from "./modules/event/event.route.js";
import bookingRouter from "./modules/booking/booking.route.js";


const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to EventHive API!",
  });
});

// auth connect
app.use("/api/v1/auth", authRouter);

// event conne
app.use("/api/v1/events", eventRouter);

// booking connect
app.use("/api/v1/bookings", bookingRouter);



// global error handler
app.use(globalErrorHandler);

export default app;