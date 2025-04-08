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
