// import React, { useEffect, useState } from "react";
// import axios from "axios";
// import {ethers} from "ethers";
// import VotingContractABI from "../artifacts/Voting.json";

// const contractAddress = "0x2e3223f88b3F8a04D0358eE0cD8D25Df4159d826";

// const PastElection = () => {
//     const [elections, setElections] = useState([]);
//     const [startButton,setStartButton]=useState(false);
//     const [endButton,setEndButton]=useState(true);
//     const [thewinner,setTheWinner]=useState("");
  
//     useEffect(() => {
//       const fetchData = async () => {
//         const electionlist = await axios.get("http://localhost:5000/api/elections/electionlist");
       
//         setElections(electionlist.data);
//       };
//       fetchData();
//     }, []);

    

//     const handleStartElection = async (electionId) => {
//       try {
//           const response = await axios.put(`http://localhost:5000/api/elections/${electionId}/start-election`, {
//               start: true  // Update the start field
//           });
  
//           if (response.status === 200) {
//               setStartButton(true);  // Disable the Start button
//               setEndButton(false);     // Enable the End button
//               console.log("Election started successfully.");
//           } else {
//               console.error("Failed to start the election.");
//           }
//       } catch (error) {
//           console.error("Error starting election:", error.response ? error.response.data : error.message);
//       }
//   };
  


//   const handleEndElection = async (electionId) => {
//     try {
//         // Step 1: End Election in the Backend (MongoDB)
//         const response = await axios.put(`http://localhost:5000/api/elections/${electionId}/end-election`, {
//             end: true  // Mark the election as ended in the database
//         });

//         if (response.status !== 200) {
//             console.error("Failed to end the election in the database.");
//             return;
//         }

//         console.log("Election ended successfully in the database.");

//         // Step 2: Interact with the Smart Contract to End Voting
//         if (!window.ethereum) {
//             console.error("Ethereum provider not found. Please install MetaMask.");
//             return;
//         }

//         await window.ethereum.request({ method: 'eth_requestAccounts' });

//         // Initialize provider & signer
//         const provider = new ethers.providers.Web3Provider(window.ethereum);
//         const signer = provider.getSigner();

//         // Ensure contract address and ABI are defined
//         if (!contractAddress || !VotingContractABI) {
//             console.error("Smart contract configuration is missing.");
//             return;
//         }

//         // Initialize contract with signer
//         const votingContract = new ethers.Contract(contractAddress, VotingContractABI.abi, signer);

//         // ✅ Step 2.1: Ensure only the admin can end the election
//         let adminAddress, userAddress;
//         try {
//             adminAddress = await votingContract.admin();
//             userAddress = await signer.getAddress();

//             if (userAddress.toLowerCase() !== adminAddress.toLowerCase()) {
//                 console.error("Only the admin can end the election.");
//                 return; // Stop execution if not admin
//             }
//         } catch (error) {
//             console.error("Failed to verify admin:", error);
//             return;
//         }

//         // Step 3: End Voting on the Blockchain
//         try {
//             const tx = await votingContract.endVoting();
//             await tx.wait();  // Wait for the transaction to be mined
//             console.log("Voting ended successfully on the blockchain.");
//         } catch (error) {
//             console.error("Failed to end voting on the blockchain:", error);
//             return;
//         }

//         // Step 4: Fetch the Winner from the Smart Contract
//        var winnerName;
//         try {
//             winnerName = await votingContract.getWinner();
//             setTheWinner(winnerName);
//             console.log("Winner fetched from blockchain:", winnerName);
//         } catch (error) {
//             console.error("Error fetching winner from blockchain:", error);
//             return;
//         }
        

//         // Step 5: Update the Election Document in MongoDB
//         try {
//             const updateResponse = await axios.put(`http://localhost:5000/api/elections/${electionId}/add-winner`, {
//                 winner: thewinner,
//                 ongoing: false
//             });
            

//             if (updateResponse.status === 200) {
//                 console.log("Election updated with winner in the database.");

//                 // Step 6: Update Local State
//                 setElections((prevElections) => 
//                     prevElections.map((election) =>
//                         election._id === electionId 
//                             ? { ...election, end: true, winner: winnerName, ongoing: false }
//                             : election
//                     )
//                 );
//             } else {
//                 console.error("Failed to update the election with the winner.");
//             }
//         } catch (error) {
//             console.error("Error updating election in the database:", error.response ? error.response.data : error.message);
//         }
//     } catch (error) {
//         console.error("Error ending election:", error.response ? error.response.data : error.message);
//     }
// };






