// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title YieldZenToken (YZT)
 * @author YieldZen Team
 * @notice This is the primary utility and staking token for the YieldZen platform.
 * It is a standard ERC20 token with an Ownable pattern, allowing for controlled minting.
 */
contract YieldZenToken is ERC20, Ownable {
    /**
     * @notice Mints the initial supply of tokens to the deployer.
     * @param initialSupply The amount of tokens to mint initially.
     */
    constructor(uint256 initialSupply) ERC20("YieldZen Token", "YZT") Ownable(msg.sender) {
        _mint(msg.sender, initialSupply);
    }

    /**
     * @notice Creates new tokens and assigns them to a specified address.
     * @dev Can only be called by the contract owner. This serves as the faucet mechanism.
     * @param to The address to mint the tokens to.
     * @param amount The amount of tokens to mint.
     */
    function mint(address to, uint256 amount) public onlyOwner {
        _mint(to, amount);
    }
}
