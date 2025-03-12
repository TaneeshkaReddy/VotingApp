import React from "react";
import { useNavigate } from "react-router-dom";

const ManageElection = () => {
  const navigate = useNavigate(); // Hook to navigate to other pages

  const handleCreateElectionClick = () => {
    navigate("/create-election"); // Navigate to the create election page
  };

  const handleViewPastElectionsClick = () => {
    // Add logic to navigate to the past elections page if needed
    navigate("/past-election");
    
  };
  const handleApprovals = () => {
    // Add logic to navigate to the past elections page if needed
    navigate("/approval");
    
  };

  return (
    <div>
      <h1>Election Management</h1>
      <button onClick={handleCreateElectionClick}>Create Election</button>
      <br />
      <button onClick={handleViewPastElectionsClick}>View Elections</button>
      <br />
      <button onClick={handleApprovals}>Approvals</button>
    </div>
  );
};

export default ManageElection;
