// const mongoose = require("mongoose");

// const electionSchema = new mongoose.Schema(
//   {
//     name: {
//       type: String,
//       required: true,
//       unique: true,
//     },
//     startDate: {
//       type: Date,
//       required: true,
//     },
//     endDate: {
//       type: Date,
//       required: true,
//     },
//     start: {
//       type: Boolean,
//       required: true,
//       default: false,
//     },
//     end: {
//       type: Boolean,
//       required: true,
//       default: false,
//     },
//     candidates: {
//       type: [String], // Array of candidate names
//       required: true, // Ensure candidates are provided
//     },
//     ongoing: {
//       type: Boolean,
//       required: true,
//       default: true, // Default to false, will be true when election is active
//     },
//     winner: {
//       type: [String], // Store multiple winners in case of a tie
//       default: [], // Default to an empty array instead of null
//     },
//     contract_address: {
//       type: String,
//       default: null, // Contract address will be set after deployment
//     },
//     notification: String,

//   },
//   {
//     timestamps: true
//   });

// // Create the Election model
// const Election = mongoose.model("Election", electionSchema);

// module.exports = Election;


const mongoose = require("mongoose");

const electionSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    start: { type: Boolean, default: false, required: true },
    end: { type: Boolean, default: false, required: true },
    ongoing: { type: Boolean, default: true, required: true },
    winner: { type: [String], default: [] },
    contract_address: { type: String, default: null },
    notification: String,

    candidates: [
      {
        name: { type: String, required: true },
        logoUrl: { type: String, required: true }
      }
    ]
  },
  { timestamps: true }
);

const Election = mongoose.model("Election", electionSchema);
module.exports = Election;
