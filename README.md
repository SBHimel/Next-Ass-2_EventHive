# EventHive - Event & Ticket Booking API

EventHive is a backend project for managing events and booking tickets.

Users can create an account, log in, view events, and book tickets. Organizers can create, update, and delete their own events. Users can also see their bookings and cancel them.

The project checks available seats before confirming a booking. It also calculates the total ticket price automatically.

## Technologies Used

- Node.js
- TypeScript
- Express.js
- PostgreSQL
- pg (PostgreSQL connection pool)
- bcrypt
- JSON Web Token (JWT)

## Live Deployment

- **Live API:** https://eventhive-eight-rho.vercel.app
- **GitHub Repository:** https://github.com/SBHimel/Next-Ass-2_EventHive

## Installation and Setup

Follow these steps to run the project locally.

### 1. Clone the repository

```bash
git clone https://github.com/SBHimel/Next-Ass-2_EventHive.git
```

### 2. Go to the project folder

```bash
cd Next-Ass-2_EventHive
```

### 3. Install dependencies

```bash
npm install
```

### Step 4: Environment Variables

Copy the example environment file to create your own `.env` file:

```bash
cp .env.example .env
```

Then update the `.env` file with your own environment variables:

- `PORT`
- `DATABASE_URL`
- `JWT_SECRET`
- `JWT_EXPIRES_IN`

### 5. Run the development server

```bash
npm run dev
```

The server will run on `http://localhost:5000`.

## User Roles

There are two types of users in this project:

- **Attendee:** Can view events, book tickets, view their bookings, and cancel their own bookings.
- **Organizer:** Can create, update, and delete their own events. Organizers can also book tickets for other organizers' events, but cannot book their own events.

## Authentication

Protected routes require a JWT token in the request header.

You can send the token in either of these formats:

```http
Authorization: Bearer YOUR_JWT_TOKEN
```

Or:

```http
Authorization: YOUR_JWT_TOKEN
```

The token contains the user's ID and role.

## API Endpoints

Base URL:

```text
/api/v1
```

### 1. Authentication

#### Register a User

- **Method:** POST
- **Endpoint:** `/api/v1/auth/signup`
- **Access:** Public

Request Body:

```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "role": "attendee"
}
```

The `role` field is optional. If it is not provided, the default role is `attendee`.

Allowed roles: `attendee`, `organizer`.

Success Response: `201 Created`

```json
{
  "success": true,
  "message": "User registered successfully",
  "data": {
    "id": 1,
    "name": "John Doe",
    "email": "john@example.com",
    "role": "attendee",
    "created_at": "...",
    "updated_at": "..."
  }
}
```

Possible Errors:
- `400` - Invalid input
- `409` - Email already exists

#### Login a User

- **Method:** POST
- **Endpoint:** `/api/v1/auth/login`
- **Access:** Public

Request Body:

