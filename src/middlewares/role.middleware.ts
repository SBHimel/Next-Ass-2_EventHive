
import type { Request, Response, NextFunction } from "express";
import AppError from "../utils/AppError.js";

const roleMiddleware = (role: string) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (req.user?.role !== role) {
      return next(new AppError(403, "You are not authorized to access this resource"));
    }

    next();
  };
};

export default roleMiddleware;

