import React, { useEffect, useState } from "react";

const Results = () => {
  const [elections, setElections] = useState([]);

  useEffect(() => {
    const fetchElections = async () => {
      try {
        const response = await fetch("http://localhost:5000/api/elections/electionlist"); // Adjust API endpoint
        const data = await response.json();
        setElections(data);
      } catch (error) {
        console.error("Error fetching elections:", error);
      }
    };

    fetchElections();
  }, []);

  return (
    <div>
      <h1>Election Results</h1>
      <table border="1">
        <thead>
          <tr>
            <th>Election Name</th>
            <th>Candidates</th>
            <th>Winner</th>
          </tr>
        </thead>
        <tbody>
          {elections.map((election) => (
            <tr key={election._id}>
              <td>{election.name}</td>
              <td>{election.candidates.join(", ")}</td>
              <td>{election.winner || "Not Announced"}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Results;

