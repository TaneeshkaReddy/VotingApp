import React from "react";
import { BrowserRouter as Router, Route, Routes, Navigate } from "react-router-dom";
import Home from "./Home";
import Results from "./Results";
import AdminDashboard from "./Admin/AdminDashboard";
import UserDashboard from "./User/UserDashboard";
import CandidateDashboard from "./Candidate/CandidateDashboard";
import CandidateRegister from "./Candidate/CandidateRegister";
import CandidateLogin from "./Candidate/CandidateLogin";
import CandidateStatus from "./Candidate/CandidateStatus";
import AdminLogin from "./Admin/AdminLogin";
import AdminRegister from "./Admin/AdminRegister";
import UserLogin from "./User/UserLogin";
import UserRegister from "./User/UserRegister";
import ManageElection from "./Election/ManageElection";
import CreateElection from "./Election/CreateElection";
import PastElection from "./Election/PastElection";
import Approval from "./Election/Approval";
import Voting from "./Voting";
import Approved from "./User/Approved";
<<<<<<< HEAD
import NavBar from "./NavBar";
import Notifications from "./Notifications";
import axios from 'axios';
// import './App.css'
=======
import axios from "axios";


>>>>>>> cdef97c0722c00e2a3a068832fd2fed5a53aa289
// Helper function to check authentication
const isAuthenticated = () => {
  const token = localStorage.getItem("token");
  if (!token) return false;

  try {
    const payload = JSON.parse(atob(token.split(".")[1]));
    const isExpired = payload.exp && Date.now() >= payload.exp * 1000; // Check expiration
    return !isExpired; // Token is valid if it's not expired
  } catch (error) {
    console.error("Invalid token:", error);
    return false;
  }
};


const getRole = () => {
  const token = localStorage.getItem("token");
  if (!token) return null; // Return `null` if no token is present

  try {
    const payload = JSON.parse(atob(token.split(".")[1])); // Decode payload
    console.log("Decoded role:", payload.role); // Debugging
    return payload.role || null; // Return role or `null` if not found
  } catch (error) {
    console.error("Error decoding token:", error);
    return null; // Return `null` if decoding fails
  }
};

// const ProtectedRoute = ({ children, roles, redirectPath }) => {
//   const auth = isAuthenticated(); // Check if user is authenticated
//   const role = getRole(); // Get the role of the user

//   console.log("Authentication:", auth, "Role:", role, "Allowed roles:", roles); // Debugging

//   // If user is not authenticated, redirect to login or a specified path
//   if (!auth) {
//     return <Navigate to={redirectPath} />;
//   }

//   // If user is authenticated but their role is not allowed, redirect to the redirectPath or home
//   if (roles && !roles.includes(role)) {
//     return <Navigate to={redirectPath || "/"} />;
//   }

//   // If everything is fine, render the children components
//   return children;
// };
const ProtectedRoute = ({ children, roles, redirectPath, requireApproval = false }) => {
  const auth = isAuthenticated();
  const role = getRole();
  const [isApproved, setIsApproved] = React.useState(null);
  const [loading, setLoading] = React.useState(requireApproval); // only load if approval needed

  React.useEffect(() => {
    const checkApproval = async () => {
      if (!requireApproval) return;

      try {
        const token = localStorage.getItem("token");
        const response = await axios.get("http://localhost:5000/api/auth/user-approve", {
          headers: { Authorization: `Bearer ${token}` },
        });

        setIsApproved(response.data.approved);
      } catch (error) {
        console.error("Error checking approval status:", error);
        setIsApproved(false);
      } finally {
        setLoading(false);
      }
    };

    checkApproval();
  }, [requireApproval]);

  if (!auth) return <Navigate to={redirectPath} />;
  if (roles && !roles.includes(role)) return <Navigate to={redirectPath || "/"} />;
  if (requireApproval && loading) return <p>Checking approval status...</p>;
  if (requireApproval && isApproved === false) return <Navigate to="/proceed-to-vote" />;

  return children;
};



const App = () => {
  return (
    <Router>
      <NavBar />
      {/* <NotificationProvider> */}
        <Routes>
          <Route
            path="/create-election"
            element={
              <ProtectedRoute roles={["admin"]} redirectPath="/admin-login">
                <CreateElection />
              </ProtectedRoute>
            }
          />
          <Route path="/notifications" element={<Notifications />} />
        </Routes>
      {/* </NotificationProvider> */}

      <Routes>
        {/* Public Routes */}

        <Route path="/" element={<Home />} />
        <Route path="/results" element={<Results />} />
        <Route path="/user-login" element={<UserLogin />} />
        <Route path="/user-register" element={<UserRegister />} />
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/admin-register" element={<AdminRegister />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/user" element={<UserDashboard />} />
        <Route path="/candidate" element={<CandidateDashboard />} />
        <Route path="/candidate-register" element={<CandidateRegister />} />
        <Route path="/candidate-login" element={<CandidateLogin />} />
        {/* <Route path="/candidate-status" element={<CandidateStatus />} /> */}


        {/* Protected Routes */}
        <Route
<<<<<<< HEAD
          path="/manage-election"
          element={
            <ProtectedRoute roles={["admin"]} redirectPath="/admin-login">
              <ManageElection />
            </ProtectedRoute>
          }
        />
=======
    path="/manage-election"
    element={
      <ProtectedRoute roles={["admin"]} redirectPath="/admin-login">
        <ManageElection />
      </ProtectedRoute>
    }
  />
        <Route
    path="/create-election"
    element={
      <ProtectedRoute roles={["admin"]} redirectPath="/admin-login">
        <CreateElection />
      </ProtectedRoute>
    }
  />
        <Route
    path="/past-election"
    element={
      <ProtectedRoute roles={["admin"]} redirectPath="/admin-login">
        <PastElection />
      </ProtectedRoute>
    }
  />
        <Route
    path="/approval"
    element={
      <ProtectedRoute roles={["admin"]} redirectPath="/admin-login">
        <Approval />
      </ProtectedRoute>
    }
  />
        {/* User Routes */}
  <Route
    path="/voting"
    element={
      <ProtectedRoute roles={["user"]} redirectPath="/user-login" requireApproval={true}>
        <Voting />
      </ProtectedRoute>
    }
  />
  
  <Route
    path="/proceed-to-vote"
    element={
      <ProtectedRoute roles={["user"]} redirectPath="/user-login">
        <Approved />
      </ProtectedRoute>
    }
  />
>>>>>>> cdef97c0722c00e2a3a068832fd2fed5a53aa289

        <Route
          path="/past-election"
          element={
            <ProtectedRoute roles={["admin"]} redirectPath="/admin-login">
              <PastElection />
            </ProtectedRoute>
          }
        />
        <Route
          path="/approval"
          element={
            <ProtectedRoute roles={["admin"]} redirectPath="/admin-login">
              <Approval />
            </ProtectedRoute>
          }
        />
        {/* User Routes */}
        <Route
          path="/voting"
          element={
            <ProtectedRoute roles={["user"]} redirectPath="/user-login">
              <Voting />
            </ProtectedRoute>
          }
        />

        <Route
          path="/proceed-to-vote"
          element={
            <ProtectedRoute roles={["user"]} redirectPath="/user-login">
              <Approved />
            </ProtectedRoute>
          }
        />

        <Route
          path="/candidate-status"
          element={
            <ProtectedRoute roles={["candidate"]} redirectPath="/candidate-login">
              <CandidateStatus />
            </ProtectedRoute>
          }
        />
      </Routes>
    </Router>
  );
};

export default App;