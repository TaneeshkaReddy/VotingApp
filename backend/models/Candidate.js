const mongoose = require("mongoose");

const candidateSchema = new mongoose.Schema(
  {
    name: { type: String, required: true }, // Name is now required once OTP is verified
    profile: { type: String }, // Optional profile or description
    email: { type: String, required: true, unique: true },
    isVerified: { type: Boolean, default: false }, // Tracks OTP verification status
    approved: { type: Boolean, default: false }, // Approval status (if needed)
  },
  { timestamps: true } // Adds createdAt and updatedAt fields
);

module.exports = mongoose.model("Candidate", candidateSchema);
