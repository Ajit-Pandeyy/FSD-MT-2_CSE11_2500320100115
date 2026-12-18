import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./db.js";
import Room from "./models/rooms.js";
import Customer from "./models/customers.js";
import Booking from "./models/bookings.js";

dotenv.config();
connectDB();

const PORT = process.env.PORT || 5001;
const app = express();

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "Hotel Room Booking Management System API" });
});

// Module 1: Room Management REST APIs

app.post("/api/rooms", async (req, res) => {
  try {
    const room = new Room(req.body);
    const savedRoom = await room.save();
    res.status(201).json(savedRoom);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: "Room number already exists" });
    }
    if (err.name === "ValidationError") {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

app.get("/api/rooms", async (req, res) => {
  try {
    const rooms = await Room.find();
    res.status(200).json(rooms);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

app.get("/api/rooms/:id", async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);
    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }
    res.status(200).json(room);
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({ message: "Invalid room ID" });
    }
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

app.put("/api/rooms/:id", async (req, res) => {
  try {
    const updatedRoom = await Room.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!updatedRoom) {
      return res.status(404).json({ message: "Room not found" });
    }
    res.status(200).json(updatedRoom);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: "Room number already exists" });
    }
    if (err.name === "CastError") {
      return res.status(400).json({ message: "Invalid room ID" });
    }
    if (err.name === "ValidationError") {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

app.delete("/api/rooms/:id", async (req, res) => {
  try {
    const deletedRoom = await Room.findByIdAndDelete(req.params.id);
    if (!deletedRoom) {
      return res.status(404).json({ message: "Room not found" });
    }
    res.status(200).json({ message: "Room deleted successfully", room: deletedRoom });
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({ message: "Invalid room ID" });
    }
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// Module 2: Customer Management REST APIs

app.post("/api/customers", async (req, res) => {
  try {
    const customer = new Customer(req.body);
    const savedCustomer = await customer.save();
    res.status(201).json(savedCustomer);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: "Email already exists" });
    }
    if (err.name === "ValidationError") {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

app.get("/api/customers", async (req, res) => {
  try {
    const customers = await Customer.find();
    res.status(200).json(customers);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

app.get("/api/customers/:id", async (req, res) => {
  try {
    const customer = await Customer.findById(req.params.id);
    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }
    res.status(200).json(customer);
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({ message: "Invalid customer ID" });
    }
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

app.put("/api/customers/:id", async (req, res) => {
  try {
    const updatedCustomer = await Customer.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    if (!updatedCustomer) {
      return res.status(404).json({ message: "Customer not found" });
    }
    res.status(200).json(updatedCustomer);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(400).json({ message: "Email already exists" });
    }
    if (err.name === "CastError") {
      return res.status(400).json({ message: "Invalid customer ID" });
    }
    if (err.name === "ValidationError") {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

app.delete("/api/customers/:id", async (req, res) => {
  try {
    const deletedCustomer = await Customer.findByIdAndDelete(req.params.id);
    if (!deletedCustomer) {
      return res.status(404).json({ message: "Customer not found" });
    }
    res.status(200).json({ message: "Customer deleted successfully", customer: deletedCustomer });
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({ message: "Invalid customer ID" });
    }
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

// Module 3: Booking Management REST APIs

app.post("/api/bookings", async (req, res) => {
  try {
    const { customerId, roomId, checkInDate, checkOutDate, numberOfGuests, totalAmount } = req.body;

    const customer = await Customer.findById(customerId);
    if (!customer) {
      return res.status(404).json({ message: "Customer not found" });
    }

    const room = await Room.findById(roomId);
    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    if (room.status !== "Available") {
      return res.status(400).json({ message: "Room is currently under maintenance" });
    }

    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);
    if (isNaN(checkIn) || isNaN(checkOut) || checkOut <= checkIn) {
      return res.status(400).json({ message: "Check-out date must be after check-in date" });
    }

    if (numberOfGuests > room.capacity) {
      return res.status(400).json({ message: `Number of guests exceeds room capacity (${room.capacity})` });
    }

    const overlappingBooking = await Booking.findOne({
      roomId,
      bookingStatus: "Confirmed",
      checkInDate: { $lt: checkOut },
      checkOutDate: { $gt: checkIn },
    });
    if (overlappingBooking) {
      return res.status(400).json({ message: "Room is already booked for the selected dates" });
    }

    const nights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
    const calculatedAmount = totalAmount ?? nights * room.pricePerNight;

    const booking = new Booking({
      customerId,
      roomId,
      checkInDate: checkIn,
      checkOutDate: checkOut,
      numberOfGuests,
      totalAmount: calculatedAmount,
    });

    const savedBooking = await booking.save();
    res.status(201).json(savedBooking);
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({ message: "Invalid customer ID or room ID" });
    }
    if (err.name === "ValidationError") {
      return res.status(400).json({ message: err.message });
    }
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

app.get("/api/bookings", async (req, res) => {
  try {
    const bookings = await Booking.find().populate("customerId").populate("roomId");
    res.status(200).json(bookings);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

app.get("/api/bookings/customer/:customerId", async (req, res) => {
  try {
    const bookings = await Booking.find({ customerId: req.params.customerId })
      .populate("customerId")
      .populate("roomId");
    res.status(200).json(bookings);
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({ message: "Invalid customer ID" });
    }
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

app.get("/api/bookings/:id", async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id)
      .populate("customerId")
      .populate("roomId");
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }
    res.status(200).json(booking);
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({ message: "Invalid booking ID" });
    }
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

app.put("/api/bookings/:id/cancel", async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) {
      return res.status(404).json({ message: "Booking not found" });
    }
    if (booking.bookingStatus === "Cancelled") {
      return res.status(400).json({ message: "Booking is already cancelled" });
    }
    booking.bookingStatus = "Cancelled";
    const updatedBooking = await booking.save();
    res.status(200).json(updatedBooking);
  } catch (err) {
    if (err.name === "CastError") {
      return res.status(400).json({ message: "Invalid booking ID" });
    }
    res.status(500).json({ message: "Server error", error: err.message });
  }
});


app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});