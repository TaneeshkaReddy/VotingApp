const express = require("express");
const router = express.Router();
const { authenticate, authorizeAdmin } = require("../middlewares/authMiddleware"); // Import middlewares
const {
  createElection,
  approveVoter,
  rejectVoter,
  approveCandidate,
  rejectCandidate,
  getUnapprovedVoters,
  getUnapprovedCandidates,
  getAllElections,
  startElection,
  endElection,
  electionStatus,
  electionWinner,
  getContractAddress,
  getOngoingElection
} = require("../controllers/electionController");

// Routes with role-based access control
router.get("/voters", getUnapprovedVoters);
router.get("/candidates",getUnapprovedCandidates);
router.get("/electionlist",getAllElections);
router.get("/:id/current-status",electionStatus);
router.get("/:id/get-contract-address",getContractAddress);
router.get("/get-ongoing-election",getOngoingElection);


router.post("/", authenticate, authorizeAdmin, createElection);
router.put("/voters/:id/approve", authenticate, authorizeAdmin, approveVoter);
router.delete("/voters/:id/reject", authenticate, authorizeAdmin, rejectVoter);

router.put("/candidates/:id/approve", authenticate, authorizeAdmin, approveCandidate);
router.delete("/candidates/:id/reject", authenticate, authorizeAdmin, rejectCandidate);

router.put("/:id/start-election",startElection);
router.put("/:id/end-election",endElection);

router.put("/:id/add-winner",electionWinner);

module.exports = router;
