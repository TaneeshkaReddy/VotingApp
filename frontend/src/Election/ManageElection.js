// import React from "react";
// import { useNavigate } from "react-router-dom";

// const ManageElection = () => {
//   const navigate = useNavigate(); // Hook to navigate to other pages

//   const handleCreateElectionClick = () => {
//     navigate("/create-election"); // Navigate to the create election page
//   };

//   const handleViewPastElectionsClick = () => {
//     // Add logic to navigate to the past elections page if needed
//     navigate("/past-election");
    
//   };
//   const handleApprovals = () => {
//     // Add logic to navigate to the past elections page if needed
//     navigate("/approval");
    
//   };

//   return (
//     <div>
//       <h1>Election Management</h1>
//       <button onClick={handleCreateElectionClick}>Create Election</button>
//       <br />
//       <button onClick={handleViewPastElectionsClick}>View Elections</button>
//       <br />
//       <button onClick={handleApprovals}>Approvals</button>
//     </div>
//   );
// };

// export default ManageElection;
import React from "react";
import { useNavigate } from "react-router-dom";
import "./ManageElection.css"; // Import the CSS file

const ManageElection = () => {
  const navigate = useNavigate();

  const handleCreateElectionClick = () => {
    navigate("/create-election");
  };

  const handleViewPastElectionsClick = () => {
    navigate("/past-election");
  };

  const handleApprovals = () => {
    navigate("/approval");
  };

  return (
    <div className="manage-election-container">
      <h1 className="manage-election-title">Election Management</h1>
      
      <div className="manage-election-buttons">
        <button 
          className="election-button create-election" 
          onClick={handleCreateElectionClick}
        >
          Create Election
        </button>
        
        <button 
          className="election-button view-elections" 
          onClick={handleViewPastElectionsClick}
        >
          View Elections
        </button>
        
        <button 
          className="election-button approvals-button" 
          onClick={handleApprovals}
        >
          Approvals
        </button>
      </div>
    </div>
  );
};

export default ManageElection;