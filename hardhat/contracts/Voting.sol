// // SPDX-License-Identifier: MIT
// pragma solidity 0.8.27;

// contract Voting {
//     struct Candidate {
//         string name;
//         uint256 votes;
//     }

//     mapping(address => bool) public hasVoted; // Tracks if an address has voted
//     Candidate[] public candidates;           // List of candidates
//     address public admin;                    // Contract admin
//     bool public votingEnded;                 // Tracks if voting has ended
//     uint256 public leadingCandidateIndex;    // Public for easier access to the leading candidate

//     event CandidateAdded(string name, uint256 votes, uint256 timestamp);
//     event VoteCasted(address indexed voter, string candidateName, uint256 timestamp);
//     event VotingEnded(string winnerName, uint256 votes, uint256 timestamp);

//     constructor(string[] memory candidateNames, uint256[] memory voteCounts) {
//         require(candidateNames.length == voteCounts.length, "Mismatched input arrays");

//         admin = msg.sender; // Set the deployer as the admin

//         for (uint256 i = 0; i < candidateNames.length; i++) {
//             require(bytes(candidateNames[i]).length > 0, "Candidate name cannot be empty");
//             candidates.push(Candidate(candidateNames[i], voteCounts[i]));

//             // Track the initial leading candidate
//             if (voteCounts[i] > candidates[leadingCandidateIndex].votes) {
//                 leadingCandidateIndex = i;
//             }

//             emit CandidateAdded(candidateNames[i], voteCounts[i], block.timestamp);
//         }
//     }

//     modifier onlyAdmin() {
//         require(msg.sender == admin, "Only the admin can perform this action");
//         _;
//     }

//     modifier onlyWhenVotingActive() {
//         require(!votingEnded, "Voting has already ended");
//         _;
//     }

//     modifier onlyWhenVotingEnded() {
//         require(votingEnded, "Voting is still ongoing");
//         _;
//     }

//     /// @notice Returns the address of the admin
//     function getAdmin() external view returns (address) {
//         return admin;
//     }

//     /// @notice Allows the admin to add a new candidate before voting ends
//     function addCandidate(string memory name) external onlyAdmin onlyWhenVotingActive {
//         require(bytes(name).length > 0, "Candidate name cannot be empty");
//         candidates.push(Candidate(name, 0));
//         emit CandidateAdded(name, 0, block.timestamp);
//     }

//     /// @notice Allows a voter to vote for a specific candidate
//     function vote(uint256 candidateIndex) external onlyWhenVotingActive {
//         require(!hasVoted[msg.sender], "You have already voted!");
//         require(candidateIndex < candidates.length, "Invalid candidate index!");

//         hasVoted[msg.sender] = true;

//         // Use storage reference to optimize gas
//         Candidate storage candidate = candidates[candidateIndex];
//         candidate.votes += 1;

//         // Update the leading candidate if necessary
//         if (candidate.votes > candidates[leadingCandidateIndex].votes) {
//             leadingCandidateIndex = candidateIndex;
//         }

//         emit VoteCasted(msg.sender, candidate.name, block.timestamp);
//     }

//     /// @notice Ends the voting process (admin-only)
//     function endVoting() external onlyAdmin onlyWhenVotingActive {
//         votingEnded = true;
//         emit VotingEnded(candidates[leadingCandidateIndex].name, candidates[leadingCandidateIndex].votes, block.timestamp);
//     }

//     /// @notice Returns the winner's name (only after voting ends)
//     function getWinner() external view onlyWhenVotingEnded returns (string memory) {
//         return candidates[leadingCandidateIndex].name;
//     }

//     /// @notice Returns the list of candidates
//     function getCandidates() external view returns (Candidate[] memory) {
//         return candidates;
//     }
// }


pragma solidity 0.8.27;

contract Voting {
    struct Candidate {
        string name;
        uint256 votes;
    }

    mapping(address => bool) public hasVoted; // Tracks if an address has voted
    Candidate[] public candidates;           // List of candidates
    address public admin;                    // Contract admin
    bool public votingEnded;                 // Tracks if voting has ended
    uint256 public leadingCandidateIndex;    // Public for easier access to the leading candidate
    string public electionId;                // Stores the MongoDB _id of the election

    event CandidateAdded(string name, uint256 votes, uint256 timestamp);
    event VoteCasted(address indexed voter, string candidateName, uint256 timestamp);
    event VotingEnded(string winnerName, uint256 votes, uint256 timestamp);

    constructor(string memory _electionId, string[] memory candidateNames, uint256[] memory voteCounts) {
        require(candidateNames.length == voteCounts.length, "Mismatched input arrays");

        admin = msg.sender; // Set the deployer as the admin
        electionId = _electionId; // Store the MongoDB election ID

        for (uint256 i = 0; i < candidateNames.length; i++) {
            require(bytes(candidateNames[i]).length > 0, "Candidate name cannot be empty");
            candidates.push(Candidate(candidateNames[i], voteCounts[i]));

            // Track the initial leading candidate
            if (voteCounts[i] > candidates[leadingCandidateIndex].votes) {
                leadingCandidateIndex = i;
            }

            emit CandidateAdded(candidateNames[i], voteCounts[i], block.timestamp);
        }
    }

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only the admin can perform this action");
        _;
    }

    modifier onlyWhenVotingActive() {
        require(!votingEnded, "Voting has already ended");
        _;
    }

    modifier onlyWhenVotingEnded() {
        require(votingEnded, "Voting is still ongoing");
        _;
    }

    /// @notice Returns the election ID
    function getElectionId() external view returns (string memory) {
        return electionId;
    }

    /// @notice Returns the address of the admin
    function getAdmin() external view returns (address) {
        return admin;
    }

    /// @notice Allows the admin to add a new candidate before voting ends
    function addCandidate(string memory name) external onlyAdmin onlyWhenVotingActive {
        require(bytes(name).length > 0, "Candidate name cannot be empty");
        candidates.push(Candidate(name, 0));
        emit CandidateAdded(name, 0, block.timestamp);
    }

    /// @notice Allows a voter to vote for a specific candidate
    function vote(uint256 candidateIndex) external onlyWhenVotingActive {
        require(!hasVoted[msg.sender], "You have already voted!");
        require(candidateIndex < candidates.length, "Invalid candidate index!");

        hasVoted[msg.sender] = true;

        // Use storage reference to optimize gas
        Candidate storage candidate = candidates[candidateIndex];
        candidate.votes += 1;

        // Update the leading candidate if necessary
        if (candidate.votes > candidates[leadingCandidateIndex].votes) {
            leadingCandidateIndex = candidateIndex;
        }

        emit VoteCasted(msg.sender, candidate.name, block.timestamp);
    }

    /// @notice Ends the voting process (admin-only)
    function endVoting() external onlyAdmin onlyWhenVotingActive {
        votingEnded = true;
        emit VotingEnded(candidates[leadingCandidateIndex].name, candidates[leadingCandidateIndex].votes, block.timestamp);
    }

    /// @notice Returns the winner's name (only after voting ends)
    function getWinner() external view onlyWhenVotingEnded returns (string memory) {
        return candidates[leadingCandidateIndex].name;
    }

    /// @notice Returns the list of candidates
    function getCandidates() external view returns (Candidate[] memory) {
        return candidates;
    }
}
