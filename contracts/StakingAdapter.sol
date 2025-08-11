// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/security/ReentrancyGuard.sol";

/**
 * @title StakingAdapter
 * @author YieldZen Team
 * @notice This contract serves as a simplified adapter for external staking protocols.
 * In a real-world scenario, this contract would contain the logic to interact with
 * a specific third-party protocol (e.g., Aave, Compound). For this simulation, it
 * acts as a secure vault to hold staked tokens, demonstrating the adapter pattern.
 * Each external protocol listed in YieldZen would have its own deployed adapter instance.
 */
contract StakingAdapter is Ownable, ReentrancyGuard {
    IERC20 public immutable stakingToken;

    mapping(address => uint256) public stakes;

    event Staked(address indexed user, uint256 amount);
    event Withdrawn(address indexed user, uint256 amount);

    /**
     * @param _stakingToken The address of the ERC20 token this adapter will handle.
     */
    constructor(address _stakingToken) Ownable(msg.sender) {
        stakingToken = IERC20(_stakingToken);
    }

    /**
     * @notice Stakes a specified amount of tokens.
     * @param _amount The amount of tokens to stake.
     */
    function stake(uint256 _amount) external nonReentrant {
        require(_amount > 0, "Amount must be > 0");
        stakes[msg.sender] += _amount;
        
        // Transfer tokens from the user to this adapter contract
        bool success = stakingToken.transferFrom(msg.sender, address(this), _amount);
        require(success, "Token transfer failed");

        emit Staked(msg.sender, _amount);
    }

    /**
     * @notice Withdraws a specified amount of tokens.
     * @param _amount The amount of tokens to withdraw.
     */
    function withdraw(uint256 _amount) external nonReentrant {
        require(_amount > 0, "Amount must be > 0");
        require(stakes[msg.sender] >= _amount, "Insufficient staked balance");
        
        stakes[msg.sender] -= _amount;

        // Transfer tokens from this adapter back to the user
        bool success = stakingToken.transfer(msg.sender, _amount);
        require(success, "Token transfer failed");

        emit Withdrawn(msg.sender, _amount);
    }

    /**
     * @notice Allows the owner to withdraw any tokens accidentally sent to this contract.
     * @param _tokenAddress The address of the token to rescue.
     * @param _amount The amount to rescue.
     */
    function rescueTokens(address _tokenAddress, uint256 _amount) external onlyOwner {
        IERC20(_tokenAddress).transfer(owner(), _amount);
    }
}
