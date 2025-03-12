import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const UserRegister = () => {
  const [form, setForm] = useState({ name: "", walletAddress: "", email: "" });
  const [otp, setOtp] = useState("");
  const [otpFieldVisible, setOtpFieldVisible] = useState(false);
  const [message, setMessage] = useState("");
  const [token, setToken] = useState(""); // Store OTP token
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleOtpChange = (e) => {
    setOtp(e.target.value);
  };


  // Submit form to generate OTP
  const handleGenerateOtp = async (e) => {
    e.preventDefault();
  
    const userExists = await checkUserExists();  // Check if the candidate exists
    if (!userExists) {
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

  const checkUserExists = async () => {
    try {
      const response = await axios.post("http://localhost:5000/api/auth/check-user", {
        email: form.email,
      });
  
      // If user doesn't exist, the response status will be 200
      if (response.status === 200) {
        // user doesn't exist, so we proceed to generate OTP
        console.log("User doesn't exist. Proceeding with OTP generation.");
      }
    } catch (error) {
      // If the user exists, the response status will be 400 (or 404)
      const errorMsg = error.response?.data?.message || "Error checking user existence.";
      setMessage(errorMsg);
      // Stop further execution (Don't generate OTP if user exists)
      return false;
    }
  
    return true; // Continue if user doesn't exist
  };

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
      const registerResponse = await axios.post("http://localhost:5000/api/auth/user-register", {
        name: form.name,
        walletAddress:form.walletAddress,
        email: form.email, // Ensure email is provided in the form
       
      });
  
      if (registerResponse.status === 201) {
        // Registration successful
        setMessage(registerResponse.data.message || "Successfully registered.");
        navigate("/user-login"); // Navigate to login page after success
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
      <h2>Register</h2>
      {!otpFieldVisible ? (
        <form onSubmit={handleGenerateOtp}>
          <input
            name="name"
            placeholder="Name"
            value={form.name}
            onChange={handleChange}
          />
          <input
            name="walletAddress"
            placeholder="Wallet Address"
            value={form.walletAddress}
            onChange={handleChange}
          />
          <input
            name="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
          />
          <button type="submit">Register</button>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp}>
          <input
            name="otp"
            placeholder="Enter OTP"
            value={otp}
            onChange={handleOtpChange}
          />
          <button type="submit">Verify OTP</button>
        </form>
      )}
      <p>{message}</p>
    </div>
  );
};

export default UserRegister;
