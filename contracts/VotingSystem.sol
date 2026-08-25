// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/// @title Blockchain-Based Voting System
/// @notice Educational voting prototype. NOT suitable for public/government elections.
contract VotingSystem {
    enum ElectionStatus {
        NOT_STARTED,
        ACTIVE,
        ENDED
    }

    struct Candidate {
        uint256 id;
        string name;
        string party;
        uint256 voteCount;
    }

    struct Voter {
        bool isRegistered;
        bool hasVoted;
    }

    address public immutable admin;
    string public electionName;
    ElectionStatus public status;
    uint256 public startTime;
    uint256 public endTime;
    uint256 public totalVotes;
    uint256 public immutable votingDuration;
    uint256 public candidateCount;

    mapping(uint256 => Candidate) private candidates;
    mapping(address => Voter) private voters;

    event CandidateAdded(uint256 indexed candidateId, string name, string party);
    event VoterRegistered(address indexed voter);
    event ElectionStarted(uint256 indexed startTime, uint256 indexed endTime);
    /// @dev Deliberately does not include candidateId. The transaction calldata still reveals
    /// the candidate on a transparent public blockchain; this event alone does not provide ballot secrecy.
    event VoteRecorded(address indexed voter);
    event ElectionEnded(uint256 indexed endTime, uint256 totalVotes);

    modifier onlyAdmin() {
        require(msg.sender == admin, "Only admin can perform this action");
        _;
    }

    modifier onlyBeforeStart() {
        require(status == ElectionStatus.NOT_STARTED, "Election has already started");
        _;
    }

    constructor(string memory electionName_, uint256 votingDuration_) {
        require(bytes(electionName_).length > 0, "Election name cannot be empty");
        require(votingDuration_ > 0, "Voting duration must be greater than zero");

        admin = msg.sender;
        electionName = electionName_;
        votingDuration = votingDuration_;
        status = ElectionStatus.NOT_STARTED;
    }

    function addCandidate(
        string calldata name,
        string calldata party
    ) external onlyAdmin onlyBeforeStart returns (uint256) {
        require(bytes(name).length > 0, "Candidate name cannot be empty");

        candidateCount++;
        candidates[candidateCount] = Candidate({
            id: candidateCount,
            name: name,
            party: party,
            voteCount: 0
        });

        emit CandidateAdded(candidateCount, name, party);
        return candidateCount;
    }

    function registerVoter(address voter) external onlyAdmin onlyBeforeStart {
        require(voter != address(0), "Invalid voter address");
        require(!voters[voter].isRegistered, "Voter already registered");

        voters[voter] = Voter({isRegistered: true, hasVoted: false});
        emit VoterRegistered(voter);
    }

    function registerMultipleVoters(address[] calldata voterList)
        external
        onlyAdmin
        onlyBeforeStart
    {
        for (uint256 i = 0; i < voterList.length; i++) {
            address voter = voterList[i];
            require(voter != address(0), "Invalid voter address");
            require(!voters[voter].isRegistered, "Voter already registered");

            voters[voter] = Voter({isRegistered: true, hasVoted: false});
            emit VoterRegistered(voter);
        }
    }

    function startElection() external onlyAdmin {
        require(status == ElectionStatus.NOT_STARTED, "Election cannot be started now");
        require(candidateCount >= 2, "At least two candidates required");

        status = ElectionStatus.ACTIVE;
        startTime = block.timestamp;
        endTime = startTime + votingDuration;

        emit ElectionStarted(startTime, endTime);
    }

    function vote(uint256 candidateId) external {
        require(status == ElectionStatus.ACTIVE, "Election is not active");
        require(block.timestamp < endTime, "Election voting period has ended");
        require(voters[msg.sender].isRegistered, "Voter is not registered");
        require(!voters[msg.sender].hasVoted, "Voter has already voted");
        require(candidateId > 0 && candidateId <= candidateCount, "Invalid candidate ID");

        candidates[candidateId].voteCount++;
        voters[msg.sender].hasVoted = true;
        totalVotes++;

        emit VoteRecorded(msg.sender);
    }

    function endElection() external onlyAdmin {
        require(status == ElectionStatus.ACTIVE, "Election is not active");

        // The admin may end the election early. Otherwise the election can be
        // ended after endTime as well. The timestamp is a maximum voting window.
        status = ElectionStatus.ENDED;
        emit ElectionEnded(block.timestamp, totalVotes);
    }

    function getCandidate(uint256 candidateId)
        external
        view
        returns (Candidate memory)
    {
        require(candidateId > 0 && candidateId <= candidateCount, "Invalid candidate ID");
        return candidates[candidateId];
    }

    function getAllCandidates() external view returns (Candidate[] memory) {
        Candidate[] memory result = new Candidate[](candidateCount);
        for (uint256 i = 0; i < candidateCount; i++) {
            result[i] = candidates[i + 1];
        }
        return result;
    }

    function getVoterStatus(address voter)
        external
        view
        returns (bool isRegistered, bool hasVoted)
    {
        return (voters[voter].isRegistered, voters[voter].hasVoted);
    }

    function getWinner()
        external
        view
        returns (
            uint256 winnerCandidateId,
            string memory winnerName,
            uint256 winningVotes,
            bool isTie
        )
    {
        require(status == ElectionStatus.ENDED, "Results available only after election ends");
        require(candidateCount > 0, "No candidates registered");

        uint256 highestVotes = 0;
        uint256 winnerId = 0;
        uint256 leaders = 0;

        for (uint256 i = 1; i <= candidateCount; i++) {
            uint256 votes = candidates[i].voteCount;

            if (votes > highestVotes) {
                highestVotes = votes;
                winnerId = i;
                leaders = 1;
            } else if (votes == highestVotes && votes > 0) {
                leaders++;
            }
        }

        // If nobody voted, there is no winner yet.
        if (highestVotes == 0) {
            return (0, "No votes", 0, false);
        }

        bool tie = leaders > 1;
        return (winnerId, candidates[winnerId].name, highestVotes, tie);
    }

    function getElectionStatus()
        external
        view
        returns (
            ElectionStatus currentStatus,
            uint256 electionStartTime,
            uint256 electionEndTime,
            uint256 votesCast
        )
    {
        return (status, startTime, endTime, totalVotes);
    }
}
