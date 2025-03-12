import React from "react";
import { Link } from "react-router-dom";

const Home = () => {
  return (
    <div style={{ textAlign: "center", marginTop: "50px" }}>
      <h1>Welcome to the Voting DApp</h1>
      <div>
        <Link to="/admin">
          <button style={{ margin: "10px", padding: "10px 20px" }}>Admin</button>
        </Link>
        <Link to="/user">
          <button style={{ margin: "10px", padding: "10px 20px" }}>User</button>
        </Link>
        {/* <Link to="/candidate">
          <button style={{ margin: "10px", padding: "10px 20px" }}>Candidate</button>
        </Link> */}
        <Link to="/results">
          <button style={{ margin: "10px", padding: "10px 20px" }}>View Results</button>
        </Link>
      </div>
    </div>
  );
};

export default Home;
