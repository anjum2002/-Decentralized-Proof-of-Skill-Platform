// SPDX-License-Identifier: MIT
pragma solidity ^0.8.26;

import "@openzeppelin/contracts/access/Ownable.sol";

contract ReputationManager is Ownable {
    mapping(address => uint256) public reputation;
    mapping(address => bool) public operators;

    event ReputationUpdated(address indexed user, uint256 indexed score);
    event OperatorUpdated(address indexed operator, bool isAuthorized);

    modifier onlyOperator() {
        require(operators[msg.sender] || owner() == msg.sender, "Not authorized operator");
        _;
    }

    constructor(address initialOwner) Ownable(initialOwner) {}

    function setOperator(address operator, bool isAuthorized) external onlyOwner {
        operators[operator] = isAuthorized;
        emit OperatorUpdated(operator, isAuthorized);
    }

    function updateReputation(address user, uint256 newScore) external onlyOperator {
        reputation[user] = newScore;
        emit ReputationUpdated(user, newScore);
    }
}
