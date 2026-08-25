export const CONTRACT_ADDRESS =
  "0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512";

// ABI for the VotingSystem smart contract
export const CONTRACT_ABI = [
  // Admin
  "function admin() view returns (address)",

  // Election information
  "function electionName() view returns (string)",
  "function status() view returns (uint8)",
  "function startTime() view returns (uint256)",
  "function endTime() view returns (uint256)",
  "function totalVotes() view returns (uint256)",

  // Candidate functions
  "function candidateCount() view returns (uint256)",
  "function getCandidate(uint256 candidateId) view returns (uint256 id, string name, string party, uint256 voteCount)",
  "function getAllCandidates() view returns (tuple(uint256 id, string name, string party, uint256 voteCount)[])",

  // Voter functions
  "function voters(address) view returns (bool isRegistered, bool hasVoted)",
  "function registerVoter(address voter)",
  "function addCandidate(string name, string party)",

  // Election functions
  "function startElection()",
  "function endElection()",

  // Voting
  "function vote(uint256 candidateId)",

  // Winner
  "function getWinner() view returns (uint256 candidateId, string name, uint256 voteCount, bool isTie)",

  // Events
  "event CandidateAdded(uint256 indexed candidateId, string name, string party)",
  "event VoterRegistered(address indexed voter)",
  "event ElectionStarted(uint256 startTime, uint256 endTime)",
  "event VoteRecorded(bytes32 indexed voteId)",
  "event ElectionEnded(uint256 endTime)"
];