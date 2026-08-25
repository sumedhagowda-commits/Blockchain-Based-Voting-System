const { expect } = require("chai");
const { ethers } = require("hardhat");

const DURATION = 300;

async function deployFixture() {
  const [admin, voterA, voterB, voterC, outsider] = await ethers.getSigners();
  const VotingSystem = await ethers.getContractFactory("VotingSystem");
  const voting = await VotingSystem.deploy("Student Council Demo", DURATION);
  await voting.waitForDeployment();

  return { voting, admin, voterA, voterB, voterC, outsider };
}

async function setupElection() {
  const fixture = await deployFixture();
  const { voting, admin, voterA, voterB, voterC } = fixture;

  await voting.addCandidate("Candidate A", "Team A");
  await voting.addCandidate("Candidate B", "Team B");
  await voting.addCandidate("Candidate C", "Team C");
  await voting.registerMultipleVoters([voterA.address, voterB.address, voterC.address]);

  return fixture;
}

async function advancePastEnd() {
  await ethers.provider.send("evm_increaseTime", [DURATION + 1]);
  await ethers.provider.send("evm_mine");
}

describe("VotingSystem", function () {
  it("deploys with the deployer as admin and NOT_STARTED state", async function () {
    const { voting, admin } = await deployFixture();
    expect(await voting.admin()).to.equal(admin.address);
    expect(await voting.electionName()).to.equal("Student Council Demo");
    expect(await voting.status()).to.equal(0n);
  });

  it("allows admin to add candidates", async function () {
    const { voting } = await deployFixture();
    await expect(voting.addCandidate("Candidate A", "Team A"))
      .to.emit(voting, "CandidateAdded")
      .withArgs(1, "Candidate A", "Team A");

    const candidate = await voting.getCandidate(1);
    expect(candidate.name).to.equal("Candidate A");
    expect(candidate.voteCount).to.equal(0n);
  });

  it("prevents non-admin from adding candidates", async function () {
    const { voting, voterA } = await deployFixture();
    await expect(voting.connect(voterA).addCandidate("Bad Candidate", "X"))
      .to.be.revertedWith("Only admin can perform this action");
  });

  it("registers a voter and emits an event", async function () {
    const { voting, voterA } = await deployFixture();
    await expect(voting.registerVoter(voterA.address))
      .to.emit(voting, "VoterRegistered")
      .withArgs(voterA.address);

    expect(await voting.getVoterStatus(voterA.address)).to.deep.equal([true, false]);
  });

  it("rejects duplicate voter registration", async function () {
    const { voting, voterA } = await deployFixture();
    await voting.registerVoter(voterA.address);
    await expect(voting.registerVoter(voterA.address))
      .to.be.revertedWith("Voter already registered");
  });

  it("rejects the zero address as a voter", async function () {
    const { voting } = await deployFixture();
    await expect(voting.registerVoter(ethers.ZeroAddress))
      .to.be.revertedWith("Invalid voter address");
  });

  it("requires at least two candidates before starting", async function () {
    const { voting } = await deployFixture();
    await voting.addCandidate("Only Candidate", "A");
    await expect(voting.startElection())
      .to.be.revertedWith("At least two candidates required");
  });

  it("rejects voting before the election starts", async function () {
    const { voting, voterA } = await setupElection();
    await expect(voting.connect(voterA).vote(1))
      .to.be.revertedWith("Election is not active");
  });

  it("starts the election and records the time window", async function () {
    const { voting } = await setupElection();
    await expect(voting.startElection()).to.emit(voting, "ElectionStarted");

    expect(await voting.status()).to.equal(1n);
    expect(await voting.startTime()).to.be.gt(0n);
    expect(await voting.endTime()).to.be.gt(await voting.startTime());
  });

  it("allows a registered voter to vote exactly once", async function () {
    const { voting, voterA } = await setupElection();
    await voting.startElection();

    await expect(voting.connect(voterA).vote(2))
      .to.emit(voting, "VoteRecorded")
      .withArgs(voterA.address);

    const candidate = await voting.getCandidate(2);
    expect(candidate.voteCount).to.equal(1n);
    expect(await voting.totalVotes()).to.equal(1n);
    expect(await voting.getVoterStatus(voterA.address)).to.deep.equal([true, true]);
  });

  it("rejects a double vote", async function () {
    const { voting, voterA } = await setupElection();
    await voting.startElection();
    await voting.connect(voterA).vote(1);

    await expect(voting.connect(voterA).vote(2))
      .to.be.revertedWith("Voter has already voted");
  });

  it("rejects an unregistered voter", async function () {
    const { voting, outsider } = await setupElection();
    await voting.startElection();

    await expect(voting.connect(outsider).vote(1))
      .to.be.revertedWith("Voter is not registered");
  });

  it("rejects an invalid candidate ID", async function () {
    const { voting, voterA } = await setupElection();
    await voting.startElection();

    await expect(voting.connect(voterA).vote(999))
      .to.be.revertedWith("Invalid candidate ID");
  });

  it("rejects candidate registration after the election starts", async function () {
    const { voting } = await setupElection();
    await voting.startElection();

    await expect(voting.addCandidate("Late Candidate", "Late"))
      .to.be.revertedWith("Election has already started");
  });

  it("rejects voter registration after the election starts", async function () {
    const { voting, outsider } = await setupElection();
    await voting.startElection();

    await expect(voting.registerVoter(outsider.address))
      .to.be.revertedWith("Election has already started");
  });

  it("allows the admin to end the election early", async function () {
    const { voting } = await setupElection();
    await voting.startElection();

    await expect(voting.endElection()).to.emit(voting, "ElectionEnded");
    expect(await voting.status()).to.equal(2n);
  });

  it("ends the election and rejects later votes", async function () {
    const { voting, voterA, voterB } = await setupElection();
    await voting.startElection();
    await voting.connect(voterA).vote(1);

    await advancePastEnd();
    await expect(voting.endElection()).to.emit(voting, "ElectionEnded");
    expect(await voting.status()).to.equal(2n);

    await expect(voting.connect(voterB).vote(2))
      .to.be.revertedWith("Election is not active");
  });

  it("calculates the winner", async function () {
    const { voting, voterA, voterB, voterC } = await setupElection();
    await voting.startElection();

    await voting.connect(voterA).vote(2);
    await voting.connect(voterB).vote(2);
    await voting.connect(voterC).vote(1);

    await advancePastEnd();
    await voting.endElection();

    const result = await voting.getWinner();
    expect(result[0]).to.equal(2n);
    expect(result[1]).to.equal("Candidate B");
    expect(result[2]).to.equal(2n);
    expect(result[3]).to.equal(false);
  });

  it("detects a tie", async function () {
    const { voting, voterA, voterB } = await setupElection();
    await voting.startElection();

    await voting.connect(voterA).vote(1);
    await voting.connect(voterB).vote(2);

    await advancePastEnd();
    await voting.endElection();

    const result = await voting.getWinner();
    expect(result[2]).to.equal(1n);
    expect(result[3]).to.equal(true);
  });

  it("returns no winner when the election ends with zero votes", async function () {
    const { voting } = await setupElection();
    await voting.startElection();
    await advancePastEnd();
    await voting.endElection();

    const result = await voting.getWinner();
    expect(result[0]).to.equal(0n);
    expect(result[1]).to.equal("No votes");
    expect(result[2]).to.equal(0n);
    expect(result[3]).to.equal(false);
  });

  it("prevents non-admin from ending the election", async function () {
    const { voting, voterA } = await setupElection();
    await voting.startElection();
    await advancePastEnd();

    await expect(voting.connect(voterA).endElection())
      .to.be.revertedWith("Only admin can perform this action");
  });

  it("returns all candidates", async function () {
    const { voting } = await setupElection();
    const candidates = await voting.getAllCandidates();
    expect(candidates.length).to.equal(3);
    expect(candidates[0].name).to.equal("Candidate A");
    expect(candidates[2].name).to.equal("Candidate C");
  });
});
