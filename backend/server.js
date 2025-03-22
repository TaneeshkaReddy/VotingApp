const express = require("express");
const mongoose = require("mongoose");
const fileUpload = require("express-fileupload");
const cors = require("cors");
const dotenv = require("dotenv");
const bcrypt = require("bcrypt");
const bodyParser = require("body-parser");
const authRoutes = require("./routes/authRoutes");
const electionRoutes = require("./routes/electionRoutes");
const faceRecognitionRoutes = require("./routes/faceRecognitionRoutes");
const multer = require("multer");
dotenv.config();

const Candidate = require("./models/Candidate");
const User = require("./models/User");
const Admin = require("./models/Admin");

const app = express();

app.use(cors({origin:"*"}));


app.use(express.json({ limit: '50mb' })); // Parse JSON payloads
app.use(express.urlencoded({ limit: '50mb', extended: true })); // Parse URL-encoded payloads
app.use(fileUpload());

app.use(multer().single("faceImage")); // Ensure multer processes file uploads

mongoose.connect(process.env.MONGO_URI)
.then(async () =>{
     console.log("MongoDB connected");
     await User.init();
})
.catch((error) => console.error("MongoDB connection error:", error));


// Route to fetch all candidates
app.get("/candidates", async (req, res) => {
  try {
      const candidates = await Candidate.find();
      res.json(candidates);
  } catch (error) {
      res.status(500).json({ error: "Error fetching candidates" });
  }
});

app.get("/users",async(req,res)=>{
  try{
    const users=await User.find();
    res.json(users);
  }catch(err){
    res.status(500).json({error:"Error fetching users"});
  }
})


app.post("/adminRegister", async (req, res) => {
  const { name, password } = req.body;

  // Validate inputs
  if (!name || !password) {
    return res.status(400).json({ error: "Admin name and password are required." });
  }

  if (password.length < 6) {
    return res.status(400).json({ error: "Password must be at least 6 characters long." });
  }

  try {
    // Check if admin already exists
    const existingAdmin = await Admin.findOne({ name: name.toLowerCase() });
    if (existingAdmin) {
      return res.status(400).json({ error: "Admin already exists." });
    }

    // Hash the password
    const hashedPass = await bcrypt.hash(password, 10);

    // Create a new admin
    const newAdmin = new Admin({
      name: name.toLowerCase(),
      password: hashedPass,
    });

    await newAdmin.save();
    res.status(201).json({ message: "Admin registered successfully." });
  } catch (error) {
    console.error("Registration error:", error);
    res.status(500).json({ error: "Server error during registration." });
  }
});

app.use("/api/auth", authRoutes);
app.use("/api/elections", electionRoutes);
app.use("/api/face", faceRecognitionRoutes);


app.listen(5000, () => {
  console.log("Server is running on port 5000");
});