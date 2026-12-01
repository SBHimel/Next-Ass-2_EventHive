import { pool } from "../../config/db.js";
import AppError from "../../utils/AppError.js";
import type { EventInput } from "./event.interface.js";



const createEvent = async (eventData: EventInput, organizer_id: number) => {
  const { title, description, category, date, location, total_seats, price } =
    eventData;

  // Required fields check
  if (
    !title ||
    !description ||
    !category ||
    !date ||
    !location ||
    total_seats === undefined ||
    price === undefined
  ) {
    throw new AppError(400, "All fields are required");
  }

  // Total seats
  if (total_seats <= 0) {
    throw new AppError(400, "Total seats must be greater than 0");
  }

  // Price
  if (price < 0) {
    throw new AppError(400, "Price cannot be negative");
  }
  

  // Create event
  const result = await pool.query(
    `
      INSERT INTO events (
        title,
        description,
        category,
        date,
        location,
        total_seats,
        available_seats,
        price,
        organizer_id
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
      RETURNING *
    `,
    [
      title,
      description,
      category,
      date,
      location,
      total_seats,
      total_seats,
      price,
      organizer_id,
    ],
  );

  // console.log("Created Event:", result.rows[0]);

  return result.rows[0];
};



// get all events

const getAllEvents = async (search?: string) => {
  let result;

  if (search) {
    result = await pool.query(
      `SELECT * FROM events
       WHERE title ILIKE $1 OR description ILIKE $1
       ORDER BY created_at DESC`,
      [`%${search}%`],
    );
  } else {
    result = await pool.query(
      `SELECT * FROM events
       ORDER BY created_at DESC`,
    );
  }

  return result.rows;
};

export const eventService = {
  createEvent,
  getAllEvents,
};


