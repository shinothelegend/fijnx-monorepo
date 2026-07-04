// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

import "@openzeppelin/contracts/token/ERC20/ERC20.sol";
import "@openzeppelin/contracts/access/Ownable.sol";

/**
 * @title FijnXStable
 * @notice Mock AED-pegged stablecoin for FijnX platform.
 *         In production this would be a CBUAE-licensed AED stablecoin.
 *         1 fAED = 1 AED (6 decimals, matching standard stablecoin practice).
 */
contract FijnXStable is ERC20, Ownable {
    constructor() ERC20("FijnX AED Stablecoin", "fAED") Ownable(msg.sender) {}

    /// @notice Mint fAED tokens (owner-only for MVP; in production, handled by regulated custodian)
    function mint(address to, uint256 amount) external onlyOwner {
        _mint(to, amount);
    }

    /// @notice Burn fAED tokens (for redemption back to fiat AED)
    function burn(uint256 amount) external {
        _burn(msg.sender, amount);
    }

    /// @dev Use 6 decimals to match USDC/USDT convention for easy integration
    function decimals() public pure override returns (uint8) {
        return 6;
    }
}
