import React from "react";
import { useNavigate } from "react-router-dom";

const AdminDashboard = () => {
  const navigate = useNavigate();

  return (
    <div>
      <h1>Admin Dashboard</h1>

      <form onSubmit={(e) => { e.preventDefault(); navigate("/admin-login"); }}>
        <button type="submit">Login</button>
      </form>

      <form onSubmit={(e) => { e.preventDefault(); navigate("/admin-register"); }}>
        <button type="submit">Register</button>
      </form>
    </div>
  );
};

export default AdminDashboard;
