// SPDX-License-Identifier: MIT
// Compatible with OpenZeppelin Contracts ^5.6.0
pragma solidity ^0.8.27;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract TokenProxy is ERC20, Ownable {

    
    string public id; // 房产 ID
    string public i_address; // 房产具体地址
    uint public immutable area; // 房产面积
    uint public  value; // 设定价值
    uint public share; // 设定份额
    address public templateAddress; // 逻辑合约地址

    constructor(
        address initialOwner,
        address _t,
        string memory _id,
        string memory _address,
        uint _area,
        uint _value,
        uint _share
    )
        ERC20(_id, "FR")
        Ownable(initialOwner)
    {
        id = _id;
        i_address = _address;
        area = _area;
        value = _value;
        share = _share;
        _mint(address(this), share);

        templateAddress = _t;
    }

    // 查看当前可购买的份额
    function getShare() public view returns (uint) {
        return balanceOf(address(this));
    }

    // 检查房产是否活跃
    function isActive() public view returns (bool) {
        (bool success, bytes memory data) = templateAddress.staticcall(abi.encodeWithSignature("isActive()"));
        require(success, "Call failed");
        return abi.decode(data, (bool));
    }

    // 设置份额 1份额 = 1 wei
    function setShare(uint amount) public payable  { 
        (bool success,) = templateAddress.delegatecall(abi.encodeWithSignature("setShare(address,uint)", msg.sender, amount));
        require(success,"error");
    }

    // 购买份额 1份额 = 1 wei
    function buyShare(address _to) public payable  { 
        (bool success,) = templateAddress.delegatecall(abi.encodeWithSignature("buyShare(address)", _to));
        require(success,"error");
    }

    // 赎回份额
    function redeemShare(uint256 amount) public {
        (bool success,) = templateAddress.delegatecall(abi.encodeWithSignature("redeemShare(uint256)", amount));
        require(success,"error");
    }

    // 提款
    function withdraw() public {
        (bool success,) = templateAddress.delegatecall(abi.encodeWithSignature("withdraw()"));
        require(success,"error");
    }

    // 更新功能模板
    function update(address _new) public {
        templateAddress = _new;
    }

}
