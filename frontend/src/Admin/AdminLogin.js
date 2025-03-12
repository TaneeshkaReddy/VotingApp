// import React, { useState } from "react";
// import axios from "axios";
// import { useNavigate } from "react-router-dom";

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
//       const response = await axios.post("http://localhost:5000/api/auth/adminLogin", form);
//       setMessage(response.data.message || "Login successful!");

//       // Redirect to Create Election page after successful login
//       if (response.status === 200) {
//         navigate("/manage-election");
//       }
//     } catch (error) {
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

const AdminLogin = () => {
  const [form, setForm] = useState({ name: "", password: "" });
  const [message, setMessage] = useState("");
  const navigate = useNavigate(); // Hook to handle navigation

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await axios.post("http://localhost:5000/api/auth/admin-login", form);
      console.log("Login response:", response.data); // Debug
      setMessage(response.data.message || "Login successful!");
      
      if (response.status === 200) {
        // Store the JWT token in localStorage
        localStorage.setItem("token", response.data.token);
        navigate("/manage-election");
      }
    } catch (error) {
      console.error("Login error:", error.response?.data); // Debug
      setMessage(error.response?.data?.message || "Something went wrong.");
    }
  };
  

  return (
    <div>
      <h2>Admin Login</h2>
      <form onSubmit={handleSubmit}>
        <div>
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
        <div>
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
        <button type="submit">Login</button>
      </form>
      {message && <p>{message}</p>}
    </div>
  );
};

export default AdminLogin;
