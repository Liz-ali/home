
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

import "./tokenProxy.sol";

contract TokenFactory {

    address public logicAddress; // 逻辑合约地址（模板）

    address[] public allProperties; // 查看所有房产合约
    mapping(address => address[]) public userProperty; // 用户房产 （用户地址 => 合约地址）

    constructor( address _t ) {
        logicAddress = _t;
    }

    // 房产上链
    function addProperty(
        address initialOwner,
        string memory _id,
        string memory _address,
        uint _area,
        uint _value,
        uint _share
    ) public {

        TokenProxy t = new TokenProxy(
            initialOwner,
            logicAddress,
            _id,
            _address,
            _area,
            _value,
            _share
        );

        address tokenAddr = address(t);

        allProperties.push(tokenAddr);
        userProperty[msg.sender].push(tokenAddr);

    }


    // 查询该平台中所有房产的数量
    function getAllPropertiesLength() public view returns(uint) {
        return allProperties.length;
    }

    // 查询该用户所拥有的房产数量
    function getOwnerPropertiesLength(address _owner) public view returns(uint) {
        return userProperty[_owner].length;
    }


    // 更新模板
    function update(address _new) public {
        logicAddress = _new;
    }


}