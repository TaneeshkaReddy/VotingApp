import React from "react";
import { useNavigate } from "react-router-dom";

const CandidateDashboard = () => {
  const navigate = useNavigate();

  return (
    <div>
      <h1>Candidate Dashboard</h1>

      <form onSubmit={(e) => { e.preventDefault(); navigate("/candidate-login"); }}>
        <button type="submit">Login</button>
      </form>

      <form onSubmit={(e) => { e.preventDefault(); navigate("/candidate-register"); }}>
        <button type="submit">Register</button>
      </form>
    </div>
  );
};

export default CandidateDashboard;
