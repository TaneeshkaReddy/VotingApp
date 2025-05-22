// const mongoose = require("mongoose");
// const dotenv = require("dotenv");
// dotenv.config();

// const Election = require("../models/Election");

// async function fetchElectionData() {
//   try {
//     const ongoingElection = await Election.findOne({ ongoing: true }, "_id candidates");
//     if (!ongoingElection || !ongoingElection.candidates.length) {
//       throw new Error("No ongoing election with candidates found.");
//     }

//     const electionId = ongoingElection._id.toString(); // Convert MongoDB ObjectId to string
//     const candidateNames = ongoingElection.candidates.map((c) => c.toString());
//     const voteCounts = new Array(candidateNames.length).fill(0);

//     return { electionId, candidateNames, voteCounts };
//   } catch (error) {
//     console.error("Error fetching election data:", error);
//     throw error;
//   }
// }

// async function main() {
//   try {
//     await mongoose.connect(process.env.MONGO_URI);
//     console.log("Connected to MongoDB...");

//     const { electionId, candidateNames, voteCounts } = await fetchElectionData();

//     if (candidateNames.length === 0) {
//       console.log("No candidates found in the database.");
//       process.exit(1);
//     }
//     console.log("Election ID:", electionId);
//     console.log("Fetched Candidates:", candidateNames);

//     const Voting = await hre.ethers.getContractFactory("Voting");
//     const voting = await Voting.deploy(electionId, candidateNames, voteCounts);

//     await voting.deployed();
//     console.log(`Contract deployed at: ${voting.address}`);

//     // Update MongoDB with contract address
//     await Election.findByIdAndUpdate(electionId, { contract_address: voting.address });
//     console.log(`Election contract address updated in MongoDB: ${voting.address}`);

//     await mongoose.disconnect();
//     console.log("Disconnected from MongoDB.");
//     process.exit(0);
//   } catch (error) {
//     console.error("Error during contract deployment:", error);
//     await mongoose.disconnect();
//     process.exit(1);
//   }
// }

// main();
const mongoose = require("mongoose");
const dotenv = require("dotenv");
dotenv.config();

const Election = require("../models/Election");
const hre = require("hardhat"); // Assuming you're using Hardhat

// async function fetchElectionData() {
//   try {
//     console.log("🔍 Searching for ongoing election...");
    
//     // Select all necessary fields (remove the projection to get full document)
//     const ongoingElection = await Election.findOne({ ongoing: true });

//     if (!ongoingElection) {
//       throw new Error("No election found with ongoing: true");
//     }

//     console.log("🏛️ Found election:", {
//       id: ongoingElection._id,
//       name: ongoingElection.name,
//       candidates: ongoingElection.candidates
//     });

//     if (!ongoingElection.candidates || !Array.isArray(ongoingElection.candidates)) {
//       throw new Error("Candidates field is missing or not an array");
//     }

//     if (ongoingElection.candidates.length === 0) {
//       throw new Error("Election has no candidates");
//     }

//     const electionId = ongoingElection._id.toString();
//     const candidateNames = ongoingElection.candidates.map(c => {
//       if (!c.name) {
//         throw new Error(`Candidate missing name field: ${JSON.stringify(c)}`);
//       }
//       return c.name;
//     });
    
//     const voteCounts = new Array(candidateNames.length).fill(0);

//     return { electionId, candidateNames, voteCounts };
//   } catch (error) {
//     console.error("❌ Detailed error in fetchElectionData:", {
//       message: error.message,
//       stack: error.stack
//     });
//     throw error;
//   }
// }
async function fetchElectionData() {
  try {
    const ongoingElection = await Election.findOne({ ongoing: true }).lean();

    if (!ongoingElection) {
      throw new Error("No ongoing election found");
    }

    // Extract candidate names safely
    const candidateNames = ongoingElection.candidates.map(candidate => {
      if (!candidate?.name) {
        throw new Error(`Candidate missing name: ${JSON.stringify(candidate)}`);
      }
      return candidate.name;
    });

    if (candidateNames.length === 0) {
      throw new Error("No candidates found in election");
    }

    return {
      electionId: ongoingElection._id.toString(),
      candidateNames,
      voteCounts: new Array(candidateNames.length).fill(0)
    };

  } catch (error) {
    console.error("Error processing candidates:", error.message);
    throw error;
  }
}


async function main() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("✅ Connected to MongoDB...");

    const { electionId, candidateNames, voteCounts } = await fetchElectionData();

    if (candidateNames.length === 0) {
      console.log("❌ No candidates found in the database.");
      process.exit(1);
    }

    console.log("📥 Election ID:", electionId);
    console.log("👤 Candidates:", candidateNames);

    const Voting = await hre.ethers.getContractFactory("Voting");
    const voting = await Voting.deploy(electionId, candidateNames, voteCounts);

    await voting.deployed();
    console.log(`Contract deployed at: ${voting.address}`);

    // Update the election with the deployed contract address
    await Election.findByIdAndUpdate(electionId, { contract_address: voting.address });
    console.log(`📝 MongoDB updated with contract address: ${voting.address}`);

    await mongoose.disconnect();
    console.log("🔌 Disconnected from MongoDB.");
    process.exit(0);
  } catch (error) {
    console.error("🚨 Error during contract deployment:", error);
    await mongoose.disconnect();
    process.exit(1);
  }
}

main();
