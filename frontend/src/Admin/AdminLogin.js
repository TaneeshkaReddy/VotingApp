// import React, { useState } from "react";
// import axios from "axios";
// import { useNavigate } from "react-router-dom";
// import "./AdminLogin.css";

// const AdminLogin = () => {
//   const [form, setForm] = useState({ name: "", password: "" });
//   const [message, setMessage] = useState("");
//   const navigate = useNavigate(); // Hook to handle navigation

//   const handleChange = (e) => {
//     setForm({ ...form, [e.target.name]: e.target.value });
//   };

//   const handleSubmit = async (e) => {
//     e.preventDefault();
//     try {
//       const response = await axios.post("http://localhost:5000/api/auth/admin-login", form);
//       console.log("Login response:", response.data); // Debug
//       setMessage(response.data.message || "Login successful!");
      
//       if (response.status === 200) {
//         // Store the JWT token in localStorage
//         localStorage.setItem("token", response.data.token);
//         navigate("/manage-election");
//       }
//     } catch (error) {
//       console.error("Login error:", error.response?.data); // Debug
//       setMessage(error.response?.data?.message || "Something went wrong.");
//     }
//   };
  

//   return (
//     <div>
//       <h2>Admin Login</h2>
//       <form onSubmit={handleSubmit}>
//         <div>
//           <label htmlFor="name">Name:</label>
//           <input
//             id="name"
//             name="name"
//             placeholder="Enter your name"
//             value={form.name}
//             onChange={handleChange}
//             required
//           />
//         </div>
//         <div>
//           <label htmlFor="password">Password:</label>
//           <input
//             id="password"
//             name="password"
//             type="password"
//             placeholder="Enter your password"
//             value={form.password}
//             onChange={handleChange}
//             required
//           />
//         </div>
//         <button type="submit">Login</button>
//       </form>
//       {message && <p>{message}</p>}
//     </div>
//   );
// };

// export default AdminLogin;


import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./AdminLogin.css"; // Import the CSS file

const AdminLogin = () => {
  const [form, setForm] = useState({ name: "", password: "" });
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post("http://localhost:5000/api/auth/admin-login", form);
      setMessage(response.data.message || "Login successful!");
      
      if (response.status === 200) {
        localStorage.setItem("token", response.data.token);
        navigate("/manage-election");
      }
    } catch (error) {
      setMessage(error.response?.data?.message || "Something went wrong.");
    }
  };

  return (
    <div className="admin-login-container">
      <h2 className="admin-login-title">Admin Login</h2>
      <form className="admin-login-form" onSubmit={handleSubmit}>
        <div className="form-group">
          <label htmlFor="name">Name:</label>
          <input
            id="name"
            name="name"
            placeholder="Enter your name"
            value={form.name}
            onChange={handleChange}
            required
          />
        </div>
        <div className="form-group">
          <label htmlFor="password">Password:</label>
          <input
            id="password"
            name="password"
            type="password"
            placeholder="Enter your password"
            value={form.password}
            onChange={handleChange}
            required
          />
        </div>
        <button className="admin-login-button" type="submit">Login</button>
      </form>
      {message && (
        <p className={`message ${message.includes("success") ? "success" : "error"}`}>
          {message}
        </p>
      )}
    </div>
  );
};

export default AdminLogin;