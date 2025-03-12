import React, { useState } from "react";
import axios from "axios"; // For making HTTP requests

function CandidateStatus() {
  const [message, setMessage] = useState(""); // Message for feedback


  // Function to handle button click
  const checkApprovalStatus = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        setMessage("User token is missing. Please log in again.");
        return;
      }

      const response = await axios.get("http://localhost:5000/api/auth/candidate-status", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const { approved } = response.data;

      if (approved) {
        setMessage("You have been approved by Admin and users can vote for you.");
      } else {
        setMessage("You have not been approved yet.");
      }
    } catch (error) {
      console.error("Error checking approval status:", error);
      setMessage(error.response?.data?.message || "Error checking approval status.");
    }
  };

  return (
    <div>
      <button onClick={checkApprovalStatus}>Check Approval</button>
      {message && <p>{message}</p>}
    </div>
  );
}

export default CandidateStatus;
