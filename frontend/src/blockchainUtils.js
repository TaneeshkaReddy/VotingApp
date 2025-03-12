// import { ethers } from "ethers";

// // Import your contract's ABI
// import VotingContractABI from "./artifacts/Voting.json"; // Update the path if necessary

// // Replace with your deployed contract's address
// const contractAddress = "0x2e3223f88b3F8a04D0358eE0cD8D25Df4159d826";

// export const addCandidateToBlockchain = async (name) => {
//   try {
//     // Ensure MetaMask is available
//     if (!window.ethereum) {
//       throw new Error("MetaMask is not installed. Please install it to proceed.");
//     }

//     // Request user permission to connect MetaMask
//     await window.ethereum.request({ method: "eth_requestAccounts" });

//     // Create a Web3 provider connected to MetaMask
//     const provider = new ethers.providers.Web3Provider(window.ethereum);

//     // Get the signer (the currently selected account in MetaMask)
//     const signer = provider.getSigner();

//     // Instantiate the contract with the ABI, address, and signer
//     const contract = new ethers.Contract(contractAddress, VotingContractABI.abi, signer);

//     // Call the `addCandidate` function from the smart contract
//     const tx = await contract.addCandidate(name);
//     console.log("Transaction sent:", tx);

//     // Wait for the transaction to be mined
//     const receipt = await tx.wait();
//     console.log("Transaction confirmed:", receipt);

//     console.log(`Candidate "${name}" successfully added to the blockchain.`);
//     return true; // Return success
//   } catch (error) {
//     console.error("Error adding candidate to the blockchain:", error);
//     return false; // Return failure
//   }
//};


import { ethers } from "ethers";
import axios from "axios";
import VotingContractABI from "./artifacts/Voting.json"; 

export const addCandidateToBlockchain = async (name) => {
    try {
        // Fetch the contract address from the backend
        const response = await axios.get("http://localhost:5000/api/elections/get-contract-address");
        const contractAddress = response.data.contractAddress;

        if (!contractAddress) {
            throw new Error("Contract address is not available.");
        }

        if (!window.ethereum) {
            throw new Error("MetaMask is not installed. Please install it to proceed.");
        }

        await window.ethereum.request({ method: "eth_requestAccounts" });

        const provider = new ethers.providers.Web3Provider(window.ethereum);
        const signer = provider.getSigner();
        const contract = new ethers.Contract(contractAddress, VotingContractABI.abi, signer);

        const tx = await contract.addCandidate(name);
        console.log("Transaction sent:", tx);

        await tx.wait();
        console.log(`Candidate "${name}" successfully added to the blockchain.`);
        return true;
    } catch (error) {
        console.error("Error adding candidate to the blockchain:", error);
        return false;
    }
};