```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

Success Response: `200 OK`

```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "YOUR_JWT_TOKEN",
    "user": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com",
      "role": "attendee"
    }
  }
}
```

Possible Errors:
- `400` - Invalid input
- `401` - Invalid email or password

### 2. Events

#### Create an Event

- **Method:** POST
- **Endpoint:** `/api/v1/events`
- **Access:** Organizer only
- **Authentication:** Required

Request Body:

```json
{
  "title": "TypeScript Workshop",
  "description": "A beginner-friendly TypeScript workshop",
  "category": "Technology",
  "date": "2027-01-15T10:00:00.000Z",
  "location": "Dhaka",
  "total_seats": 100,
  "price": 500
}
```

The organizer ID is taken from the authenticated user.

Success Response: `201 Created`

```json
{
  "success": true,
  "message": "Event created successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Workshop",
    "description": "A beginner-friendly TypeScript workshop",
    "category": "Technology",
    "date": "...",
    "location": "Dhaka",
    "total_seats": 100,
    "available_seats": 100,
    "price": "500.00",
    "organizer_id": 1,
    "created_at": "...",
    "updated_at": "..."
  }
}
```

Possible Errors:
- `400` - Invalid input
- `401` - Unauthorized
- `403` - Only organizers can create events

#### Get All Events

- **Method:** GET
- **Endpoint:** `/api/v1/events`
- **Access:** Public

Optional search:

```text
/api/v1/events?search=TypeScript
```

Search checks event titles and descriptions.

Success Response: `200 OK`

```json
{
  "success": true,
  "message": "Events retrieved successfully",
  "data": []
}
```

Events are returned with the newest events first.

#### Get a Single Event

- **Method:** GET
- **Endpoint:** `/api/v1/events/:id`
- **Access:** Public

Example:

```text
/api/v1/events/1
```

Success Response: `200 OK`

```json
{
  "success": true,
  "message": "Event retrieved successfully",
  "data": {
    "id": 1,
    "title": "TypeScript Workshop",
    "description": "A beginner-friendly TypeScript workshop",
    "category": "Technology",
    "date": "...",
    "location": "Dhaka",
    "total_seats": 100,
    "available_seats": 100,
    "price": "500.00",
    "organizer_id": 1,
    "organizer": {
      "id": 1,
      "name": "John Doe",
      "email": "john@example.com"
    },
    "created_at": "...",
    "updated_at": "..."
  }
}
```

Possible Errors:
- `400` - Invalid event ID
- `404` - Event not found

#### Update an Event

- **Method:** PATCH
- **Endpoint:** `/api/v1/events/:id`
- **Access:** Event owner (Organizer) only
- **Authentication:** Required

Request Body (example):

```json
{
  "title": "Updated TypeScript Workshop",
  "total_seats": 120,
  "price": 600
}
```

All fields are optional, but at least one field must be provided.

When total seats are updated, the system calculates the available seats after considering confirmed bookings. The total seats cannot be reduced below the number of already booked tickets.

Success Response: `200 OK`

```json
{
  "success": true,
  "message": "Event updated successfully",
  "data": {
    "id": 1,
    "title": "Updated TypeScript Workshop"
  }
}
```

Possible Errors:
- `400` - Invalid input or total seats are less than booked tickets
- `401` - Unauthorized
- `403` - Not the event owner
- `404` - Event not found

#### Delete an Event

- **Method:** DELETE
- **Endpoint:** `/api/v1/events/:id`
- **Access:** Event owner (Organizer) only
- **Authentication:** Required

An event cannot be deleted if it has confirmed bookings.

Success Response: `200 OK`

```json
{
  "success": true,
  "message": "Event deleted successfully",
  "data": null
}
```

Possible Errors:
- `400` - Event has confirmed bookings
- `401` - Unauthorized
- `403` - Not the event owner
- `404` - Event not found

### 3. Bookings

#### Book Tickets

- **Method:** POST
- **Endpoint:** `/api/v1/bookings`
- **Access:** Authenticated users (Attendee and Organizer)
- **Authentication:** Required

Request Body:

```json
{
  "event_id": 1,
  "tickets_booked": 2
}
```

The system calculates the total price automatically and updates the available seats.

An organizer cannot book tickets for their own event.

Success Response: `201 Created`

```json
{
  "success": true,
  "message": "Tickets booked successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "1000.00",
    "status": "confirmed",
    "created_at": "...",
    "updated_at": "..."
  }
}
```

Possible Errors:
- `400` - Invalid input, past event, or insufficient seats
- `401` - Unauthorized
- `403` - Organizer cannot book their own event
- `404` - Event not found

#### Get My Bookings

- **Method:** GET
- **Endpoint:** `/api/v1/bookings`
- **Access:** Authenticated users
- **Authentication:** Required

This endpoint returns only the bookings of the logged-in user.

Success Response: `200 OK`

```json
{
  "success": true,
  "message": "Bookings retrieved successfully",
  "data": [
    {
      "id": 1,
      "event": {
        "id": 1,
        "title": "TypeScript Workshop",
        "date": "...",
        "location": "Dhaka"
      },
      "tickets_booked": 2,
      "total_price": "1000.00",
      "status": "confirmed",
      "created_at": "..."
    }
  ]
}
```

If there are no bookings, the data will be an empty array.

#### Cancel a Booking

- **Method:** PATCH
- **Endpoint:** `/api/v1/bookings/:id/cancel`
- **Access:** Booking owner only
- **Authentication:** Required

Example:

```text
/api/v1/bookings/1/cancel
```

A user can cancel only their own booking. A cancelled booking cannot be cancelled again. The event date must not have passed.

When a booking is cancelled, the booked tickets are added back to the event's available seats.

Success Response: `200 OK`

```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "id": 1,
    "event_id": 1,
    "attendee_id": 2,
    "tickets_booked": 2,
    "total_price": "1000.00",
    "status": "cancelled",
    "created_at": "...",
    "updated_at": "..."
  }
}
```

Possible Errors:
- `400` - Event date has passed
- `401` - Unauthorized
- `403` - Not the booking owner
- `404` - Booking not found
- `409` - Booking is already cancelled

## Error Response Format

The API uses a common error response format.

Example:

```json
{
  "success": false,
  "message": "Something went wrong",
  "errors": [
    {
      "field": "email",
      "message": "Invalid email address"
    }
  ]
}
```

The API uses these HTTP status codes:

| Status Code | Meaning |
|---|---|
| 200 | Successful request |
| 201 | Resource created |
| 400 | Bad request |
| 401 | Unauthorized |
| 403 | Forbidden |
| 404 | Resource not found |
| 409 | Conflict |
| 500 | Internal server error |

## Interview Video

- **Interview Video Link:** ## Technical Interview Video

**Interview Video:** [Watch EventHive Technical Interview](https://drive.google.com/file/d/1b5leTEnbkZSjcfVmxhyL44P2d1IMeeRM/view?usp=sharing)

## Author

**MD. Safoan Bhuiyan Himel**

GitHub: https://github.com/SBHimel

Linkdin: https://www.linkedin.com/in/sbhimel/

