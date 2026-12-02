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

// Get all bookings for a specific attendee

const getMyBookings = async (attendeeId: number) => {
  const result = await pool.query(
    `SELECT
      b.id,
      json_build_object(
        'id', e.id,
        'title', e.title,
        'date', e.date,
        'location', e.location
      ) AS event,
      b.tickets_booked,
      b.total_price,
      b.status,
      b.created_at
    FROM bookings b
    JOIN events e ON b.event_id = e.id
    WHERE b.attendee_id = $1
    ORDER BY b.created_at DESC`,
    [attendeeId],
  );

  return result.rows;
};


// booking cencellation

const cancelBooking = async (bookingId: number, attendeeId: number) => {
  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    // Find the booking and event
    const bookingResult = await client.query(
      `SELECT b.*, e.date AS event_date
       FROM bookings b
       JOIN events e ON b.event_id = e.id
       WHERE b.id = $1
       FOR UPDATE OF b, e`,
      [bookingId],
    );

    if (bookingResult.rows.length === 0) {
      throw new AppError(404, "Booking not found");
    }

    const booking = bookingResult.rows[0];

    // Check booking owner
    if (booking.attendee_id !== attendeeId) {
      throw new AppError(403, "You are not allowed to cancel this booking");
    }

    // Check booking status
    if (booking.status === "cancelled") {
      throw new AppError(409, "Booking is already cancelled");
    }

    // Check event date
    if (new Date(booking.event_date) <= new Date()) {
      throw new AppError(400, "Cannot cancel booking for a past event");
    }

    // Update booking status
    const result = await client.query(
      `UPDATE bookings
       SET status = 'cancelled'
       WHERE id = $1
       RETURNING *`,
      [bookingId],
    );

   
    await client.query(
      `UPDATE events
       SET available_seats = available_seats + $1
       WHERE id = $2`,
      [booking.tickets_booked, booking.event_id],
    );

    await client.query("COMMIT");

    return result.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};


export const bookingService = {
  createBooking,
  getMyBookings,
  cancelBooking,
};


