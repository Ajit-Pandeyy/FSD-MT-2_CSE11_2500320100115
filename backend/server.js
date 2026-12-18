import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import connectDB from "./db.js";
import Room from "./models/rooms.js";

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

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
