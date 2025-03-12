// 1.
// const hre = require("hardhat");
// const mongoose = require("mongoose");
// const dotenv = require("dotenv");
// dotenv.config();

// // Import the Candidate model
// const Candidate = require("../models/Candidate");

// async function fetchCandidates() {
//   try {
//     // Fetch candidates from MongoDB
//     return Candidate.find({}, "name votes");
//   } catch (error) {
//     console.error("Error fetching candidates from MongoDB:", error);
//     throw error;
//   }
// }

// async function main() {
//   try {
//     // Connect to MongoDB
//    // Replace with your actual MongoDB URI
//     await mongoose.connect(process.env.MONGO_URI, {
//       useNewUrlParser: true,
//       useUnifiedTopology: true,
//     });

//     console.log("Connected to MongoDB...");

//     // Fetch candidates
//     const candidates = await fetchCandidates();
//     if (candidates.length === 0) {
//       console.log("No candidates found in the database. Please add candidates before deploying the contract.");
//       return;
//     }

//     const candidateNames = candidates.map((c) => c.name);
//     const voteCounts = candidates.map((c) => c.votes);

//     console.log("Fetched candidates from MongoDB:", candidateNames);

//     // Deploy contract
//     const Voting = await hre.ethers.getContractFactory("Voting");
//     const voting = await Voting.deploy(candidateNames, voteCounts);

//     await voting.deployed();
//     console.log("Voting contract deployed to:", voting.address);

//     // Disconnect MongoDB
//     await mongoose.disconnect();
//     console.log("Disconnected from MongoDB.");
//   } catch (error) {
//     console.error("Error during contract deployment:", error);
//     process.exit(1);
//   }
// }

// // Execute the main function
// main()
//   .then(() => process.exit(0))
//   .catch((error) => {
//     console.error("Error in main function:", error);
//     process.exit(1);
//   });


//2.
// const hre = require("hardhat");
// const mongoose = require("mongoose");
// const dotenv = require("dotenv");
// dotenv.config();

// // Import the Candidate and Election models
// const Candidate = require("../models/Candidate");
// const Election = require("../models/Election");

// // Fetch candidates from the ongoing election in MongoDB
// async function fetchCandidates() {
//   try {
//     const ongoingElection = await Election.findOne({ ongoing: true }, "candidates");
//     if (!ongoingElection || !ongoingElection.candidates.length) {
//       throw new Error("No ongoing election with candidates found.");
//     }

//     // Check if candidates are strings or objects
//     const candidates = ongoingElection.candidates.map(candidate => {
//       if (typeof candidate === 'string') {
//         return { name: candidate, votes: 0 };  // Handle string format
//       } else if (typeof candidate === 'object' && candidate.name) {
//         return { name: candidate.name, votes: candidate.votes || 0 };  // Handle object format
//       } else {
//         return { name: "", votes: 0 };  // Handle unexpected format
//       }
//     });

//     // Validate that no names are empty
//     if (candidates.some(c => !c.name.trim())) {
//       throw new Error("One or more candidates have empty names. Please update candidate names before deploying.");
//     }

//     return candidates;
//   } catch (error) {
//     console.error("Error fetching candidates from MongoDB:", error);
//     throw error;
//   }
// }


// async function main() {
//   try {
//     // Connect to MongoDB
//     await mongoose.connect(process.env.MONGO_URI);
//     console.log("Connected to MongoDB...");

//     // Fetch candidates from MongoDB
//     const candidates = await fetchCandidates();
//     const candidateNames = candidates.map((c) => c.name);
//     const voteCounts = candidates.map((c) => c.votes);

//     if (candidates.length === 0) {
//       console.log("No candidates found in the database. Please add candidates before deploying the contract.");
//       return;
//     }

//     console.log("Fetched candidates from MongoDB:", candidateNames);

//     // Deploy the contract
//     const Voting = await hre.ethers.getContractFactory("Voting");
//     const voting = await Voting.deploy(candidateNames, voteCounts);

//     await voting.deployed();
//     console.log("Voting contract deployed to:", voting.address);

//     // Disconnect from MongoDB
//     await mongoose.disconnect();
//     console.log("Disconnected from MongoDB.");
//   } catch (error) {
//     console.error("Error during contract deployment:", error);

//     // Ensure MongoDB disconnects even on error
//     await mongoose.disconnect();
//     process.exit(1);
//   }
// }

