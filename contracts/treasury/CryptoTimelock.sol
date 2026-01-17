// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24; // Update this line in all your files

import "@openzeppelin/contracts/governance/TimelockController.sol";

contract CryptoTimelock is TimelockController {
    constructor(
        uint256 minDelay,
        address[] memory proposers,
        address[] memory executors,
        address admin
    ) TimelockController(minDelay, proposers, executors, admin) {}
}