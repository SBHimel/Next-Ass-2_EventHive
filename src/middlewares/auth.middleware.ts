import type { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import config from "../config/env.js";
import AppError from "../utils/AppError.js";

declare global {
  namespace Express {
    interface Request {
      user?: {
        id: number;
        role: string;
      };
    }
  }
}

const authMiddleware = (req: Request, res: Response, next: NextFunction) => {
  try {

    
    const authHeader = req.headers.authorization;

    if (!authHeader) {
      throw new AppError(401, "Authorization header is missing");
    }

    const token = authHeader.startsWith("Bearer ")
      ? authHeader.slice(7).trim()
      : authHeader.trim();

    if (!token) {
      throw new AppError(401, "Unauthorized Access!");
    }

    const decoded = jwt.verify(token, config.jwt_secret);

    if (typeof decoded === "string") {
      throw new AppError(401, "Invalid token");
    }

    req.user = {
      id: decoded.id,
      role: decoded.role,
    };

    console.log("auth user:", req.user);

    next();

  } catch (error) {
    if (error instanceof AppError) {
      return next(error);
    }

    next(new AppError(401, "Invalid or expired token"));
  }
};

export default authMiddleware;
