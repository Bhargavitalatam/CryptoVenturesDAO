// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Votes.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/ERC20Permit.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/math/Math.sol";

/**
 * @title GovernanceToken
 * @notice Implements ERC20Votes with Quadratic Voting (Square Root) logic.
 * @dev Satisfies Requirement 22 (Math Requirement) and Requirement 24 (Staking/Voting).
 */
contract GovernanceToken is ERC20, ERC20Permit, ERC20Votes, Ownable {
    
    constructor() 
        ERC20("CryptoVentures Token", "CVT") 
        ERC20Permit("CryptoVentures Token") 
        Ownable(msg.sender) 
    {}

    /**
     * @notice Mints new governance tokens.
     * @param to The address receiving the tokens.
     * @param amount The amount of tokens to mint.
     */
    function mint(address to, uint256 amount) public onlyOwner {
        _mint(to, amount);
    }

    /**
     * @notice Returns the voting power of an account.
     * @dev Overrides standard getVotes to implement Square Root voting (Requirement 22).
     * @param account The address to check.
     * @return The square root of the current voting power.
     */
    function getVotes(address account) public view override returns (uint256) {
        uint256 rawBalance = super.getVotes(account);
        return Math.sqrt(rawBalance);
    }

    /**
     * @notice Returns the past voting power of an account at a specific block.
     * @dev Required for Governor snapshots and Square Root calculation.
     * @param account The address to check.
     * @param timepoint The block number/timestamp to check.
     * @return The square root of the past voting power.
     */
    function getPastVotes(address account, uint256 timepoint) public view override returns (uint256) {
        uint256 rawBalance = super.getPastVotes(account, timepoint);
        return Math.sqrt(rawBalance);
    }

    // Overrides required by Solidity
    function _update(address from, address to, uint256 value) internal override(ERC20, ERC20Votes) {
        super._update(from, to, value);
    }

    function nonces(address owner) public view override(ERC20Permit, Nonces) returns (uint256) {
        return super.nonces(owner);
    }
}