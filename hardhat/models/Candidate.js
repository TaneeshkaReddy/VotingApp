const mongoose = require("mongoose");

const candidateSchema = new mongoose.Schema({
    name: { type: String, required: true }, // Candidate's name
    profile: { type: String }, // Optional profile or description
    votes: { type: Number, default: 0 }, // Default vote count is 0
});

module.exports = mongoose.model("Candidate", candidateSchema);
