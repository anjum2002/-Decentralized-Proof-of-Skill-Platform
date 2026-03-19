// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import "@openzeppelin/contracts/access/Ownable.sol";

contract ChallengeVerification is Ownable {
    struct Verification {
        address user;
        string challengeId;
        string skill;
        uint256 score;
        uint256 verifiedAt;
        bool approved;
    }

    mapping(bytes32 => Verification) public verifications;
    mapping(address => bool) public verifiers;

    event SubmissionVerified(
        bytes32 indexed submissionHash,
        address indexed user,
        string challengeId,
        string skill,
        uint256 score
    );
    event VerifierUpdated(address indexed verifier, bool isAuthorized);

    modifier onlyVerifier() {
        require(verifiers[msg.sender] || owner() == msg.sender, "Not authorized verifier");
        _;
    }

    constructor(address initialOwner) Ownable(initialOwner) {}

    function setVerifier(address verifier, bool isAuthorized) external onlyOwner {
        verifiers[verifier] = isAuthorized;
        emit VerifierUpdated(verifier, isAuthorized);
    }

    function verifySubmission(
        bytes32 submissionHash,
        address user,
        string calldata challengeId,
        string calldata skill,
        uint256 score
    ) external onlyVerifier {
        verifications[submissionHash] = Verification({
            user: user,
            challengeId: challengeId,
            skill: skill,
            score: score,
            verifiedAt: block.timestamp,
            approved: true
        });

        emit SubmissionVerified(submissionHash, user, challengeId, skill, score);
    }
}
