// SPDX-License-Identifier: MIT
// Compatible with OpenZeppelin Contracts ^5.6.0
pragma solidity ^0.8.27;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract TokenLogic is ERC20, Ownable {

    
    string public id;
    string public i_address;
    uint public immutable area;
    uint public  value;
    uint public share;

    constructor() 
        ERC20("token", "MTK") 
        Ownable(msg.sender)
    { }

    // 购买份额 - 指定数量版本
    function buyShare(address _to, uint256 sharesToBuy) public payable {
        require(msg.value > 0, "Value must be greater than 0");
        uint256 pricePerShare = value / share;
        require(pricePerShare > 0, "Invalid price per share");
        uint256 requiredValue = sharesToBuy * pricePerShare;
        require(msg.value >= requiredValue, "Insufficient value to buy shares");
        require(sharesToBuy <= balanceOf(address(this)), "Not enough shares available");
        _transfer(address(this), _to, sharesToBuy);
    }
    
    // 购买份额 - 按金额计算版本（向后兼容）
    function buyShare(address _to) public payable {
        require(msg.value > 0, "Value must be greater than 0");
        uint256 pricePerShare = value / share;
        require(pricePerShare > 0, "Invalid price per share");
        uint256 shares = msg.value / pricePerShare;
        require(shares > 0, "Insufficient value to buy shares");
        require(shares <= balanceOf(address(this)), "Not enough shares available");
        _transfer(address(this), _to, shares);
    }
    
    // 设置份额
    function setShare(address _owner, uint amount) public payable  { // 1份额 = 1 wei
        _transfer(_owner, address(this), amount);
    }

    // 提款
    function withdraw() public onlyOwner {
        uint256 b = address(this).balance; // 获取合约余额
        (bool success,) = msg.sender.call{value: b}(""); // 提款
        if (!success) {
            revert();
        }
    }

}
