import type { NextFunction, Request, Response } from "express";
import type { LoginInput, SignupInput } from "./auth.interface.js";
import { authServar } from "./auth.service.js";





const signup = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userData: SignupInput = req.body;
    const result = await authServar.signupUser(userData);

    res.status(201).json({
      success: true,
      message: "User registered successfully",
      data: result,
    });
  } catch (error) {
    next(error)
  }
};

const login = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const userData: LoginInput = req.body;

    const result = await authServar.loginUser(userData);

    res.status(200).json({
      success: true,
      message: "Login successful",
      data: result,
    });
  } catch (error) {
    next(error);
  }
};



export const authController = {
  signup, login,
};

