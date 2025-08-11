// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

/**
 * @title YieldZenStaking
 * @dev A simple staking contract where users can stake a specific ERC20 token to earn rewards.
 * The reward rate is set by the owner. Rewards are distributed proportionally to the amount staked.
 */
contract YieldZenStaking is Ownable, ReentrancyGuard {
    // --- State Variables ---

    // The ERC20 token that will be staked
    IERC20 public immutable stakingToken;

    // Mapping from user address to their stake details
    mapping(address => Stake) public stakes;

    // Total amount of tokens staked in the contract
    uint256 public totalStaked;

    // Rate of rewards distributed per second (in token wei)
    uint256 public rewardRate;

    // The last time rewards were updated for the pool
    uint256 public lastUpdateTime;

    // Accumulated rewards per staked token, scaled up to avoid floating point math
    uint256 public rewardPerTokenStored;

    // --- Structs ---

    struct Stake {
        uint256 amount;       // How many tokens the user has staked
        uint256 rewardDebt;   // Rewards owed to the user at the time of their last action
    }

    // --- Events ---

    event Staked(address indexed user, uint256 amount);
    event Withdrawn(address indexed user, uint256 amount);
    event RewardsClaimed(address indexed user, uint256 amount);
    event RewardRateSet(uint256 newRate);

    // --- Constructor ---

    constructor(address _stakingToken) Ownable(msg.sender) {
        stakingToken = IERC20(_stakingToken);
    }

    // --- Modifiers ---

    modifier updateReward(address _account) {
        rewardPerTokenStored = rewardPerToken();
        lastUpdateTime = block.timestamp;
        if (_account != address(0)) {
            stakes[_account].rewardDebt = _calculateRewardDebt(_account);
        }
        _;
    }

    // --- Core Staking Functions ---

    /**
     * @dev Allows a user to stake a specific amount of the staking token.
     * @param _amount The amount of tokens to stake.
     */
    function stake(uint256 _amount) external nonReentrant updateReward(msg.sender) {
        require(_amount > 0, "Cannot stake 0");
        totalStaked += _amount;
        stakes[msg.sender].amount += _amount;
        stakingToken.transferFrom(msg.sender, address(this), _amount);
        emit Staked(msg.sender, _amount);
    }

    /**
     * @dev Allows a user to withdraw a specific amount of their staked tokens.
     * @param _amount The amount of tokens to withdraw.
     */
    function withdraw(uint256 _amount) external nonReentrant updateReward(msg.sender) {
        require(_amount > 0, "Cannot withdraw 0");
        uint256 userStake = stakes[msg.sender].amount;
        require(_amount <= userStake, "Withdrawal amount exceeds stake");

        totalStaked -= _amount;
        stakes[msg.sender].amount = userStake - _amount;
        stakingToken.transfer(msg.sender, _amount);
        emit Withdrawn(msg.sender, _amount);
    }

    /**
     * @dev Allows a user to claim their pending rewards.
     * Rewards are transferred to the user.
     */
    function claimRewards() external nonReentrant updateReward(msg.sender) {
        uint256 pending = getPendingRewards(msg.sender);
        require(pending > 0, "No rewards to claim");

        // The reward debt is updated in the modifier, so we can safely set it to the new value post-claim.
        // We don't need to set the user's reward debt to 0, because the `updateReward` modifier
        // effectively resets their pending rewards by updating their debt.
        
        stakingToken.transfer(msg.sender, pending);
        emit RewardsClaimed(msg.sender, pending);
    }

    // --- View Functions ---

    /**
     * @dev Calculates the total pending rewards for a user.
     * @param _user The address of the user.
     * @return The amount of pending rewards.
     */
    function getPendingRewards(address _user) public view returns (uint256) {
        Stake storage userStake = stakes[_user];
        uint256 currentRewardPerToken = rewardPerToken();
        uint256 stakedAmount = userStake.amount;
        
        // (stakedAmount * (currentRewardPerToken - user.rewardDebt)) / 1e18
        // Note: The rewardDebt is already scaled, so we just subtract
        return ((stakedAmount * currentRewardPerToken) / 1e18) - userStake.rewardDebt;
    }

    /**
     * @dev Calculates the reward per token since the last update.
     * @return The reward per token, scaled by 1e18.
     */
    function rewardPerToken() public view returns (uint256) {
        if (totalStaked == 0) {
            return rewardPerTokenStored;
        }
        return rewardPerTokenStored + (((block.timestamp - lastUpdateTime) * rewardRate * 1e18) / totalStaked);
    }

    // --- Internal Functions ---

    /**
     * @dev Calculates the reward debt for a user, used to track rewards.
     * @param _account The address of the user.
     * @return The calculated reward debt.
     */
    function _calculateRewardDebt(address _account) internal view returns (uint256) {
        return (stakes[_account].amount * rewardPerToken()) / 1e18;
    }

    // --- Owner Functions ---

    /**
     * @dev Sets the reward rate. Can only be called by the owner.
     * @param _rate The new reward rate per second.
     */
    function setRewardRate(uint256 _rate) external onlyOwner updateReward(address(0)) {
        rewardRate = _rate;
        emit RewardRateSet(_rate);
    }
}
