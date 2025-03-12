import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const CandidateRegister = () => {
  const [form, setForm] = useState({ name: "", email: "", profile: "" });
  const [otp, setOtp] = useState("");
  const [otpFieldVisible, setOtpFieldVisible] = useState(false);
  const [message, setMessage] = useState("");
  const [token, setToken] = useState(""); // Store OTP token
  const navigate = useNavigate();

  // Handle input changes
  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleOtpChange = (e) => {
    setOtp(e.target.value);
  };

  // Submit form to generate OTP
  const handleGenerateOtp = async (e) => {
    e.preventDefault();
  
    const candidateExists = await checkCandidateExists();  // Check if the candidate exists
    if (!candidateExists) {
      // If the candidate exists, do not proceed with OTP generation
      return;
    }
  
    try {
      const response = await axios.post("http://localhost:5000/api/auth/generate-otp", {
        email: form.email,
      });
  
      setMessage(response.data.message || "OTP sent to your email.");
      setToken(response.data.token); // Save the OTP token
      setOtpFieldVisible(true); // Show the OTP input field
    } catch (error) {
      const errorMsg = error.response?.data?.message || "Error generating OTP.";
      setMessage(errorMsg);
    }
  };

  const checkCandidateExists = async () => {
    try {
      const response = await axios.post("http://localhost:5000/api/auth/check-candidate", {
        email: form.email,
      });
  
      // If candidate doesn't exist, the response status will be 200
      if (response.status === 200) {
        // Candidate doesn't exist, so we proceed to generate OTP
        console.log("Candidate doesn't exist. Proceeding with OTP generation.");
      }
    } catch (error) {
      // If the candidate exists, the response status will be 400 (or 404)
      const errorMsg = error.response?.data?.message || "Error checking candidate existence.";
      setMessage(errorMsg);
      // Stop further execution (Don't generate OTP if candidate exists)
      return false;
    }
  
    return true; // Continue if candidate doesn't exist
  };

  // Submit OTP for verification and registration
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    console.log("OTP sent to backend:", otp, "Type:", typeof otp);
  
    try {
      // First, verify the OTP
      const verifyResponse = await axios.post("http://localhost:5000/api/auth/verify-otp", {
        token,
        otp
      });
  
      if (verifyResponse.status === 200) {
        // OTP verified successfully, proceed with registration
        await handleRegister();
      } else {
        setMessage("OTP verification failed. Please check your OTP.");
      }
    } catch (error) {
      const errorMsg = error.response?.data?.message || "An error occurred during OTP verification.";
      setMessage(errorMsg);
    }
  };
  
  const handleRegister = async () => {
    try {
      // Call the candidateRegister route
      const registerResponse = await axios.post("http://localhost:5000/api/auth/candidate-register", {
        name: form.name,
        email: form.email, // Ensure email is provided in the form
        profile: form.profile,
      });
  
      if (registerResponse.status === 201) {
        // Registration successful
        setMessage(registerResponse.data.message || "Successfully registered.");
        navigate("/candidate-login"); // Navigate to login page after success
      } else {
        setMessage("Registration failed. Please try again.");
      }
    } catch (error) {
      const errorMsg = error.response?.data?.message || "An error occurred during registration.";
      setMessage(errorMsg);
    }
  };
  
  

  return (
    <div>
      <h2>Candidate Register</h2>
      {!otpFieldVisible ? (
        // Form to generate OTP
        <form onSubmit={handleGenerateOtp}>
          <input
            name="name"
            placeholder="Name"
            value={form.name}
            onChange={handleChange}
            required
          />
          <input
            name="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            required
          />
          <input
            name="profile"
            placeholder="Profile (Optional)"
            value={form.profile}
            onChange={handleChange}
          />
          <button type="submit">Submit</button>
        </form>
      ) : (
        // Form to verify OTP
        <form onSubmit={handleVerifyOtp}>
          <input
            name="otp"
            type="text"
            placeholder="Enter OTP"
            value={otp}
            onChange={handleOtpChange}
            required
          />
          <button type="submit">Verify OTP</button>
        </form>
      )}
      <p>{message}</p>
    </div>
  );
};

export default CandidateRegister;
