import React, { useState, useEffect } from "react";
import axios from "axios";
import { ethers } from "ethers";
import VotingContractABI from "./artifacts/Voting.json";


function Voting() {
    const [voterAddress, setVoterAddress] = useState("");
    const [candidates, setCandidates] = useState([]);
    const [selectedCandidate, setSelectedCandidate] = useState(null);
    const [message, setMessage] = useState("");
    // const [electionStarted, setElectionStarted] = useState(false);
    // const [electionEnded, setElectionEnded] = useState(false);
    const [contractAddress, setContractAddress] = useState("");
    const [electionId, setElectionId] = useState("");
    const [userWalletAddress, setUserWalletAddress] = useState("");
  


    useEffect(() => {

        const storedUserEmail = localStorage.getItem("userEmail");

        if (storedUserEmail) {
            fetchUserWalletAddress(storedUserEmail);
        } else {
            console.error("User details not found in localStorage.");
        }
        fetchOngoingElectionId(); // First fetch the election ID
    }, []); // Runs once when the component mounts
    
    useEffect(() => {
        if (electionId) {
            fetchContractAddress(); // Fetch contract address only after electionId is set
        }
    }, [electionId]); // Runs whenever electionId changes
    
    useEffect(() => {
        if (contractAddress) {
            fetchCandidates(); // Fetch candidates only after contractAddress is set
        }
    }, [contractAddress]); // Runs whenever contractAddress changes

    const fetchUserWalletAddress = async (email) => {
        try {
            const response = await axios.get(`http://localhost:5000/api/auth/get-wallet-address-by-email/${email}`);
            if (response.data.walletAddress) {
                setUserWalletAddress(response.data.walletAddress);
            } else {
                console.warn("No wallet address found for this user.");
            }
        } catch (error) {
            console.error("Error fetching wallet address:", error);
        }
    };
    

    const fetchContractAddress = async () => {
        try {
            const response = await axios.get(`http://localhost:5000/api/elections/${electionId}/get-contract-address`);
            setContractAddress(response.data.contractAddress);
        } catch (error) {
            console.error("Error fetching contract address:", error);
        }
    };

    const fetchCandidates = async () => {
        if (!contractAddress) return;
        try {
            const provider = new ethers.providers.Web3Provider(window.ethereum);
            const votingContract = new ethers.Contract(contractAddress, VotingContractABI.abi, provider);
            const candidatesList = await votingContract.getCandidates();

            const formattedCandidates = candidatesList.map(candidate => ({
                name: candidate.name,
                votes: candidate.votes.toNumber(),
            }));

            setCandidates(formattedCandidates);
        } catch (error) {
            console.error("Failed to fetch candidates", error);
        }
    };

    const fetchOngoingElectionId = async () => {
        try {
          const response = await axios.get("http://localhost:5000/api/elections/get-ongoing-election");
          setElectionId(response.data._id);
        } catch (error) {
          console.error("Error fetching ongoing election ID:", error); // Updated error message
        }
      };

      const checkElectionStatus = async () => {
        try {
            const response = await axios.get(`http://localhost:5000/api/elections/${electionId}/current-status`);
            const { start, end } = response.data;
    
            return start === true && end === false; // Return true if voting is active
        } catch (error) {
            console.error("Error fetching election status:", error);
            return false; // Assume voting is not active in case of an error
        }
    };
    
      
    const checkElectionStatusEnd = async () => {
        try {
            const response = await axios.get(`http://localhost:5000/api/elections/${electionId}/current-status`);
            const { start, end } = response.data;
    
            return start === true && end === true; // Return true if election has ended
        } catch (error) {
            console.error("Error fetching election status:", error);
            return false; // Assume election has not ended in case of an error
        }
    };

  

    // const handleVote = async (e) => {
    //     e.preventDefault();
        
    //     if (!contractAddress || selectedCandidate === null) {
    //         setMessage("Please select a candidate to vote!");
    //         return;
    //     }
    
    //     // Check if the election has started and not ended
    //     const isVotingActive = await checkElectionStatus();
    //     if (!isVotingActive) {
    //         setMessage("Voting has not started yet or has already ended.");
    //         return;
    //     }
    
    //     try {
    //         await window.ethereum.request({ method: "eth_requestAccounts" });
    
    //         const provider = new ethers.providers.Web3Provider(window.ethereum);
    //         const signer = provider.getSigner();
    //         const votingContract = new ethers.Contract(contractAddress, VotingContractABI.abi, signer);
    
    //         const tx = await votingContract.vote(selectedCandidate);
    //         setMessage("Transaction sent. Waiting for confirmation...");
    
    //         await tx.wait();
    //         setMessage(`Vote cast successfully for ${candidates[selectedCandidate].name}!`);
    //     } catch (error) {
    //         console.error("Transaction failed", error);
    //         setMessage("Transaction failed: " + error.message);
    //     }
    // };
    const handleVote = async (e) => {
        e.preventDefault();
        
        if (!contractAddress || selectedCandidate === null) {
            setMessage("Please select a candidate to vote!");
            return;
        }
    
        // Check if the election has started and not ended
        const isVotingActive = await checkElectionStatus();
        if (!isVotingActive) {
            setMessage("Voting has not started yet or has already ended.");
            return;
        }
    
        try {
            // Request the currently connected wallet
            const accounts = await window.ethereum.request({ method: "eth_requestAccounts" });
            const detectedWalletAddress = accounts[0];
    
            if (!userWalletAddress) {
                setMessage("Error: No wallet address found for the user.");
                return;
            }
    
            // Compare detected wallet address with user's registered wallet address
            if (detectedWalletAddress.toLowerCase() !== userWalletAddress.toLowerCase()) {
                setMessage("Please switch to the user's registered wallet.");
                return;
            }
    
            const provider = new ethers.providers.Web3Provider(window.ethereum);
            const signer = provider.getSigner();
            const votingContract = new ethers.Contract(contractAddress, VotingContractABI.abi, signer);
    
            const tx = await votingContract.vote(selectedCandidate);
            setMessage("Transaction sent. Waiting for confirmation...");
    
            await tx.wait();
            setMessage(`Vote cast successfully for ${candidates[selectedCandidate].name}!`);
        } catch (error) {
            console.error("Transaction failed", error);
            setMessage("Transaction failed: " + error.message);
        }
    };
    
    

    return (
        <div style={{ padding: "20px" }}>
            <h1>Voting Application</h1>

            <form onSubmit={handleVote}>
                <label>
                    <p>Enter Voter's Wallet Address (optional):</p>
                    <input
                        type="text"
                        value={voterAddress}
                        onChange={(e) => setVoterAddress(e.target.value)}
                        placeholder="Enter voter's wallet address"
                        style={{ width: "300px", padding: "10px" }}
                    />
                </label>

                <h2>Select a Candidate:</h2>
                {candidates.length > 0 ? (
                    candidates.map((candidate, index) => (
                        <label key={index} style={{ display: "block", margin: "10px 0" }}>
                            <input
                                type="radio"
                                name="candidate"
                                value={index}
                                onChange={() => setSelectedCandidate(index)}
                            />
                            {candidate.name}
                        </label>
                    ))
                ) : (
                    <p>Loading candidates...</p>
                )}

                <button
                    type="submit"
                    style={{ marginTop: "20px", padding: "10px 20px" }}
                >
                    VOTE
                </button>
            </form>
            <p>{message}</p>

            <hr />

        
        </div>
    );
}

export default Voting;
