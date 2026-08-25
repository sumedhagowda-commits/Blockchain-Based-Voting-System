import { useState } from "react";
import "./style.css";

function App() {
  // -----------------------------
  // ADMIN
  // -----------------------------
  const ADMIN_NAME = "Election Admin";

  // -----------------------------
  // ELECTION STATE
  // -----------------------------
  const [electionStatus, setElectionStatus] =
    useState("NOT_STARTED");

  // -----------------------------
  // CANDIDATES
  // -----------------------------
  const [candidates, setCandidates] = useState([
    {
      id: 1,
      name: "Candidate A",
      party: "Student Group A",
      votes: 0,
    },
    {
      id: 2,
      name: "Candidate B",
      party: "Student Group B",
      votes: 0,
    },
    {
      id: 3,
      name: "Candidate C",
      party: "Independent",
      votes: 0,
    },
  ]);

  // -----------------------------
  // VOTERS
  // -----------------------------
  const [voters, setVoters] = useState([
    {
      id: 1,
      address: "VOTER-A-001",
      name: "Voter A",
      hasVoted: false,
    },
    {
      id: 2,
      address: "VOTER-B-002",
      name: "Voter B",
      hasVoted: false,
    },
    {
      id: 3,
      address: "VOTER-C-003",
      name: "Voter C",
      hasVoted: false,
    },
  ]);

  // -----------------------------
  // FORM DATA
  // -----------------------------
  const [candidateName, setCandidateName] =
    useState("");

  const [candidateParty, setCandidateParty] =
    useState("");

  const [voterName, setVoterName] =
    useState("");

  const [voterAddress, setVoterAddress] =
    useState("");

  const [selectedVoter, setSelectedVoter] =
    useState("VOTER-A-001");

  // -----------------------------
  // MESSAGES
  // -----------------------------
  const [message, setMessage] = useState(
    "System ready."
  );

  const [messageType, setMessageType] =
    useState("info");

  // -----------------------------
  // AUDIT LOG
  // -----------------------------
  const [logs, setLogs] = useState([
    {
      time: new Date().toLocaleTimeString(),
      message: "Election system initialized.",
    },
  ]);

  // -----------------------------
  // HELPER
  // -----------------------------
  function addLog(text) {
    setLogs((previousLogs) => [
      {
        time: new Date().toLocaleTimeString(),
        message: text,
      },
      ...previousLogs,
    ]);
  }

  function showMessage(text, type = "info") {
    setMessage(text);
    setMessageType(type);
  }

  // -----------------------------
  // ADD CANDIDATE
  // -----------------------------
  function addCandidate() {
    if (electionStatus !== "NOT_STARTED") {
      showMessage(
        "Candidates cannot be added after the election starts.",
        "error"
      );
      return;
    }

    if (!candidateName.trim()) {
      showMessage(
        "Please enter a candidate name.",
        "error"
      );
      return;
    }

    const newCandidate = {
      id: candidates.length + 1,
      name: candidateName.trim(),
      party:
        candidateParty.trim() ||
        "Independent",
      votes: 0,
    };

    setCandidates([
      ...candidates,
      newCandidate,
    ]);

    addLog(
      `Candidate "${newCandidate.name}" was registered.`
    );

    showMessage(
      "Candidate registered successfully.",
      "success"
    );

    setCandidateName("");
    setCandidateParty("");
  }

  // -----------------------------
  // REGISTER VOTER
  // -----------------------------
  function registerVoter() {
    if (electionStatus !== "NOT_STARTED") {
      showMessage(
        "Voters cannot be registered after the election starts.",
        "error"
      );
      return;
    }

    if (!voterName.trim()) {
      showMessage(
        "Please enter the voter name.",
        "error"
      );
      return;
    }

    if (!voterAddress.trim()) {
      showMessage(
        "Please enter a dummy voter address.",
        "error"
      );
      return;
    }

    const duplicate = voters.some(
      (voter) =>
        voter.address.toLowerCase() ===
        voterAddress.trim().toLowerCase()
    );

    if (duplicate) {
      showMessage(
        "This voter is already registered.",
        "error"
      );
      return;
    }

    const newVoter = {
      id: voters.length + 1,
      name: voterName.trim(),
      address: voterAddress.trim(),
      hasVoted: false,
    };

    setVoters([
      ...voters,
      newVoter,
    ]);

    setSelectedVoter(
      newVoter.address
    );

    addLog(
      `Voter "${newVoter.name}" was registered.`
    );

    showMessage(
      "Voter registered successfully.",
      "success"
    );

    setVoterName("");
    setVoterAddress("");
  }

  // -----------------------------
  // START ELECTION
  // -----------------------------
  function startElection() {
    if (candidates.length < 2) {
      showMessage(
        "At least two candidates are required.",
        "error"
      );
      return;
    }

    if (voters.length === 0) {
      showMessage(
        "At least one voter is required.",
        "error"
      );
      return;
    }

    if (electionStatus !== "NOT_STARTED") {
      showMessage(
        "Election has already started.",
        "error"
      );
      return;
    }

    setElectionStatus("ACTIVE");

    addLog(
      "Election started. Voting is now ACTIVE."
    );

    showMessage(
      "Election started successfully.",
      "success"
    );
  }

  // -----------------------------
  // END ELECTION
  // -----------------------------
  function endElection() {
    if (electionStatus !== "ACTIVE") {
      showMessage(
        "Only an active election can be ended.",
        "error"
      );
      return;
    }

    setElectionStatus("ENDED");

    addLog(
      "Election ended. Final results are available."
    );

    showMessage(
      "Election ended successfully.",
      "success"
    );
  }

  // -----------------------------
  // CAST VOTE
  // -----------------------------
  function castVote(candidateId) {
    if (electionStatus !== "ACTIVE") {
      showMessage(
        "Voting is allowed only when the election is ACTIVE.",
        "error"
      );
      return;
    }

    const voterIndex = voters.findIndex(
      (voter) =>
        voter.address === selectedVoter
    );

    if (voterIndex === -1) {
      showMessage(
        "This voter is not registered.",
        "error"
      );
      return;
    }

    if (voters[voterIndex].hasVoted) {
      showMessage(
        "This voter has already voted. Double voting is prevented.",
        "error"
      );
      return;
    }

    setCandidates((previousCandidates) =>
      previousCandidates.map(
        (candidate) =>
          candidate.id === candidateId
            ? {
                ...candidate,
                votes:
                  candidate.votes + 1,
              }
            : candidate
      )
    );

    setVoters((previousVoters) =>
      previousVoters.map(
        (voter) =>
          voter.address === selectedVoter
            ? {
                ...voter,
                hasVoted: true,
              }
            : voter
      )
    );

    const selectedCandidate =
      candidates.find(
        (candidate) =>
          candidate.id === candidateId
      );

    addLog(
      `Vote recorded from ${selectedVoter}.`
    );

    showMessage(
      `Vote successfully recorded for ${selectedCandidate.name}.`,
      "success"
    );
  }

  // -----------------------------
  // TOTAL VOTES
  // -----------------------------
  const totalVotes = candidates.reduce(
    (total, candidate) =>
      total + candidate.votes,
    0
  );

  // -----------------------------
  // WINNER
  // -----------------------------
  function getWinner() {
    if (candidates.length === 0) {
      return null;
    }

    const highestVotes = Math.max(
      ...candidates.map(
        (candidate) => candidate.votes
      )
    );

    if (highestVotes === 0) {
      return null;
    }

    const winners = candidates.filter(
      (candidate) =>
        candidate.votes === highestVotes
    );

    if (winners.length > 1) {
      return {
        tie: true,
        candidates: winners,
      };
    }

    return {
      tie: false,
      candidate: winners[0],
    };
  }

  const winner = getWinner();

  // -----------------------------
  // RESET DEMO
  // -----------------------------
  function resetDemo() {
    setElectionStatus("NOT_STARTED");

    setCandidates([
      {
        id: 1,
        name: "Candidate A",
        party: "Student Group A",
        votes: 0,
      },
      {
        id: 2,
        name: "Candidate B",
        party: "Student Group B",
        votes: 0,
      },
      {
        id: 3,
        name: "Candidate C",
        party: "Independent",
        votes: 0,
      },
    ]);

    setVoters([
      {
        id: 1,
        address: "VOTER-A-001",
        name: "Voter A",
        hasVoted: false,
      },
      {
        id: 2,
        address: "VOTER-B-002",
        name: "Voter B",
        hasVoted: false,
      },
      {
        id: 3,
        address: "VOTER-C-003",
        name: "Voter C",
        hasVoted: false,
      },
    ]);

    setSelectedVoter("VOTER-A-001");

    setLogs([
      {
        time: new Date().toLocaleTimeString(),
        message: "Demo reset.",
      },
    ]);

    showMessage(
      "Demo has been reset.",
      "info"
    );
  }

  // -----------------------------
  // UI
  // -----------------------------
  return (
    <div className="app">

      {/* HEADER */}
      <header className="header">

        <div>
          <h1>
            Blockchain-Based Voting System
          </h1>

          <p>
            Educational Voting Prototype
          </p>
        </div>

        <div className="admin-badge">
          ADMIN
        </div>

      </header>

      <main>

        {/* DISCLAIMER */}
        <section className="disclaimer">

          <strong>
            Educational Prototype
          </strong>

          <p>
            This website is a local data simulation
            for a blockchain course project. It is
            NOT suitable for governmental or public
            elections.
          </p>

        </section>

        {/* STATUS */}
        <section className="status-card">

          <div>
            <h2>Election Status</h2>

            <span
              className={`status ${electionStatus.toLowerCase()}`}
            >
              {electionStatus}
            </span>
          </div>

          <div className="statistics">

            <div>
              <strong>
                {candidates.length}
              </strong>
              <span>
                Candidates
              </span>
            </div>

            <div>
              <strong>
                {voters.length}
              </strong>
              <span>
                Registered Voters
              </span>
            </div>

            <div>
              <strong>
                {totalVotes}
              </strong>
              <span>
                Total Votes
              </span>
            </div>

          </div>

        </section>

        {/* MESSAGE */}
        <div
          className={`message ${messageType}`}
        >
          {message}
        </div>

        {/* ADMIN DASHBOARD */}
        <section className="card">

          <div className="section-title">

            <div>
              <h2>
                Admin Dashboard
              </h2>

              <p>
                Logged in as {ADMIN_NAME}
              </p>
            </div>

          </div>

          <div className="admin-grid">

            {/* ADD CANDIDATE */}
            <div className="form-box">

              <h3>
                Register Candidate
              </h3>

              <input
                type="text"
                placeholder="Candidate name"
                value={candidateName}
                onChange={(e) =>
                  setCandidateName(
                    e.target.value
                  )
                }
              />

              <input
                type="text"
                placeholder="Party / Group"
                value={candidateParty}
                onChange={(e) =>
                  setCandidateParty(
                    e.target.value
                  )
                }
              />

              <button
                onClick={addCandidate}
                disabled={
                  electionStatus !==
                  "NOT_STARTED"
                }
              >
                + Add Candidate
              </button>

            </div>

            {/* REGISTER VOTER */}
            <div className="form-box">

              <h3>
                Register Voter
              </h3>

              <input
                type="text"
                placeholder="Voter name"
                value={voterName}
                onChange={(e) =>
                  setVoterName(
                    e.target.value
                  )
                }
              />

              <input
                type="text"
                placeholder="Dummy wallet/address"
                value={voterAddress}
                onChange={(e) =>
                  setVoterAddress(
                    e.target.value
                  )
                }
              />

              <button
                onClick={registerVoter}
                disabled={
                  electionStatus !==
                  "NOT_STARTED"
                }
              >
                + Register Voter
              </button>

            </div>

          </div>

          {/* ELECTION CONTROLS */}
          <div className="election-controls">

            <button
              className="start-button"
              onClick={startElection}
              disabled={
                electionStatus !==
                "NOT_STARTED"
              }
            >
              ▶ Start Election
            </button>

            <button
              className="end-button"
              onClick={endElection}
              disabled={
                electionStatus !==
                "ACTIVE"
              }
            >
              ■ End Election
            </button>

            <button
              className="reset-button"
              onClick={resetDemo}
            >
              ↻ Reset Demo
            </button>

          </div>

        </section>

        {/* VOTER SECTION */}
        <section className="card">

          <h2>
            Voter Dashboard
          </h2>

          <p className="section-description">
            Select a dummy registered voter to
            simulate a wallet/user.
          </p>

          <select
            value={selectedVoter}
            onChange={(e) =>
              setSelectedVoter(
                e.target.value
              )
            }
          >

            {voters.map((voter) => (
              <option
                key={voter.id}
                value={voter.address}
              >
                {voter.name} —{" "}
                {voter.address}
                {voter.hasVoted
                  ? " — ALREADY VOTED"
                  : ""}
              </option>
            ))}

          </select>

          {selectedVoter && (
            <div className="voter-status">

              <strong>
                Selected Voter:
              </strong>

              <span>
                {selectedVoter}
              </span>

              {voters.find(
                (voter) =>
                  voter.address ===
                  selectedVoter
              )?.hasVoted ? (
                <span className="already">
                  ✓ Vote Already Recorded
                </span>
              ) : (
                <span className="eligible">
                  ✓ Eligible to Vote
                </span>
              )}

            </div>
          )}

        </section>

        {/* CANDIDATES */}
        <section className="card">

          <div className="section-title">

            <div>
              <h2>
                Candidates
              </h2>

              <p>
                Vote count is automatically updated
                after each successful vote.
              </p>
            </div>

          </div>

          <div className="candidate-grid">

            {candidates.map(
              (candidate) => {

                const currentVoter =
                  voters.find(
                    (voter) =>
                      voter.address ===
                      selectedVoter
                  );

                const disabled =
                  electionStatus !==
                    "ACTIVE" ||
                  !currentVoter ||
                  currentVoter.hasVoted;

                return (
                  <div
                    className="candidate-card"
                    key={candidate.id}
                  >

                    <div className="candidate-number">
                      #{candidate.id}
                    </div>

                    <h3>
                      {candidate.name}
                    </h3>

                    <p className="party">
                      {candidate.party}
                    </p>

                    <div className="vote-count">
                      <strong>
                        {candidate.votes}
                      </strong>

                      <span>
                        Votes
                      </span>
                    </div>

                    <button
                      onClick={() =>
                        castVote(
                          candidate.id
                        )
                      }
                      disabled={disabled}
                    >
                      {currentVoter?.hasVoted
                        ? "Already Voted"
                        : electionStatus !==
                          "ACTIVE"
                        ? "Voting Closed"
                        : "Cast Vote"}
                    </button>

                  </div>
                );
              }
            )}

          </div>

        </section>

        {/* RESULTS */}
        <section className="card">

          <h2>
            Results
          </h2>

          {electionStatus !== "ENDED" ? (
            <div className="locked-results">

              <div className="lock-icon">
                🔒
              </div>

              <h3>
                Final Results Locked
              </h3>

              <p>
                End the election to officially
                display the final winner.
              </p>

              <div className="live-count">
                Current Total Votes:
                <strong>
                  {" "}{totalVotes}
                </strong>
              </div>

            </div>
          ) : (
            <div>

              <div className="result-list">

                {candidates
                  .sort(
                    (a, b) =>
                      b.votes - a.votes
                  )
                  .map((candidate) => (

                    <div
                      className="result-item"
                      key={candidate.id}
                    >

                      <div>
                        <strong>
                          {candidate.name}
                        </strong>

                        <span>
                          {candidate.party}
                        </span>
                      </div>

                      <strong>
                        {candidate.votes}
                      </strong>

                    </div>

                  ))}

              </div>

              <div className="winner-box">

                {winner?.tie ? (
                  <>
                    <h3>
                      🤝 Election Result: Tie
                    </h3>

                    <p>
                      The following candidates
                      received the highest vote count:
                    </p>

                    {winner.candidates.map(
                      (candidate) => (
                        <strong
                          key={candidate.id}
                        >
                          {candidate.name} —{" "}
                          {candidate.votes} votes
                        </strong>
                      )
                    )}
                  </>
                ) : winner ? (
                  <>
                    <h3>
                      🏆 Winner
                    </h3>

                    <div className="winner-name">
                      {winner.candidate.name}
                    </div>

                    <p>
                      {winner.candidate.votes} votes
                    </p>
                  </>
                ) : (
                  <>
                    <h3>
                      No Votes Cast
                    </h3>

                    <p>
                      There is no winner because
                      no votes were recorded.
                    </p>
                  </>
                )}

              </div>

              <div className="total-result">
                Total Votes:
                <strong>
                  {" "}{totalVotes}
                </strong>
              </div>

            </div>
          )}

        </section>

        {/* REGISTERED VOTERS */}
        <section className="card">

          <h2>
            Registered Voters
          </h2>

          <div className="voter-table">

            <div className="table-header">
              <span>Name</span>
              <span>Dummy Address</span>
              <span>Status</span>
            </div>

            {voters.map((voter) => (

              <div
                className="table-row"
                key={voter.id}
              >

                <span>
                  {voter.name}
                </span>

                <span>
                  {voter.address}
                </span>

                <span>
                  {voter.hasVoted ? (
                    <b className="already">
                      Voted
                    </b>
                  ) : (
                    <b className="eligible">
                      Eligible
                    </b>
                  )}
                </span>

              </div>

            ))}

          </div>

        </section>

        {/* AUDIT LOG */}
        <section className="card">

          <h2>
            Activity / Audit Log
          </h2>

          <p className="section-description">
            This simulated log demonstrates the
            type of auditable activity a blockchain
            application can record.
          </p>

          <div className="logs">

            {logs.map(
              (log, index) => (

                <div
                  className="log"
                  key={index}
                >

                  <span>
                    {log.time}
                  </span>

                  <p>
                    {log.message}
                  </p>

                </div>

              )
            )}

          </div>

        </section>

      </main>

      <footer>

        <strong>
          Blockchain-Based Voting System
        </strong>

        <p>
          Educational prototype only. This
          simulation does not provide ballot
          secrecy, real-world identity verification,
          coercion resistance, or governmental
          election security.
        </p>

      </footer>

    </div>
  );
}

export default App;