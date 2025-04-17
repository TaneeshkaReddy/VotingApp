// import React, { useState } from "react";
// import axios from "axios";
// import { useNavigate } from "react-router-dom";

// const CreateElection = () => {
//   const [electionData, setElectionData] = useState({
//     name: "",
//     startDate: "",
//     endDate: "",
//     candidates:"",
//   });
//   const navigate = useNavigate();

//   const handleChange = (e) => {
//     const { name, value } = e.target;
//     setElectionData({
//       ...electionData,
//       [name]: value,
//     });
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     try {
//       const token = localStorage.getItem("token");
//       if (!token) {
//         alert("User not authenticated. Please log in.");
//         return;
//       }

//       // Convert candidates string into an array
//       const formattedData = {
//         ...electionData,
//         candidates: electionData.candidates
//           .split(",")
//           .map(candidate => candidate.trim())
//           .filter(candidate => candidate.length > 0),  // Ensure no empty candidates
//         startDate: new Date(electionData.startDate),
//         endDate: new Date(electionData.endDate),
//       };

//       // Check if candidates array is empty before sending
//       if (formattedData.candidates.length === 0) {
//         alert("Please enter at least one candidate.");
//         return;
//       }

//       const response = await axios.post(
//         "http://localhost:5000/api/elections",
//         formattedData,
//         {
//           headers: {
//             Authorization: `Bearer ${token}`,
//           },
//         }
//       );

//       alert(response.data.message); // Success message
//       navigate("/approval"); // Redirect to approval page
//     } catch (error) {
//       console.error("Error creating election:", error.response?.data || error.message);
//       alert(error.response?.data?.message || "Error creating election.");
//     }
//   };


//   return (
//     <div>
//       <h1>Enter Election Information</h1>
//       <form onSubmit={handleSubmit}>
//         <div>
//           <label htmlFor="name">Election Name:</label>
//           <input
//             type="text"
//             id="name"
//             name="name"
//             placeholder="Enter election name"
//             value={electionData.name}
//             onChange={handleChange}
//             required
//           />
//         </div>
//         <div>
//           <label htmlFor="startDate">Start Date and Time:</label>
//           <input
//             type="datetime-local"
//             id="startDate"
//             name="startDate"
//             value={electionData.startDate}
//             onChange={handleChange}
//             required
//           />
//         </div>
//         <div>
//           <label htmlFor="endDate">End Date and Time:</label>
//           <input
//             type="datetime-local"
//             id="endDate"
//             name="endDate"
//             value={electionData.endDate}
//             onChange={handleChange}
//             required
//           />
//         </div>

//         <div>
//           <label htmlFor="candidates">Candidates (comma-separated):</label>
//           <input
//             type="text"
//             id="candidates"
//             name="candidates"
//             placeholder="Enter candidate names, separated by commas"
//             value={electionData.candidates}
//             onChange={handleChange}
//             required
//           />
//         </div>

//         {/* Ongoing Status Selection */}
//         <div>
//           <label htmlFor="ongoing">Is the election ongoing?</label>
//           <select
//             id="ongoing"
//             name="ongoing"
//             value={electionData.ongoing}
//             onChange={handleChange}
//             required
//           >
//             <option value="">Select status</option>
//             <option value="true">True</option>
//             <option value="false">False</option>
//           </select>
//         </div>

//         <button type="submit">Create Election</button>
//       </form>
//     </div>
//   );

// };

// export default CreateElection;

import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./CreateElection.css"; // Import the CSS file
// import { useNotification } from "../NotificationContext";
import {NotificationContext} from '../NotificationContext';
import { useContext } from "react";

const CreateElection = () => {
  // const { addNotification } = useNotification();
  const [electionData, setElectionData] = useState({
    name: "",
    startDate: "",
    endDate: "",
    candidates: "",
    ongoing: ""
  });
  const navigate = useNavigate();
  const {addNotification} = useContext(NotificationContext);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setElectionData({
      ...electionData,
      [name]: value,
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
      addNotification(`Election "${electionData.name}" scheduled from ${electionData.startDate} to ${electionData.endDate}`);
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

        {/* <div className="form-group">
          <label htmlFor="ongoing">Is the election ongoing?</label>
          <select
            id="ongoing"
            name="ongoing"
            value={electionData.ongoing}
            onChange={handleChange}
            required
          >
            <option value="">Select status</option>
            <option value="true">Yes</option>
            <option value="false">No</option>
          </select>
        </div> */}

        <button className="create-button" type="submit">
          Create Election
        </button>
      </form>
    </div>
  );
};

export default CreateElection;