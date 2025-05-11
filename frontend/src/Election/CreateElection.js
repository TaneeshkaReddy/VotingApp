import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./CreateElection.css"; // Import the CSS file

const CreateElection = () => {
  // const { addNotification } = useNotification();
  const [electionData, setElectionData] = useState({
    name: "",
    startDate: "",
    endDate: "",
    candidates: "",
    ongoing: "",
    notification: "",
  });
  const navigate = useNavigate();
  // const {addNotification} = useContext(NotificationContext);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setElectionData((prevState) => {
      const updatedData = {
        ...prevState,
        [name]: value,
      };

      // Dynamically generate the notification based on the updated data
      updatedData.notification =
        `📅 Election "${updatedData.name}" has been scheduled!
         🗓️ Voting Period: ${new Date(updatedData.startDate).toLocaleDateString('en-US', {
          month: 'long',
          day: 'numeric',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit'
        })} to ${new Date(updatedData.endDate).toLocaleDateString('en-US', {
          month: 'long',
          day: 'numeric',
          year: 'numeric',
          hour: '2-digit',
          minute: '2-digit',
          timeZoneName: 'short'
        })} `;

      return updatedData;
    });
  };


  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        alert("User not authenticated. Please log in.");
        return;
      }

      const formattedData = {
        ...electionData,
        candidates: electionData.candidates
          .split(",")
          .map(candidate => candidate.trim())
          .filter(candidate => candidate.length > 0),
        startDate: new Date(electionData.startDate),
        endDate: new Date(electionData.endDate),
      };

      if (formattedData.candidates.length === 0) {
        alert("Please enter at least one candidate.");
        return;
      }

      const response = await axios.post(
        "http://localhost:5000/api/elections",
        formattedData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert(response.data.message);
      navigate("/approval");
      // addNotification(`Election "${electionData.name}" scheduled from ${electionData.startDate} to ${electionData.endDate}`);
    } catch (error) {
      console.error("Error creating election:", error.response?.data || error.message);
      alert(error.response?.data?.message || "Error creating election.");
    }
  };

  return (
    <div className="create-election-container">
      <h1 className="create-election-title">Enter Election Information</h1>
      <form className="create-election-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="name">Election Name:</label>
          <input
            type="text"
            id="name"
            name="name"
            placeholder="Enter election name"
            value={electionData.name}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="startDate">Start Date and Time:</label>
          <input
            type="datetime-local"
            id="startDate"
            name="startDate"
            value={electionData.startDate}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="endDate">End Date and Time:</label>
          <input
            type="datetime-local"
            id="endDate"
            name="endDate"
            value={electionData.endDate}
            onChange={handleChange}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="candidates">Candidates (comma-separated):</label>
          <input
            type="text"
            id="candidates"
            name="candidates"
            placeholder="Enter candidate names, separated by commas"
            value={electionData.candidates}
            onChange={handleChange}
            required
          />
        </div>
        <button className="create-button" type="submit">
          Create Election
        </button>
      </form>
    </div>
  );
};

export default CreateElection;