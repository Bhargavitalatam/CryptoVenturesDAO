// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24; // Update this line in all your files

/**
 * @title ITreasury Interface
 * @notice Interface for the DAO Treasury to allow for modular upgrades.
 */
interface ITreasury {
    enum FundType { HighConviction, Experimental, Operational }

    function releaseFunds(address payable to, uint256 amount, FundType fundType) external;
    
    event FundsReleased(address indexed to, uint256 amount, FundType fundType);
}