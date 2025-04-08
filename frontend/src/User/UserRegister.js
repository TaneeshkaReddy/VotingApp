import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const UserRegister = () => {
  const [form, setForm] = useState({ name: "", walletAddress: "", email: "" });
  const [errors, setErrors] = useState({
    email: '',
    // add other fields if needed
  });
  const [otp, setOtp] = useState("");
  const [otpFieldVisible, setOtpFieldVisible] = useState(false);
  const [message, setMessage] = useState("");
  const [token, setToken] = useState(""); // Store OTP token
  const navigate = useNavigate();
  

  const [webcams, setWebcams] = useState([]);
  const [selectedWebcam, setSelectedWebcam] = useState("");
  const [stream, setStream] = useState(null);
  const [capturedImage, setCapturedImage] = useState(null);
  const [blob, setBlob] = useState(null);
  const videoRef = useRef(null);
  const canvasRef = useRef(null);

  useEffect(() => {
    async function getWebcams() {
      const devices = await navigator.mediaDevices.enumerateDevices();
      const videoDevices = devices.filter((device) => device.kind === "videoinput");
      setWebcams(videoDevices);
      if (videoDevices.length > 0) {
        setSelectedWebcam(videoDevices[0].deviceId);
      }
    }
    getWebcams();
  }, []);

  const startWebcam = async () => {
    if (stream) {
      stream.getTracks().forEach((track) => track.stop());
    }

    try {
      const newStream = await navigator.mediaDevices.getUserMedia({
        video: { deviceId: selectedWebcam ? { exact: selectedWebcam } : undefined },
      });
      videoRef.current.srcObject = newStream;
      setStream(newStream);
    } catch (error) {
      console.error("Error accessing webcam:", error);
    }
  };


  const captureImage = () => {
    const canvas = canvasRef.current;
    const context = canvas.getContext("2d");
    context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
    const base64Image = canvas.toDataURL("image/png"); // Convert canvas image to Base64
    setCapturedImage(base64Image);
  };
  

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleOtpChange = (e) => {
    setOtp(e.target.value);
  };

  const validateEmail = (email) => {
    const re = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
    return re.test(email);
  };

  const handleGenerateOtp = async (e) => {
    e.preventDefault();
    setErrors({...errors, email: ''});
    if (!validateEmail(form.email)) {
      setErrors({...errors, email: 'Invalid email address'});
      return;
    }
    const userExists = await checkUserExists();
    if (!userExists) return;

    try {
      const response = await axios.post("http://localhost:5000/api/auth/generate-otp", {
        email: form.email,
      });

      

      setMessage(response.data.message || "OTP sent to your email.");
      setToken(response.data.token);
      setOtpFieldVisible(true);
    } catch (error) {
      setMessage(error.response?.data?.message || "Error generating OTP.");
    }
  };

  const checkUserExists = async () => {
    try {
      const response = await axios.post("http://localhost:5000/api/auth/check-user", {
        email: form.email,
        walletAddress:form.walletAddress,
      });

      if (response.status === 200) {
        console.log("User doesn't exist. Proceeding with OTP generation.");
      }
    } catch (error) {
      setMessage(error.response?.data?.message || "Error checking user existence.");
      return false;
    }
    return true;
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();

    try {
      const verifyResponse = await axios.post("http://localhost:5000/api/auth/verify-otp", {
        token,
        otp,
      });

      if (verifyResponse.status === 200) {
        setMessage("OTP verified successfully. Registering user...");
        await handleRegister(); // Wait for registration to complete
      } else {
        setMessage("OTP verification failed. Please check your OTP.");
      }
    } catch (error) {
      setMessage(error.response?.data?.message || "An error occurred during OTP verification.");
    }
  };

 
  //   try {
  //     const formData = new FormData();
  //     formData.append("name", form.name);
  //     formData.append("email", form.email);
  //     formData.append("walletAddress", form.walletAddress);

  //     // if (capturedImage) {
  //     //   const blob = await fetch(capturedImage).then((res) => res.blob());
  //       formData.append("faceImage", blob, "captured-image.png");
      

  //     // Log FormData for debugging
  //     for (let pair of formData.entries()) {
  //       console.log(pair[0], pair[1]);
  //     }

  //     const registerResponse = await axios.post("http://localhost:5000/api/auth/user-register", formData, {
  //       headers: {
  //         "Content-Type": "multipart/form-data", // Ensure proper content type
  //       },
  //     });

  //     if (registerResponse.status === 201) {
  //       setMessage(registerResponse.data.message || "Successfully registered.");
  //       navigate("/user-login"); // Redirect to login page
  //     } else {
  //       setMessage("Registration failed. Please try again.");
  //     }
  //   } catch (error) {
  //     setMessage(error.response?.data?.message || "An error occurred during registration.");
  //   }
  // };
  const handleRegister = async () => {
    try {
      // Prepare the payload
      const payload = {
        name: form.name,
        email: form.email,
        walletAddress: form.walletAddress,
        faceImage: capturedImage, // Base64-encoded image
      };
  
      // Log payload for debugging
      console.log("Payload:", payload);
  
      // Send the request
      const registerResponse = await axios.post("http://localhost:5000/api/auth/user-register", payload, {
        headers: {
          "Content-Type": "application/json", // Set content type to JSON
        },
      });
  
      if (registerResponse.status === 201) {
        setMessage(registerResponse.data.message || "Successfully registered.");
        navigate("/user-login"); // Redirect to login page
      } else {
        setMessage("Registration failed. Please try again.");
      }
    } catch (error) {
      setMessage(error.response?.data?.message || "An error occurred during registration.");
    }
  };

  // return (
  //   <div>
  //     <h2>Register</h2>
  //     {!otpFieldVisible ? (
  //       <form onSubmit={handleGenerateOtp} encType="multipart/form-data">
  //         <input name="name" placeholder="Name" value={form.name} onChange={handleChange} required />
  //         <input name="walletAddress" placeholder="Wallet Address" value={form.walletAddress} onChange={handleChange} required />
  //         <input name="email" placeholder="Email" value={form.email} onChange={handleChange} required />

  //         <select value={selectedWebcam} onChange={(e) => setSelectedWebcam(e.target.value)}>
  //           {webcams.map((webcam) => (
  //             <option key={webcam.deviceId} value={webcam.deviceId}>
  //               {webcam.label || `Camera ${webcam.deviceId}`}
  //             </option>
  //           ))}
  //         </select>

  //         <button type="button" onClick={startWebcam}>Start Webcam</button>
  //         <video ref={videoRef} autoPlay width="320" height="240"></video>
  //         <canvas ref={canvasRef} width="320" height="240" style={{ display: "none" }}></canvas>

  //         <button type="button" onClick={captureImage}>Capture Image</button>
  //         {capturedImage && <img src={capturedImage} alt="Captured" width="320" height="240" />}

  //         <button type="submit">Register</button>
  //       </form>
  //     ) : (
  //       <form onSubmit={handleVerifyOtp}>
  //         <input name="otp" placeholder="Enter OTP" value={otp} onChange={handleOtpChange} required />
  //         <button type="submit">Verify OTP</button>
  //       </form>
  //     )}
  //     <p>{message}</p>
  //   </div>
  // );
  return (
    <div>
      <h2>Register</h2>
      {!otpFieldVisible ? (
        <form onSubmit={handleGenerateOtp} encType="multipart/form-data">
          <input
            name="name"
            placeholder="Name"
            value={form.name}
            onChange={handleChange}
            required
          />
          <input
            name="walletAddress"
            placeholder="Wallet Address"
            value={form.walletAddress}
            onChange={handleChange}
            required
          />
          <input
            name="email"
            placeholder="Email"
            value={form.email}
            onChange={handleChange}
            required
            type="email"
            title="Enter a valid email address"
          />
  
          <select
            value={selectedWebcam}
            onChange={(e) => setSelectedWebcam(e.target.value)}
            required
          >
            <option value="">Select a Camera</option>
            {webcams.map((webcam) => (
              <option key={webcam.deviceId} value={webcam.deviceId}>
                {webcam.label || `Camera ${webcam.deviceId}`}
              </option>
            ))}
          </select>
  
          <button type="button" onClick={startWebcam}>Start Webcam</button>
          <video ref={videoRef} autoPlay width="320" height="240"></video>
          <canvas ref={canvasRef} width="320" height="240" style={{ display: "none" }}></canvas>
  
          <button type="button" onClick={captureImage}>Capture Image</button>
          {capturedImage && <img src={capturedImage} alt="Captured" width="320" height="240" />}
          {!capturedImage && (
            <p style={{ color: "red" }}>* Captured image is required</p>
          )}
         {errors.email && <div className="error">{errors.email}</div>}
          <button type="submit" disabled={!capturedImage}>Register</button>
        </form>
      ) : (
        <form onSubmit={handleVerifyOtp}>
          <input
            name="otp"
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

export default UserRegister;

// import React, { useState, useEffect, useRef } from "react";
// import axios from "axios";
// import { useNavigate } from "react-router-dom";
// import "./UserRegister.css"; // Import the CSS file

// const UserRegister = () => {
//   const [form, setForm] = useState({ name: "", walletAddress: "", email: "" });
//   const [otp, setOtp] = useState("");
//   const [otpFieldVisible, setOtpFieldVisible] = useState(false);
//   const [message, setMessage] = useState("");
//   const [token, setToken] = useState(""); // Store OTP token
//   const navigate = useNavigate();
  

//   const [webcams, setWebcams] = useState([]);
//   const [selectedWebcam, setSelectedWebcam] = useState("");
//   const [stream, setStream] = useState(null);
//   const [capturedImage, setCapturedImage] = useState(null);
//   const [blob, setBlob] = useState(null);
//   const videoRef = useRef(null);
//   const canvasRef = useRef(null);

//   useEffect(() => {
//     async function getWebcams() {
//       const devices = await navigator.mediaDevices.enumerateDevices();
//       const videoDevices = devices.filter((device) => device.kind === "videoinput");
//       setWebcams(videoDevices);
//       if (videoDevices.length > 0) {
//         setSelectedWebcam(videoDevices[0].deviceId);
//       }
//     }
//     getWebcams();
//   }, []);

//   const startWebcam = async () => {
//     if (stream) {
//       stream.getTracks().forEach((track) => track.stop());
//     }

//     try {
//       const newStream = await navigator.mediaDevices.getUserMedia({
//         video: { deviceId: selectedWebcam ? { exact: selectedWebcam } : undefined },
//       });
//       videoRef.current.srcObject = newStream;
//       setStream(newStream);
//     } catch (error) {
//       console.error("Error accessing webcam:", error);
//     }
//   };


//   const captureImage = () => {
//     const canvas = canvasRef.current;
//     const context = canvas.getContext("2d");
//     context.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
//     const base64Image = canvas.toDataURL("image/png"); // Convert canvas image to Base64
//     setCapturedImage(base64Image);
//   };
  

//   const handleChange = (e) => {
//     setForm({ ...form, [e.target.name]: e.target.value });
//   };

//   const handleOtpChange = (e) => {
//     setOtp(e.target.value);
//   };

//   const handleGenerateOtp = async (e) => {
//     e.preventDefault();
//     const userExists = await checkUserExists();
//     if (!userExists) return;

//     try {
//       const response = await axios.post("http://localhost:5000/api/auth/generate-otp", {
//         email: form.email,
//       });

      

//       setMessage(response.data.message || "OTP sent to your email.");
//       setToken(response.data.token);
//       setOtpFieldVisible(true);
//     } catch (error) {
//       setMessage(error.response?.data?.message || "Error generating OTP.");
//     }
//   };

//   const checkUserExists = async () => {
//     try {
//       const response = await axios.post("http://localhost:5000/api/auth/check-user", {
//         email: form.email,
//       });

//       if (response.status === 200) {
//         console.log("User doesn't exist. Proceeding with OTP generation.");
//       }
//     } catch (error) {
//       setMessage(error.response?.data?.message || "Error checking user existence.");
//       return false;
//     }
//     return true;
//   };

//   const handleVerifyOtp = async (e) => {
//     e.preventDefault();

//     try {
//       const verifyResponse = await axios.post("http://localhost:5000/api/auth/verify-otp", {
//         token,
//         otp,
//       });

//       if (verifyResponse.status === 200) {
//         setMessage("OTP verified successfully. Registering user...");
//         await handleRegister(); // Wait for registration to complete
//       } else {
//         setMessage("OTP verification failed. Please check your OTP.");
//       }
//     } catch (error) {
//       setMessage(error.response?.data?.message || "An error occurred during OTP verification.");
//     }
//   };

 
//   //   try {
//   //     const formData = new FormData();
//   //     formData.append("name", form.name);
//   //     formData.append("email", form.email);
//   //     formData.append("walletAddress", form.walletAddress);

//   //     // if (capturedImage) {
//   //     //   const blob = await fetch(capturedImage).then((res) => res.blob());
//   //       formData.append("faceImage", blob, "captured-image.png");
      

//   //     // Log FormData for debugging
//   //     for (let pair of formData.entries()) {
//   //       console.log(pair[0], pair[1]);
//   //     }

//   //     const registerResponse = await axios.post("http://localhost:5000/api/auth/user-register", formData, {
//   //       headers: {
//   //         "Content-Type": "multipart/form-data", // Ensure proper content type
//   //       },
//   //     });

//   //     if (registerResponse.status === 201) {
//   //       setMessage(registerResponse.data.message || "Successfully registered.");
//   //       navigate("/user-login"); // Redirect to login page
//   //     } else {
//   //       setMessage("Registration failed. Please try again.");
//   //     }
//   //   } catch (error) {
//   //     setMessage(error.response?.data?.message || "An error occurred during registration.");
//   //   }
//   // };
//   const handleRegister = async () => {
//     try {
//       // Prepare the payload
//       const payload = {
//         name: form.name,
//         email: form.email,
//         walletAddress: form.walletAddress,
//         faceImage: capturedImage, // Base64-encoded image
//       };
  
//       // Log payload for debugging
//       console.log("Payload:", payload);
  
//       // Send the request
//       const registerResponse = await axios.post("http://localhost:5000/api/auth/user-register", payload, {
//         headers: {
//           "Content-Type": "application/json", // Set content type to JSON
//         },
//       });
  
//       if (registerResponse.status === 201) {
//         setMessage(registerResponse.data.message || "Successfully registered.");
//         navigate("/user-login"); // Redirect to login page
//       } else {
//         setMessage("Registration failed. Please try again.");
//       }
//     } catch (error) {
//       setMessage(error.response?.data?.message || "An error occurred during registration.");
//     }
//   };


//   return (
//     <div className="user-register-container">
//       <h2 className="user-register-title">Register</h2>
      
//       {!otpFieldVisible ? (
//         <form className="user-register-form" onSubmit={handleGenerateOtp}>
//           <div className="form-group">
//             <input 
//               name="name" 
//               placeholder="Name" 
//               value={form.name} 
//               onChange={handleChange} 
//               required 
//             />
//           </div>
//           <div className="form-group">
//             <input 
//               name="walletAddress" 
//               placeholder="Wallet Address" 
//               value={form.walletAddress} 
//               onChange={handleChange} 
//               required 
//             />
//           </div>
//           <div className="form-group">
//             <input 
//               name="email" 
//               placeholder="Email" 
//               value={form.email} 
//               onChange={handleChange} 
//               required 
//             />
//           </div>

//           <div className="webcam-section">
//             <select 
//               className="webcam-select"
//               value={selectedWebcam} 
//               onChange={(e) => setSelectedWebcam(e.target.value)}
//             >
//               {webcams.map((webcam) => (
//                 <option key={webcam.deviceId} value={webcam.deviceId}>
//                   {webcam.label || `Camera ${webcam.deviceId}`}
//                 </option>
//               ))}
//             </select>

//             <button 
//               className="webcam-button" 
//               type="button" 
//               onClick={startWebcam}
//             >
//               Start Webcam
//             </button>
            
//             <div className="video-container">
//               <video ref={videoRef} autoPlay width="320" height="240"></video>
//             </div>
            
//             <canvas ref={canvasRef} width="320" height="240" style={{ display: "none" }}></canvas>

//             <button 
//               className="webcam-button" 
//               type="button" 
//               onClick={captureImage}
//             >
//               Capture Image
//             </button>
            
//             {capturedImage && (
//               <img 
//                 className="captured-image" 
//                 src={capturedImage} 
//                 alt="Captured" 
//               />
//             )}
//           </div>

//           <button className="register-button" type="submit">
//             Register
//           </button>
//         </form>
//       ) : (
//         <form className="user-register-form" onSubmit={handleVerifyOtp}>
//           <div className="form-group">
//             <input 
//               name="otp" 
//               placeholder="Enter OTP" 
//               value={otp} 
//               onChange={handleOtpChange} 
//               required 
//             />
//           </div>
//           <button className="register-button verify-button" type="submit">
//             Verify OTP
//           </button>
//         </form>
//       )}
      
//       {message && (
//         <p className={`message ${message.includes("success") ? "success" : "error"}`}>
//           {message}
//         </p>
//       )}
//     </div>
//   );
// };

// export default UserRegister;