import express from "express";
import cors from "cors";
import globalErrorHandler from "./middlewares/globalErrorHandler.js";

const app = express();

app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to EventHive API!",
  });
});

app.use(cors());
app.use(express.json());


app.use(globalErrorHandler);

export default app;