//     return (
//       <div>
//   <h1>Past Elections:</h1>

//   <table border="2">
//     <thead>
//       <tr>
//         <th>Election Name</th>
//         <th>Start Date</th>
//         <th>End Date</th>
//         <th>Candidates</th> {/* Added Candidates Column */}
//         <th>Start Election</th>
//         <th>End Election</th>
//         <th>Ongoing Status</th> {/* Added Ongoing Status Column */}
//         <th>Winner</th>
//       </tr>
//     </thead>
//     <tbody>
//       {elections.map((election) => (
//         <tr key={election._id}>
//           <td>{election.name}</td>
//           <td>{new Date(election.startDate).toLocaleDateString()}</td>
//           <td>{new Date(election.endDate).toLocaleDateString()}</td>
          
//           {/* Display Candidates */}
//           <td>
//             <ul>
//               {election.candidates.map((candidate, index) => (
//                 <li key={index}>{candidate}</li>
//               ))}
//             </ul>
//           </td>

//           {/* Start Election Button */}
//           <td>
//             <button 
//               onClick={() => handleStartElection(election._id)} 
//               disabled={election.start}
//             >
//               {election.start ? "Started" : "Start"}
//             </button>
//           </td>

//           {/* End Election Button */}
//           <td>
//             <button 
//               onClick={() => handleEndElection(election._id)} 
//               disabled={election.end}
//             >
//               {election.end ? "Ended" : "End"}
//             </button>
//           </td>

//           {/* Ongoing Status Button */}
//           <td>
//             <button
//               style={{
//                 backgroundColor: election.ongoing ? 'green' : 'gray',
//                 color: 'white',
//                 cursor: 'default',
//               }}
//               disabled
//             >
//               {election.ongoing ? "Ongoing" : "Not Ongoing"}
//             </button>
//           </td>

//           {/* Winner */}
//           <td>{election.winner ? election.winner : "TBD"}</td>
//         </tr>
//       ))}
//     </tbody>
//   </table>
// </div>

//     );
    
//   };

  

// export default PastElection;

import React, { useEffect, useState } from "react";
import axios from "axios";
import { ethers } from "ethers";
import VotingContractABI from "../artifacts/Voting.json";

