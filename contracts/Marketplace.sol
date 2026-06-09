// SPDX-License-Identifier: MIT
pragma solidity ^0.8.27;

import {Ownable} from "@openzeppelin/contracts/access/Ownable.sol";
import {ERC20} from "@openzeppelin/contracts/token/ERC20/ERC20.sol";

contract Marketplace is Ownable(msg.sender) {
    struct Order {
        uint256 orderId;
        address seller;
        address propertyAddress;
        uint256 shareAmount;
        uint256 pricePerShare;
        bool isActive;
        uint256 createdAt;
    }

    mapping(uint256 => Order) public orders;
    uint256 public orderCounter;

    event OrderCreated(
        uint256 indexed orderId,
        address indexed seller,
        address indexed propertyAddress,
        uint256 shareAmount,
        uint256 pricePerShare
    );

    event OrderFilled(
        uint256 indexed orderId,
        address indexed buyer,
        uint256 shareAmount,
        uint256 totalPrice
    );

    event OrderCancelled(
        uint256 indexed orderId,
        address indexed seller
    );

    function createOrder(
        address propertyAddress,
        uint256 shareAmount,
        uint256 pricePerShare
    ) public {
        require(propertyAddress != address(0), "Invalid property address");
        require(shareAmount > 0, "Share amount must be greater than 0");
        require(pricePerShare > 0, "Price per share must be greater than 0");

        ERC20 propertyToken = ERC20(propertyAddress);
        require(
            propertyToken.balanceOf(msg.sender) >= shareAmount,
            "Insufficient shares"
        );
        require(
            propertyToken.allowance(msg.sender, address(this)) >= shareAmount,
            "Insufficient allowance"
        );

        propertyToken.transferFrom(msg.sender, address(this), shareAmount);

        uint256 orderId = orderCounter++;
        orders[orderId] = Order({
            orderId: orderId,
            seller: msg.sender,
            propertyAddress: propertyAddress,
            shareAmount: shareAmount,
            pricePerShare: pricePerShare,
            isActive: true,
            createdAt: block.timestamp
        });

        emit OrderCreated(orderId, msg.sender, propertyAddress, shareAmount, pricePerShare);
    }

    function buyOrder(uint256 orderId) public payable {
        Order storage order = orders[orderId];
        require(order.isActive, "Order is not active");
        require(order.seller != msg.sender, "Cannot buy your own order");

        uint256 totalPrice = order.shareAmount * order.pricePerShare;
        require(msg.value >= totalPrice, "Insufficient payment");

        ERC20 propertyToken = ERC20(order.propertyAddress);
        
        order.isActive = false;
        
        propertyToken.transfer(msg.sender, order.shareAmount);
        
        (bool success,) = order.seller.call{value: totalPrice}("");
        require(success, "Failed to transfer ETH to seller");

        if (msg.value > totalPrice) {
            (bool refundSuccess,) = msg.sender.call{value: msg.value - totalPrice}("");
            require(refundSuccess, "Failed to refund excess ETH");
        }

        emit OrderFilled(orderId, msg.sender, order.shareAmount, totalPrice);
    }

    function cancelOrder(uint256 orderId) public {
        Order storage order = orders[orderId];
        require(order.isActive, "Order is not active");
        require(order.seller == msg.sender, "Only seller can cancel order");

        order.isActive = false;

        ERC20 propertyToken = ERC20(order.propertyAddress);
        propertyToken.transfer(order.seller, order.shareAmount);

        emit OrderCancelled(orderId, msg.sender);
    }

    function getActiveOrders() public view returns (Order[] memory) {
        uint256 activeCount = 0;
        for (uint256 i = 0; i < orderCounter; i++) {
            if (orders[i].isActive) {
                activeCount++;
            }
        }

        Order[] memory activeOrders = new Order[](activeCount);
        uint256 index = 0;
        for (uint256 i = 0; i < orderCounter; i++) {
            if (orders[i].isActive) {
                activeOrders[index++] = orders[i];
            }
        }

        return activeOrders;
    }

    function getOrdersByProperty(address propertyAddress) public view returns (Order[] memory) {
        uint256 count = 0;
        for (uint256 i = 0; i < orderCounter; i++) {
            if (orders[i].isActive && orders[i].propertyAddress == propertyAddress) {
                count++;
            }
        }

        Order[] memory propertyOrders = new Order[](count);
        uint256 index = 0;
        for (uint256 i = 0; i < orderCounter; i++) {
            if (orders[i].isActive && orders[i].propertyAddress == propertyAddress) {
                propertyOrders[index++] = orders[i];
            }
        }

        return propertyOrders;
    }

    function getOrdersBySeller(address seller) public view returns (Order[] memory) {
        uint256 count = 0;
        for (uint256 i = 0; i < orderCounter; i++) {
            if (orders[i].isActive && orders[i].seller == seller) {
                count++;
            }
        }

        Order[] memory sellerOrders = new Order[](count);
        uint256 index = 0;
        for (uint256 i = 0; i < orderCounter; i++) {
            if (orders[i].isActive && orders[i].seller == seller) {
                sellerOrders[index++] = orders[i];
            }
        }

        return sellerOrders;
    }
}