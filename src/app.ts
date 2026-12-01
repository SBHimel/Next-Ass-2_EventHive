import express from "express";
import cors from "cors";
import globalErrorHandler from "./middlewares/globalErrorHandler.js";
import authRouter from "./modules/auth/auth.route.js";
import eventRouter from "./modules/event/event.route.js";


const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to EventHive API!",
  });
});

app.use("/api/v1/auth", authRouter);
app.use("/api/v1/events", eventRouter);

app.use(globalErrorHandler);

export default app;