const PastElection = () => {
    const [elections, setElections] = useState([]);
    const [startButton, setStartButton] = useState(false);
    const [endButton, setEndButton] = useState(true);
    const [thewinner, setTheWinner] = useState("");
    const [contractAddress, setContractAddress] = useState(""); // Store contract address dynamically
  
    useEffect(() => {
        const fetchData = async () => {
            const electionlist = await axios.get("http://localhost:5000/api/elections/electionlist");
            setElections(electionlist.data);
        };
        fetchData();
    }, []);

    // Function to fetch contract address from backend
    // const fetchContractAddress = async (electionId) => {
    //         try {
    //             const response = await axios.get(`http://localhost:5000/api/elections/${electionId}/get-contract-address`);
    //             setContractAddress(response.data.contractAddress);
    //         } catch (error) {
    //             console.error("Error fetching contract address:", error);
    //         }
    //     };

    const fetchContractAddress = async (electionId) => {
        if (!electionId) {
            console.error("Election ID is missing when fetching contract address.");
            return null;
        }
        try {
            const response = await axios.get(`http://localhost:5000/api/elections/${electionId}/get-contract-address`);
            
            if (response.status !== 200 || !response.data.contractAddress) {
                console.error("Failed to fetch contract address.");
                return null;
            }
    
            console.log("Fetched Contract Address:", response.data.contractAddress);
            setContractAddress(response.data.contractAddress); // Update state
            return response.data.contractAddress; // Return contract address for immediate use
        } catch (error) {
            console.error("Error fetching contract address:", error);
            return null;
        }
    };
    

    const handleStartElection = async (electionId) => {
        try {
            const response = await axios.put(`http://localhost:5000/api/elections/${electionId}/start-election`, {
                start: true  // Update the start field
            });

            if (response.status === 200) {
                setStartButton(true);  // Disable the Start button
                setEndButton(false);    // Enable the End button
                console.log("Election started successfully.");

                // Fetch contract address AFTER election starts successfully
                await fetchContractAddress(electionId);
            } else {
                console.error("Failed to start the election.");
            }
        } catch (error) {
            console.error("Error starting election:", error.response ? error.response.data : error.message);
        }
    };

    // const handleEndElection = async (electionId) => {
    //     try {
    //         // Step 1: End Election in the Backend (MongoDB)
    //         const response = await axios.put(`http://localhost:5000/api/elections/${electionId}/end-election`, {
    //             end: true  // Mark the election as ended in the database
    //         });

    //         if (response.status !== 200) {
    //             console.error("Failed to end the election in the database.");
    //             return;
    //         }

    //         console.log("Election ended successfully in the database.");

    //         // Step 2: Interact with the Smart Contract to End Voting
    //         if (!window.ethereum) {
    //             console.error("Ethereum provider not found. Please install MetaMask.");
    //             return;
    //         }

    //         await window.ethereum.request({ method: 'eth_requestAccounts' });

    //         // Initialize provider & signer
    //         const provider = new ethers.providers.Web3Provider(window.ethereum);
    //         const signer = provider.getSigner();

    //         // Ensure contract address is fetched
    //         if (!contractAddress) {
    //             console.error("Contract address not set. Fetching it now...");
    //             await fetchContractAddress(electionId);
    //         }

    //         // Ensure contract address and ABI are defined
    //         if (!contractAddress || !VotingContractABI) {
    //             console.error("Smart contract configuration is missing.");
    //             return;
    //         }

    //         // Initialize contract with signer
    //         const votingContract = new ethers.Contract(contractAddress, VotingContractABI.abi, signer);

    //         // ✅ Step 2.1: Ensure only the admin can end the election
    //         let adminAddress, userAddress;
    //         try {
    //             adminAddress = await votingContract.admin();
    //             userAddress = await signer.getAddress();

    //             if (userAddress.toLowerCase() !== adminAddress.toLowerCase()) {
    //                 console.error("Only the admin can end the election.");
    //                 return; // Stop execution if not admin
    //             }
    //         } catch (error) {
    //             console.error("Failed to verify admin:", error);
    //             return;
    //         }

    //         // Step 3: End Voting on the Blockchain
    //         try {
    //             const tx = await votingContract.endVoting();
    //             await tx.wait();  // Wait for the transaction to be mined
    //             console.log("Voting ended successfully on the blockchain.");
    //         } catch (error) {
    //             console.error("Failed to end voting on the blockchain:", error);
    //             return;
    //         }

    //         // Step 4: Fetch the Winner from the Smart Contract
    //         var winnerName;
    //         try {
    //             winnerName = await votingContract.getWinner();
    //             setTheWinner(winnerName);
    //             console.log("Winner fetched from blockchain:", winnerName);
    //         } catch (error) {
    //             console.error("Error fetching winner from blockchain:", error);
    //             return;
    //         }

    //         // Step 5: Update the Election Document in MongoDB
    //         var updateResponse;
    //         try {
    //             updateResponse = await axios.put(`http://localhost:5000/api/elections/${electionId}/add-winner`, {
    //                 winner: winnerName,
    //                 ongoing: false
    //             });

    //             if (updateResponse.status === 200) {
    //                 console.log("Election updated with winner in the database.");

    //                 // Step 6: Update Local State
    //                 setElections((prevElections) =>
    //                     prevElections.map((election) =>
    //                         election._id === electionId
    //                             ? { ...election, end: true, winner: winnerName, ongoing: false }
    //                             : election
    //                     )
    //                 );
    //             } else {
    //                 console.error("Failed to update the election with the winner.");
    //             }
    //         } catch (error) {
    //             console.error("Error updating election in the database:", error.response ? error.response.data : error.message);
    //         }
    //     } catch (error) {
    //         console.error("Error ending election:", error.response ? error.response.data : error.message);
    //     }
    // };

    const handleEndElection = async (electionId) => {
        try {
            // Step 1: Interact with the Smart Contract to End Voting
            if (!window.ethereum) {
                console.error("Ethereum provider not found. Please install MetaMask.");
                return;
            }
    
            await window.ethereum.request({ method: 'eth_requestAccounts' });
    
            // Initialize provider & signer
            const provider = new ethers.providers.Web3Provider(window.ethereum);
            const signer = provider.getSigner();
    
            // Ensure contract address is fetched
           
                
                const fetchedAddress = await fetchContractAddress(electionId);
                
                 if (!fetchedAddress) {
                        console.error("Failed to fetch contract address.");
                        return;
                  } 
    
                 console.log(`Fetched address:${fetchedAddress}`);
                 setContractAddress(fetchedAddress)
                 console.log(`Contract address:${contractAddress}`);
            
    
            // Ensure contract address and ABI are defined
            if (!fetchedAddress) {
                console.error("Smart contract configuration is missing.");
                return;
            }
    
            // Initialize contract with signer
            const votingContract = new ethers.Contract(fetchedAddress, VotingContractABI.abi, signer);
    
            // ✅ Step 2.1: Ensure only the admin can end the election
            let adminAddress, userAddress;
            try {
                adminAddress = await votingContract.admin();
                userAddress = await signer.getAddress();
    
                if (userAddress.toLowerCase() !== adminAddress.toLowerCase()) {
                    console.error("Only the admin can end the election.");
                    return; // Stop execution if not admin
                }
            } catch (error) {
                console.error("Failed to verify admin:", error);
                return;
            }
    
            // Step 3: End Voting on the Blockchain
            try {
                const tx = await votingContract.endVoting();
                await tx.wait();  // Wait for the transaction to be mined
                console.log("Voting ended successfully on the blockchain.");
            } catch (error) {
                console.error("Failed to end voting on the blockchain:", error);
                return;
            }
    
            // Step 4: Fetch the Winner from the Smart Contract
            var winnerName;
            try {
                winnerName = await votingContract.getWinner();
                setTheWinner(winnerName);
                console.log("Winner fetched from blockchain:", winnerName);
            } catch (error) {
                console.error("Error fetching winner from blockchain:", error);
                return;
            }
    
            // Step 5: Update the Election Document in MongoDB
            var updateResponse;
            try {
                updateResponse = await axios.put(`http://localhost:5000/api/elections/${electionId}/add-winner`, {
                    winner: winnerName,
                    ongoing: false
                });
    
                if (updateResponse.status === 200) {
                    console.log("Election updated with winner in the database.");
    
                    // Step 6: Update Local State
                    setElections((prevElections) =>
                        prevElections.map((election) =>
                            election._id === electionId
                                ? { ...election, end: true, winner: winnerName, ongoing: false }
                                : election
                        )
                    );
                } else {
                    console.error("Failed to update the election with the winner.");
                }
            } catch (error) {
                console.error("Error updating election in the database:", error.response ? error.response.data : error.message);
            }
    
            // ✅ Step 7: End Election in the Backend (MongoDB)
            console.log("Election ID received:", electionId);
            if (!electionId) {
                console.error("Election ID is undefined. Aborting function.");
                return;
            }
    
            const response = await axios.put(`http://localhost:5000/api/elections/${electionId}/end-election`, {
                end: true  // Mark the election as ended in the database
            });
    
            if (response.status !== 200) {
                console.error("Failed to end the election in the database.");
                return;
            }
    
            console.log("Election ended successfully in the database.");
        } catch (error) {
            console.error("Error ending election:", error.response ? error.response.data : error.message);
        }
    };
    
    




    return (
        <div>
            <h1>Past Elections:</h1>

            <table border="2">
                <thead>
                    <tr>
                        <th>Election Name</th>
                        <th>Start Date</th>
                        <th>End Date</th>
                        <th>Candidates</th>
                        <th>Start Election</th>
                        <th>End Election</th>
                        <th>Ongoing Status</th>
                        <th>Winner</th>
                    </tr>
                </thead>
                <tbody>
                    {elections.map((election) => (
                        <tr key={election._id}>
                            <td>{election.name}</td>
                            <td>{new Date(election.startDate).toLocaleDateString()}</td>
                            <td>{new Date(election.endDate).toLocaleDateString()}</td>

                            {/* Display Candidates */}
                            <td>
                                <ul>
                                    {election.candidates.map((candidate, index) => (
                                        <li key={index}>{candidate}</li>
                                    ))}
                                </ul>
                            </td>

                            {/* Start Election Button */}
                            <td>
                                <button 
                                    onClick={() => handleStartElection(election._id)} 
                                    disabled={election.start}
                                >
                                    {election.start ? "Started" : "Start"}
                                </button>
                            </td>

                            {/* End Election Button */}
                            <td>
                                <button 
                                    onClick={() => handleEndElection(election._id)} 
                                    disabled={election.end}
                                >
                                    {election.end ? "Ended" : "End"}
                                </button>
                            </td>

                            {/* Ongoing Status */}
                            <td>
                                <button
                                    style={{
                                        backgroundColor: election.ongoing ? 'green' : 'gray',
                                        color: 'white',
                                        cursor: 'default',
                                    }}
                                    disabled
                                >
                                    {election.ongoing ? "Ongoing" : "Not Ongoing"}
                                </button>
                            </td>

                            {/* Winner */}
                            <td>{election.winner ? election.winner : "TBD"}</td>
                        </tr>
                    ))}
                </tbody>
            </table>
        </div>
    );
};

export default PastElection;
