import { pool } from "../../config/db.js";
import AppError from "../../utils/AppError.js";
import type { EventInput } from "./event.interface.js";

//  Events Module Following
//  https://github.com/Apollo-Level2-Web-Dev/B8A2?utm_source=chatgpt.com


// 3. Create Event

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
  

  // Create event in the database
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



// 4. Get All Events (With Optional Search Query)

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


// 5. Get Single Event by ID

const getSingleEvent = async (id: number) => {
  const result = await pool.query(
    `SELECT 
      events.*,
      users.name AS organizer_name,
      users.email AS organizer_email
    FROM events
    JOIN users ON events.organizer_id = users.id
    WHERE events.id = $1`,
    [id],
  );

  if (result.rows.length === 0) {
    throw new AppError(404, "Event not found");
  }

  const event = result.rows[0];

  // console.log("Retrieved Event:", event);

  return {
    ...event,
    organizer: {
      id: event.organizer_id,
      name: event.organizer_name,
      email: event.organizer_email,
    },
  };
};


// 6. Update Event with PATCH


const updateEvent = async (
  id: number,
  organizerId: number,
  eventData: Partial<EventInput>,
) => {
  // Check event exists
  const eventResult = await pool.query(
    `SELECT * FROM events WHERE id = $1`,
    [id],
  );

  if (eventResult.rows.length === 0) {
    throw new AppError(404, "Event not found");
  }

  const event = eventResult.rows[0];

  // Check event owner
  if (event.organizer_id !== organizerId) {
    throw new AppError(403, "You can only update your own event");
  }

  // Check empty body
  if (Object.keys(eventData).length === 0) {
    throw new AppError(400, "At least one field is required");
  }

  const {
    title,
    description,
    category,
    date,
    location,
    total_seats,
    price,
  } = eventData;

  // Validate fields
  if (
    (title !== undefined && !title) ||
    (description !== undefined && !description) ||
    (category !== undefined && !category) ||
    (date !== undefined && !date) ||
    (location !== undefined && !location)
  ) {
    throw new AppError(400, "Fields cannot be empty");
  }

  if (total_seats !== undefined && total_seats <= 0) {
    throw new AppError(400, "Total seats must be greater than 0");
  }

  if (price !== undefined && price < 0) {
    throw new AppError(400, "Price cannot be negative");
  }

  // Calculate available seats
  let availableSeats = event.available_seats;

  if (total_seats !== undefined) {
    const bookingResult = await pool.query(
      `SELECT COALESCE(SUM(tickets_booked), 0) AS total_booked
       FROM bookings
       WHERE event_id = $1 AND status = 'confirmed'`,
      [id],
    );

    const totalBooked = Number(bookingResult.rows[0].total_booked);

    if (total_seats < totalBooked) {
      throw new AppError(400, "Total seats cannot be less than booked tickets");
    }

    availableSeats = total_seats - totalBooked;
  }

  // Update event
  const result = await pool.query(
    `UPDATE events
     SET title = $1,
         description = $2,
         category = $3,
         date = $4,
         location = $5,
         total_seats = $6,
         available_seats = $7,
         price = $8
     WHERE id = $9
     RETURNING *`,
    [
      title ?? event.title,
      description ?? event.description,
      category ?? event.category,
      date ?? event.date,
      location ?? event.location,
      total_seats ?? event.total_seats,
      availableSeats,
      price ?? event.price,
      id,
    ],
  );

  return result.rows[0];
};





// 7. Delete Event

const deleteEvent = async (id: number, organizerId: number) => {
  const eventResult = await pool.query(
    `SELECT * FROM events WHERE id = $1`,
    [id],
  );

  if (eventResult.rows.length === 0) {
    throw new AppError(404, "Event not found");
  }

  const event = eventResult.rows[0];

  if (event.organizer_id !== organizerId) {
    throw new AppError(403, "You can only delete your own event");
  }

  const bookingResult = await pool.query(
    `SELECT * FROM bookings
     WHERE event_id = $1 AND status = 'confirmed'`,
    [id],
  );

  if (bookingResult.rows.length > 0) {
    throw new AppError(400, "Cannot delete event with confirmed bookings");
  }

  await pool.query(
    `DELETE FROM events WHERE id = $1`,
    [id],
  );

  return null;
};




export const eventService = {
  createEvent,
  getAllEvents,
  getSingleEvent,
  updateEvent,
  deleteEvent,
};


