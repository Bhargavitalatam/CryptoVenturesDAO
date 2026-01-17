// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24; // Update this line in all your files
/**
 * @title GovernanceRoles
 * @dev Centralized library for role definitions across the DAO.
 */
library GovernanceRoles {
    // Role for the Timelock to execute treasury actions
    bytes32 public constant EXECUTOR_ROLE = keccak256("EXECUTOR_ROLE");
    
    // Role for the Governor to propose actions to the Timelock
    bytes32 public constant PROPOSER_ROLE = keccak256("PROPOSER_ROLE");
}