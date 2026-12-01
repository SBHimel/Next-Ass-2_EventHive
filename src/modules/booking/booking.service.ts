import { pool } from "../../config/db.js";
import AppError from "../../utils/AppError.js";
import type { BookingInput } from "./booking.interface.js";


const createBooking = async (
  attendeeId: number,
  bookingData: BookingInput,
) => {
  const { event_id, tickets_booked } = bookingData;

  // Validate booking data
  if (
    !Number.isInteger(event_id) ||
    event_id <= 0 ||
    !Number.isInteger(tickets_booked) ||
    tickets_booked <= 0
  ) {
    throw new AppError(400, "Invalid booking information");
  }

  // Get a database connection
  const client = await pool.connect();

  try {
    // Start transaction
    await client.query("BEGIN");

    // Find event and lock its row
    const eventResult = await client.query(
      `SELECT *, date <= NOW() AS has_passed
       FROM events
       WHERE id = $1
       FOR UPDATE`,
      [event_id],
    );

    if (eventResult.rows.length === 0) {
      throw new AppError(404, "Event not found");
    }

    const event = eventResult.rows[0];

    // Organizer cannot book own event
    if (event.organizer_id === attendeeId) {
      throw new AppError(403, "You cannot book your own event");
    }

    // Check event date
    if (event.has_passed) {
      throw new AppError(400, "Event has already passed");
    }

    // Check available seats
    if (event.available_seats < tickets_booked) {
      throw new AppError(400, "Insufficient available seats for this event");
    }

    // Calculate total price
    const totalPrice = Number(event.price) * tickets_booked;

    // Decrease available seats
    await client.query(
      `UPDATE events
       SET available_seats = available_seats - $1
       WHERE id = $2`,
      [tickets_booked, event_id],
    );

    // Create booking
    const bookingResult = await client.query(
      `INSERT INTO bookings
       (event_id, attendee_id, tickets_booked, total_price)
       VALUES ($1, $2, $3, $4)
       RETURNING *`,
      [event_id, attendeeId, tickets_booked, totalPrice],
    );

    // Save transaction
    await client.query("COMMIT");

    return bookingResult.rows[0];
  } catch (error) {
    // Undo changes if anything goes wrong
    await client.query("ROLLBACK");
    throw error;
  } finally {
    // Release database connection
    client.release();
  }
};




export const bookingService = {
  createBooking,
};
