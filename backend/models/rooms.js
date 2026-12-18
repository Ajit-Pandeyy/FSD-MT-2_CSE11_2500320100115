import mongoose from "mongoose";

const roomSchema = new mongoose.Schema(
  {
    roomNumber: {
      type: Number,
      required: [true, "Room number is required"],
      unique: true,
    },
    roomType: {
      type: String,
      enum: ["Single", "Double", "Deluxe"],
      required: [true, "Room type is required"],
      trim: true,
    },
    pricePerNight: {
      type: Number,
      required: [true, "Price per night is required"],
      min: [0, "Price per night cannot be negative"],
    },
    capacity: {
      type: Number,
      required: [true, "Capacity is required"],
      min: [1, "Capacity must be at least 1"],
    },
    amenities: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ["Available", "Maintenance"],
      default: "Available",
    },
    createdAt: {
      type: Date,
      default: Date.now,
    },
  }
);

const Room = mongoose.model("Room", roomSchema);
export default Room;
