import { pool } from "../../config/db.js";
import bcrypt from "bcrypt";
import AppError from "../../utils/AppError.js";
import type { LoginInput, SignupInput } from "./auth.interface.js";
import config from "../../config/env.js";
import jwt from "jsonwebtoken";

const signupUser = async (userData: SignupInput) => {
  const { name, email, password, role } = userData;

  // ja ja dite hobe name email pass ei gula must dewa lagbei

  if (!name || !email || !password) {
    throw new AppError(400, "Name, email and password are required");
  }

  // role onujyi ba validation kora

  if (role && !["attendee", "organizer"].includes(role)) {
    throw new AppError(400, "Invalid role");
  }

  // db theke email check kora

  const checkUserEmail = await pool.query(
    "SELECT id FROM users WHERE email = $1",
    [email],
  );

  // jdi alredy ei email tahke

  if (checkUserEmail.rows.length > 0) {
    throw new AppError(409, "Email already registered");
  }

  // pass bycript diye hash kora
  const hashedPassword = await bcrypt.hash(password, 10);

  // jdoi ei gula periye ase tahole db te user er data gula rakhte hobe

  const result = await pool.query(
    `INSERT INTO users (name, email, password, role)
     VALUES ($1, $2, $3, $4)
     RETURNING id, name, email, role, created_at, updated_at`,
    [name, email, hashedPassword, role || "attendee"],
  );

  // console.log(result);

  return result.rows[0];
};



const loginUser = async (userData: LoginInput) => {
  const { email, password } = userData;

  // 1. Required field validation
  if (!email || !password) {
    throw new AppError(400, "Email and password are required");
  }

  // 2. Database theke user khuje ber kora
  const result = await pool.query(
    "SELECT id, name, email, password, role FROM users WHERE email = $1",
    [email],
  );

  // 3. User na paile error
  if (result.rows.length === 0) {
    throw new AppError(401, "Invalid email or password");
  }

  const user = result.rows[0];

  // 4. Password compare kora
  const isPasswordMatched = await bcrypt.compare(
    password,
    user.password,
  );

  if (!isPasswordMatched) {
    throw new AppError(401, "Invalid email or password");
  }

  // 5. JWT token create kora
  const token = jwt.sign(
    {
      id: user.id,
      role: user.role,
    },
    config.jwt_secret,
    {
      expiresIn: "1d",
    },
  );

  // 6. Token + user information return
  return {
    token,
    user: {
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
    },
  };
};

export const authServar = {
  signupUser,
  loginUser,
};
