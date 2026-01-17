// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24; // Update this line in all your files
import "@openzeppelin/contracts/access/AccessControl.sol";

/**
 * @title Multi-Tier Treasury for CryptoVentures DAO
 * @notice Manages DAO funds across three risk-adjusted tiers with specific spending limits.
 * @dev Implements Requirement 15: Operational, Experimental, and High-Conviction tiers.
 */
contract Treasury is AccessControl {
    bytes32 public constant EXECUTOR_ROLE = keccak256("EXECUTOR_ROLE");

    enum FundType { HighConviction, Experimental, Operational }

    /// @notice Spending limits for each tier
    mapping(FundType => uint256) public limits;
    /// @notice Tracks total amount spent per tier
    mapping(FundType => uint256) public spent;

    event FundsReleased(address indexed to, uint256 amount, FundType fundType);

    /**
     * @dev Initializes the treasury with default tier limits.
     * DEFAULT_ADMIN_ROLE is granted to the deployer to set up initial roles.
     */
    constructor() {
        _grantRole(DEFAULT_ADMIN_ROLE, msg.sender);
        
        // Setting tier limits (Requirement 15)
        limits[FundType.HighConviction] = 1000 ether;
        limits[FundType.Experimental] = 100 ether;
        limits[FundType.Operational] = 10 ether;
    }

    /**
     * @notice Releases funds to a specific address based on the tier limit.
     * @dev Only addresses with EXECUTOR_ROLE (the Timelock) can call this.
     * @param to The payable address receiving the funds.
     * @param amount The amount of ETH to transfer.
     * @param fundType The tier (0: HighConviction, 1: Experimental, 2: Operational).
     */
    function releaseFunds(address payable to, uint256 amount, FundType fundType) 
        external 
        onlyRole(EXECUTOR_ROLE) 
    {
        require(address(this).balance >= amount, "Insufficient treasury funds");
        require(amount <= limits[fundType], "Exceeds tier limit");

        spent[fundType] += amount;
        to.transfer(amount);
        emit FundsReleased(to, amount, fundType);
    }

    /**
     * @dev Allows the contract to receive ETH deposits.
     */
    receive() external payable {}
}