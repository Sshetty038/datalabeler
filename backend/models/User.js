import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true },
    role: { type: String, enum: ["manager", "annotator"], required: true },
  },
  { timestamps: true }
);

export default mongoose.model("User", userSchema);
