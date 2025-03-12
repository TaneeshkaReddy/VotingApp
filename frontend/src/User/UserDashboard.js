import React from "react";
import { useNavigate } from "react-router-dom";

const UserDashboard = () => {
  const navigate = useNavigate();
  return (
    <div>
      <h1>User Dashboard</h1>
      <form onSubmit={(e) => { e.preventDefault(); navigate("/user-login"); }}>
        <button type="submit">Login</button>
      </form>

      <form onSubmit={(e) => { e.preventDefault(); navigate("/user-register"); }}>
        <button type="submit">Register</button>
      </form>
    </div>
  );
};

export default UserDashboard;
