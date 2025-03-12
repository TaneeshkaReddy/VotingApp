import React, { useEffect, useState } from "react";
import axios from "axios";
import { addCandidateToBlockchain } from "../blockchainUtils"; // Import the blockchain function

const Approval = () => {
  const [voters, setVoters] = useState([]);
  const [candidates, setCandidates] = useState([]);

  useEffect(() => {
    const fetchData = async () => {
      const votersResponse = await axios.get("http://localhost:5000/api/elections/voters");
      const candidatesResponse = await axios.get("http://localhost:5000/api/elections/candidates");
      setVoters(votersResponse.data);
      setCandidates(candidatesResponse.data);
    };
    fetchData();
  }, []);

  const handleApproval = async (type, id, name) => {
    try {
      // Retrieve the token from localStorage
      const token = localStorage.getItem("token");
  
      if (!token) {
        alert("You are not authenticated. Please log in.");
        return;
      }
  
      // Make the API request with the Authorization header
      await axios.put(
        `http://localhost:5000/api/elections/${type}/${id}/approve`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`, // Include the token in the Authorization header
          },
        }
      );
  
      alert(`${type === "voters" ? "Voter" : "Candidate"} approved successfully.`);
  
      // If the type is "candidates", add the candidate to the blockchain
      if (type === "candidates") {
        const blockchainResult = await addCandidateToBlockchain(name);
        if (blockchainResult) {
          alert(`Candidate "${name}" successfully added to the blockchain.`);
        } else {
          alert(`Failed to add candidate "${name}" to the blockchain.`);
        }
      }
  
      window.location.reload(); // Refresh the page to update the list
    } catch (error) {
      console.error("Error approving:", error);
      alert("Error approving.");
    }
  };
  

  // const handleRejection = async (type, id) => {
  //   try {
  //     await axios.delete(`http://localhost:5000/api/elections/${type}/${id}/reject`);
  //     alert(`${type === "voters" ? "Voter" : "Candidate"} rejected successfully.`);
  //     window.location.reload();
  //   } catch (error) {
  //     alert("Error rejecting.");
  //   }
  // };

  const handleRejection = async (type, id, name) => {
    try {
      // Retrieve the token from localStorage
      const token = localStorage.getItem("token");
  
      if (!token) {
        alert("You are not authenticated. Please log in.");
        return;
      }
  
      // Make the API request to delete the candidate or voter
      await axios.delete(`http://localhost:5000/api/elections/${type}/${id}/reject`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
  
      alert(`${type === "candidates" ? "Candidate" : "Voter"} "${name}" rejected successfully.`);
      
      window.location.reload(); // Refresh the page to update the list
    } catch (error) {
      console.error("Error rejecting:", error);
      alert("Error rejecting.");
    }
  };
  
  return (
    <div>
      <h1>Admin Approval Panel</h1>
      <div>
        <h2>Voters</h2>
        {voters.map((voter) => (
          <div key={voter._id}>
            <p>{voter.name} ({voter.email})</p>
            <button onClick={() => handleApproval("voters", voter._id)}>Approve</button>
            <button onClick={() => handleRejection("voters", voter._id)}>Reject</button>
          </div>
        ))}
      </div>
      <div>
        <h2>Candidates</h2>
        {candidates.map((candidate) => (
          <div key={candidate._id}>
            <p>{candidate.name} ({candidate.email})</p>
            <button onClick={() => handleApproval("candidates", candidate._id, candidate.name)}>Approve</button>
            <button onClick={() => handleRejection("candidates", candidate._id)}>Reject</button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Approval;