// // Execute the main function
// main()
//   .then(() => process.exit(0))
//   .catch((error) => {
//     console.error("Error in main function:", error);
//     process.exit(1);
//   });



//3.
// const hre = require("hardhat");
// const mongoose = require("mongoose");
// const dotenv = require("dotenv");
// dotenv.config();

// // Import the Election model
// const Election = require("../models/Election");

// // Fetch candidates from the ongoing election in MongoDB
// async function fetchCandidates() {
//   try {
//     const ongoingElection = await Election.findOne({ ongoing: true }, "candidates");
//     if (!ongoingElection || !ongoingElection.candidates.length) {
//       throw new Error("No ongoing election with candidates found.");
//     }

//     // Format candidates properly
//     const candidates = ongoingElection.candidates.map((candidate) => {
//       if (typeof candidate === "string") {
//         return { name: candidate, votes: 0 }; // Handle string candidate names
//       } else if (typeof candidate === "object" && candidate.name) {
//         return { name: candidate.name, votes: candidate.votes || 0 }; // Handle object format
//       } else {
//         return { name: "", votes: 0 }; // Handle unexpected formats
//       }
//     });

//     // Check for empty candidate names
//     if (candidates.some((c) => !c.name.trim())) {
//       throw new Error("One or more candidates have empty names.");
//     }

//     return candidates;
//   } catch (error) {
//     console.error("Error fetching candidates from MongoDB:", error);
//     throw error;
//   }
// }

// async function main() {
//   try {
//     // 1. Connect to MongoDB
//     await mongoose.connect(process.env.MONGO_URI);
//     console.log("Connected to MongoDB...");

//     // 2. Fetch Candidates
//     const candidates = await fetchCandidates();
//     const candidateNames = candidates.map((c) => c.name);
//     const voteCounts = candidates.map((c) => c.votes);

//     if (candidateNames.length === 0) {
//       console.log("No candidates found in the database.");
//       process.exit(1);
//     }
//     console.log("Fetched Candidates:", candidateNames);

//     // 3. Deploy Smart Contract
//     console.log("Deploying Smart Contract...");
//     const Voting = await hre.ethers.getContractFactory("Voting");
//     const voting = await Voting.deploy(candidateNames, voteCounts);

//     await voting.deployed();
//     console.log(`Contract deployed at: ${voting.address}`); // **MATCHING FORMAT**

//     // 4. Disconnect from MongoDB before exiting
//     await mongoose.disconnect();
//     console.log("Disconnected from MongoDB.");

//     process.exit(0); // Ensure the process exits properly
//   } catch (error) {
//     console.error("Error during contract deployment:", error);
//     await mongoose.disconnect(); // Disconnect on error
//     process.exit(1);
//   }
// }

// main();


//4.const hre = require("hardhat");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
dotenv.config();

const Election = require("../models/Election");

async function fetchElectionData() {
  try {
    const ongoingElection = await Election.findOne({ ongoing: true }, "_id candidates");
    if (!ongoingElection || !ongoingElection.candidates.length) {
      throw new Error("No ongoing election with candidates found.");
    }

    const electionId = ongoingElection._id.toString(); // Convert MongoDB ObjectId to string
    const candidateNames = ongoingElection.candidates.map((c) => c.toString());
    const voteCounts = new Array(candidateNames.length).fill(0);

    return { electionId, candidateNames, voteCounts };
  } catch (error) {
    console.error("Error fetching election data:", error);
    throw error;
  }
}

async function main() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Connected to MongoDB...");

    const { electionId, candidateNames, voteCounts } = await fetchElectionData();

    if (candidateNames.length === 0) {
      console.log("No candidates found in the database.");
      process.exit(1);
    }
    console.log("Election ID:", electionId);
    console.log("Fetched Candidates:", candidateNames);

    const Voting = await hre.ethers.getContractFactory("Voting");
    const voting = await Voting.deploy(electionId, candidateNames, voteCounts);

    await voting.deployed();
    console.log(`Contract deployed at: ${voting.address}`);

    // Update MongoDB with contract address
    await Election.findByIdAndUpdate(electionId, { contract_address: voting.address });
    console.log(`Election contract address updated in MongoDB: ${voting.address}`);

    await mongoose.disconnect();
    console.log("Disconnected from MongoDB.");
    process.exit(0);
  } catch (error) {
    console.error("Error during contract deployment:", error);
    await mongoose.disconnect();
    process.exit(1);
  }
}

main();
