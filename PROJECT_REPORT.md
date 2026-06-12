# 🏛️ 古韵资产数字化平台 - 项目技术报告

---

## 📋 项目概述

### 1.1 项目背景

本项目是一个基于以太坊区块链的房地产份额交易平台，旨在实现房产资产的数字化、份额化交易功能。通过智能合约技术，将传统房地产资产转化为可交易的数字代币，降低投资门槛，提高资产流动性。

### 1.2 项目目标

- ✅ 实现房产资产上链
- ✅ 支持份额代币发行与交易
- ✅ 提供用户友好的Web界面
- ✅ 确保交易安全与透明
- ✅ 集成游戏模块增加用户粘性
- ✅ 实现认购券系统促进用户参与

### 1.3 合约更新说明

通过对比分析 `txt/` 目录中的原始合约文件与当前项目中的合约文件，发现以下重要更新：

| 合约文件 | 更新内容 | 影响 |
|----------|----------|------|
| `tokenLogic.sol` | `buyShare` 函数重构，新增指定数量购买版本，增加价格计算和多重验证 | 提升交易安全性和灵活性 |
| `tokenProxy.sol` | 代币铸造目标从 `initialOwner` 改为 `address(this)`，ERC20参数调整 | 改变份额初始分配方式 |
| `tokenFactory.sol` | 无变化 | 保持稳定 |

#### **tokenLogic.sol 更新详情**

**旧版本（txt文件）**：
```solidity
function buyShare(address _to) public payable {
    _transfer(address(this), _to, msg.value); // 直接将msg.value作为份额数量
}
```

**新版本（项目文件）**：
```solidity
// 新增：指定数量购买版本
function buyShare(address _to, uint256 sharesToBuy) public payable {
    require(msg.value > 0, "Value must be greater than 0");
    uint256 pricePerShare = value / share;
    require(pricePerShare > 0, "Invalid price per share");
    uint256 requiredValue = sharesToBuy * pricePerShare;
    require(msg.value >= requiredValue, "Insufficient value to buy shares");
    require(sharesToBuy <= balanceOf(address(this)), "Not enough shares available");
    _transfer(address(this), _to, sharesToBuy);
}

// 改进：按金额计算版本（向后兼容）
function buyShare(address _to) public payable {
    require(msg.value > 0, "Value must be greater than 0");
    uint256 pricePerShare = value / share;
    require(pricePerShare > 0, "Invalid price per share");
    uint256 shares = msg.value / pricePerShare;
    require(shares > 0, "Insufficient value to buy shares");
    require(shares <= balanceOf(address(this)), "Not enough shares available");
    _transfer(address(this), _to, shares);
}
```

**更新要点**：
1. ✅ **函数重载**：新增按数量购买的函数版本
2. ✅ **价格计算**：自动计算每份份额价格（估值/总份额）
3. ✅ **输入验证**：多重require检查，防止无效交易
4. ✅ **安全性提升**：确保购买数量不超过可购买份额

#### **tokenProxy.sol 更新详情**

**旧版本（txt文件）**：
```solidity
constructor(...) ERC20(_address, _id) Ownable(initialOwner) {
    _mint(initialOwner, share); // 份额铸造给初始所有者
}
```

**新版本（项目文件）**：
```solidity
constructor(...) ERC20(_id, "FR") Ownable(initialOwner) {
    _mint(address(this), share); // 份额铸造给合约自己
}
```

**更新要点**：
1. ✅ **铸造目标变更**：份额初始铸造给合约地址而非初始所有者
2. ✅ **ERC20参数调整**：名称和符号参数调整
3. ✅ **交易模式改变**：用户需要从合约购买份额而非从所有者处购买

### 1.4 项目架构

```
┌─────────────────────────────────────────────────────────────────┐
│                     前端应用层 (Frontend)                       │
│  React + Vite + TailwindCSS + React Router + Web3.js + Ethers  │
├─────────────────────────────────────────────────────────────────┤
│                     区块链网络层 (Blockchain)                   │
│         Ethereum (Hardhat Local Node) + Smart Contracts         │
├─────────────────────────────────────────────────────────────────┤
│                     智能合约层 (Smart Contracts)                │
│  TokenFactory ──创建──> TokenProxy ──委托调用──> TokenLogic    │
└─────────────────────────────────────────────────────────────────┘
```

**目录结构：**

```
古韵资产数字化平台/
├── contracts/                    # 智能合约层（陈杰负责）
│   ├── tokenLogic.sol            # 核心逻辑合约（业务逻辑）
│   ├── tokenProxy.sol            # 代理合约（代理模式）
│   ├── tokenFactory.sol          # 工厂合约（工厂模式）
│   └── Marketplace.sol           # 二级市场合约（订单簿交易）
├── frontend/                     # 前端应用层（张宇晨/曾明伟负责）
│   ├── src/
│   │   ├── pages/                # 页面组件（张宇晨）
│   │   │   ├── Home.jsx          # 首页
│   │   │   ├── Portfolio.jsx     # 持仓管理
│   │   │   ├── Assets.jsx        # 资产列表
│   │   │   ├── PropertyDetail.jsx # 房产详情
│   │   │   ├── AddProperty.jsx   # 添加资产
│   │   │   ├── Admin.jsx         # 管理后台
│   │   │   ├── Game.jsx          # 游戏模块
│   │   │   ├── Market.jsx        # 交易市场
│   │   │   └── Marketplace.jsx    # 二级市场
│   │   ├── components/           # 通用组件（张宇晨）
│   │   │   ├── Header.jsx        # 顶部导航（含玉佩Logo）
│   │   │   ├── Banner.jsx        # 首页横幅（视频背景）
│   │   │   ├── Footer.jsx        # 页脚（同步Logo）
│   │   │   ├── HotAssets.jsx     # 热门资产
│   │   │   ├── NewsList.jsx      # 新闻列表（2026日期）
│   │   │   └── PropertyModal.jsx # 房产弹窗
│   │   ├── utils/                # 工具函数（曾明伟）
│   │   │   └── web3.js           # Web3集成工具（含链上交易记录）
│   │   ├── App.jsx               # 应用入口组件（曾明伟）
│   │   ├── main.jsx              # React入口文件
│   │   └── index.css             # 全局样式
│   ├── public/                   # 静态资源（视频文件）
│   ├── vite.config.js            # Vite配置（曾明伟）
│   ├── tailwind.config.js        # Tailwind配置（曾明伟）
│   ├── postcss.config.js         # PostCSS配置
│   └── package.json              # 前端依赖
├── scripts/                      # 部署脚本（陈杰）
│   └── deploy.js                 # 合约部署脚本
├── test/                         # 测试文件（陈杰）
│   └── property-test.js          # 合约测试用例
├── artifacts/                    # 编译产物（自动生成）
├── hardhat.config.js             # Hardhat配置（陈杰）
└── package.json                  # 后端依赖
```

---

## 👥 团队分工与职责

### 2.1 分工表

| 成员 | 角色 | 职责范围 | 核心技能 | 负责文件 |
|------|------|----------|----------|----------|
| **陈杰** | 智能合约工程师 | 合约开发、测试、部署、安全审计 | Solidity、Hardhat、OpenZeppelin、代理模式 | `contracts/*`, `scripts/*`, `test/*`, `hardhat.config.js` |
| **张宇晨** | 前端开发工程师 | 页面组件开发、UI设计、状态管理、路由配置 | React、JSX、TailwindCSS、React Router | `frontend/src/pages/*`, `frontend/src/components/*`, `frontend/src/index.css` |
| **曾明伟** | 全栈/Web3工程师 | Web3集成、交易逻辑、钱包连接、工具函数封装 | Web3.js、ethers.js、区块链交互、异步编程 | `frontend/src/utils/web3.js`, `frontend/src/App.jsx`, `frontend/vite.config.js`, `frontend/tailwind.config.js` |

### 2.2 职责详细说明

#### 陈杰 - 智能合约工程师
- **合约设计**：设计合约架构，选择合适的设计模式（代理模式、工厂模式）
- **合约开发**：实现核心业务逻辑（购买、赎回、提现等）
- **安全审计**：确保合约安全，防止重入攻击、溢出攻击等
- **测试编写**：编写单元测试，确保合约功能正确
- **部署运维**：部署合约到测试网/主网

#### 张宇晨 - 前端开发工程师
- **页面开发**：实现各个页面组件，确保UI美观、响应式
- **状态管理**：管理页面状态，处理用户交互
- **路由配置**：配置页面路由，实现页面导航
- **样式设计**：使用TailwindCSS实现响应式布局
- **Logo设计**：设计红色玉佩Logo，包含"古韵"文字
- **游戏模块**：实现拙政园寻宝游戏和认购券系统

#### 曾明伟 - 全栈/Web3工程师
- **Web3集成**：集成Web3.js和ethers.js，实现区块链交互
- **钱包连接**：实现MetaMask钱包连接功能
- **交易处理**：封装交易逻辑，处理交易签名和广播
- **工具函数**：封装常用的区块链操作函数
- **链上数据**：实现链上交易记录获取和解析
- **配置管理**：配置Vite、TailwindCSS和应用路由

---

## 🧑‍💻 陈杰：智能合约工程师

### 3.1 负责文件清单

| 文件路径 | 文件类型 | 技术栈 | 核心职责 | 代码行数 |
|----------|----------|--------|----------|----------|
| `contracts/tokenLogic.sol` | Solidity合约 | Solidity 0.8.27、OpenZeppelin ERC20、Ownable | 核心业务逻辑实现 | ~60行 |
| `contracts/tokenProxy.sol` | Solidity合约 | Solidity 0.8.27、OpenZeppelin、代理模式 | 代理转发逻辑 | ~70行 |
| `contracts/tokenFactory.sol` | Solidity合约 | Solidity 0.8.27、工厂模式 | 合约创建与管理 | ~60行 |
| `contracts/Marketplace.sol` | Solidity合约 | Solidity 0.8.27、OpenZeppelin ERC20、Ownable | 二级市场订单管理 | ~170行 |
| `scripts/deploy.js` | JavaScript | Hardhat API、ethers.js | 合约部署脚本 | ~25行 |
| `test/property-test.js` | JavaScript | Hardhat测试框架、Chai断言 | 合约测试用例 | 待开发 |
| `hardhat.config.js` | JavaScript | Hardhat配置 | 编译、测试、部署配置 | ~20行 |

### 3.2 实现功能描述

陈杰作为智能合约工程师，负责整个区块链底层逻辑的设计与实现，具体实现的功能包括：

#### (1) 房产份额代币化系统
- **代币发行**：基于ERC20标准实现房产份额代币，每个房产对应一个独立的代币合约
- **份额管理**：支持设置房产总份额、建筑面积、估值等核心属性
- **代币铸造**：合约部署时自动铸造全部份额到合约地址

#### (2) 份额交易功能
- **购买份额**：实现两种购买模式——按金额购买和按数量购买
- **价格计算**：自动计算每份份额的价格（估值/总份额）
- **余额校验**：确保购买数量不超过可购买份额
- **资金接收**：支持接收ETH支付

#### (3) 份额赎回功能
- **份额转移**：允许用户将份额转回合约（赎回）
- **余额更新**：自动更新用户和合约的代币余额

#### (4) 房主提现功能
- **权限控制**：仅房产Owner可执行提现操作
- **资金提取**：将合约中的ETH全部提取到房主钱包
- **安全校验**：确保提现操作成功，失败时回滚

#### (5) 合约管理功能
- **代理模式**：实现代理合约与逻辑合约分离，支持合约升级
- **工厂模式**：提供合约创建工厂，批量创建房产代币合约
- **合约注册**：自动记录所有创建的房产合约地址
- **用户关联**：记录每个用户创建的房产合约

#### (6) 部署与测试
- **部署脚本**：编写自动化部署脚本，依次部署逻辑合约和工厂合约
- **测试框架**：配置Hardhat测试环境，支持单元测试

#### (7) 二级市场交易功能（Marketplace）
- **订单创建**：用户可将持有的份额挂单出售，设置价格和数量
- **订单购买**：其他用户可购买正在挂单的份额
- **订单取消**：卖家可取消自己未成交的订单
- **自动转账**：订单成交后自动转移代币和ETH

### 3.3 核心文件技术分析

#### 3.3.1 `contracts/tokenLogic.sol` - 核心逻辑合约

**设计模式**：继承OpenZeppelin的ERC20和Ownable

**核心数据结构**：
```solidity
string public id;              // 房产唯一标识
string public i_address;       // 房产物理地址
uint public immutable area;    // 建筑面积（不可变）
uint public value;             // 房产估值（ETH）
uint public share;             // 总份额数
```

**核心函数实现**：

| 函数名 | 功能 | 参数 | 返回值 | 状态可变性 |
|--------|------|------|--------|------------|
| `buyShare(address _to, uint256 sharesToBuy)` | 按数量购买份额 | `_to`: 接收地址, `sharesToBuy`: 购买数量 | 无 | payable |
| `buyShare(address _to)` | 按金额购买份额 | `_to`: 接收地址 | 无 | payable |
| `setShare(address _owner, uint amount)` | 转移份额 | `_owner`: 转出地址, `amount`: 数量 | 无 | payable |
| `withdraw()` | 提取合约余额 | 无 | 无 | nonpayable (onlyOwner) |

**关键代码分析**：

```solidity
// 按数量购买份额
function buyShare(address _to, uint256 sharesToBuy) public payable {
    require(msg.value > 0, "Value must be greater than 0");
    uint256 pricePerShare = value / share;
    require(pricePerShare > 0, "Invalid price per share");
    uint256 requiredValue = sharesToBuy * pricePerShare;
    require(msg.value >= requiredValue, "Insufficient value to buy shares");
    require(sharesToBuy <= balanceOf(address(this)), "Not enough shares available");
    _transfer(address(this), _to, sharesToBuy);
}
```

**技术要点**：
- ✅ `payable` 修饰符：允许函数接收ETH
- ✅ `require` 语句：前置条件校验，失败时回滚交易
- ✅ `_transfer`：ERC20内部函数，实现代币转账
- ✅ `balanceOf(address(this))`：获取合约持有的代币余额

**安全特性**：
- ✅ 内置溢出检查（Solidity 0.8+）
- ✅ 输入验证（数量、金额校验）
- ✅ 权限控制（withdraw仅Owner可调用）

---

#### 3.3.2 `contracts/tokenProxy.sol` - 代理合约

**设计模式**：代理模式（Delegatecall）

**核心数据结构**：
```solidity
string public id;              // 房产ID
string public i_address;       // 房产地址
uint public immutable area;    // 面积
uint public value;             // 估值
uint public share;             // 份额
address public templateAddress; // 逻辑合约地址（模板）
```

**核心函数实现**：

| 函数名 | 功能 | 实现方式 |
|--------|------|----------|
| `getShare()` | 获取可购买份额 | 直接返回 `balanceOf(address(this))` |
| `setShare(uint amount)` | 转移份额 | delegatecall 到 TokenLogic |
| `buyShare(address _to)` | 购买份额 | delegatecall 到 TokenLogic |
| `withdraw()` | 提现 | delegatecall 到 TokenLogic |
| `update(address _new)` | 更新逻辑合约 | 修改 templateAddress |

**关键代码分析**：

```solidity
function buyShare(address _to) public payable { 
    (bool success,) = templateAddress.delegatecall(abi.encodeWithSignature("buyShare(address)", _to));
    require(success,"error");
}
```

**技术要点**：
- ✅ **Delegatecall**：在代理合约的上下文执行逻辑合约代码
- ✅ **abi.encodeWithSignature**：编码函数签名和参数
- ✅ **状态隔离**：代理合约存储状态，逻辑合约仅提供逻辑

**设计优势**：
- ✅ **可升级性**：通过update函数更换逻辑合约
- ✅ **代码复用**：多个代理合约共享同一逻辑合约
- ✅ **节省Gas**：避免重复部署相同逻辑

---

#### 3.3.3 `contracts/tokenFactory.sol` - 工厂合约

**设计模式**：工厂模式

**核心数据结构**：
```solidity
address public logicAddress;            // 逻辑合约地址
address[] public allProperties;        // 所有房产合约列表
mapping(address => address[]) public userProperty; // 用户 -> 房产合约映射
```

**核心函数实现**：

| 函数名 | 功能 | 参数 |
|--------|------|------|
| `addProperty()` | 创建新房产合约 | `initialOwner`, `_id`, `_address`, `_area`, `_value`, `_share` |
| `getAllPropertiesLength()` | 获取房产总数 | 无 |
| `getOwnerPropertiesLength(address _owner)` | 获取用户房产数 | `_owner`: 用户地址 |
| `update(address _new)` | 更新逻辑合约模板 | `_new`: 新逻辑合约地址 |

**关键代码分析**：

```solidity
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
```

**技术要点**：
- ✅ **动态创建合约**：使用 `new TokenProxy()` 创建新合约
- ✅ **双索引存储**：同时维护全局列表和用户映射
- ✅ **事件追踪**：记录每个用户创建的房产

---

#### 3.3.4 `scripts/deploy.js` - 部署脚本

**技术要点**：
- 使用 Hardhat API 获取合约工厂
- 按顺序部署逻辑合约和工厂合约
- 将逻辑合约地址传递给工厂合约

```javascript
async function main() {
  const TokenLogic = await ethers.getContractFactory("TokenLogic");
  const TokenFactory = await ethers.getContractFactory("TokenFactory");

  const tokenLogic = await TokenLogic.deploy();
  console.log(`TokenLogic deployed to: ${tokenLogic.target}`);

  const tokenFactory = await TokenFactory.deploy(tokenLogic.target);
  console.log(`TokenFactory deployed to: ${tokenFactory.target}`);
}
```

---

#### 3.3.5 `contracts/Marketplace.sol` - 二级市场合约

**设计模式**：订单簿模式 + ERC20代币交互

**核心数据结构**：
```solidity
struct Order {
    uint256 orderId;           // 订单ID
    address seller;             // 卖家地址
    address propertyAddress;     // 房产代币地址
    uint256 shareAmount;        // 挂单份额数量
    uint256 pricePerShare;      // 单份价格
    bool isActive;              // 是否有效
    uint256 createdAt;          // 创建时间
}

mapping(uint256 => Order) public orders;  // 订单映射
uint256 public orderCounter;               // 订单计数器
```

**核心函数实现**：

| 函数名 | 功能 | 参数 | 状态可变性 |
|--------|------|------|------------|
| `createOrder()` | 创建挂单 | `propertyAddress`, `shareAmount`, `pricePerShare` | public |
| `buyOrder()` | 购买订单 | `orderId` | payable |
| `cancelOrder()` | 取消订单 | `orderId` | public |
| `getActiveOrders()` | 获取所有有效订单 | 无 | view |
| `getOrdersByProperty()` | 按房产获取订单 | `propertyAddress` | view |
| `getOrdersBySeller()` | 按卖家获取订单 | `seller` | view |

**关键代码分析**：

```solidity
// 创建挂单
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

    // 将代币转入市场合约
    propertyToken.transferFrom(msg.sender, address(this), shareAmount);

    // 创建订单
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
```

**技术要点**：
- ✅ **代币授权**：使用ERC20的transferFrom机制
- ✅ **订单状态**：使用bool标记订单是否有效
- ✅ **事件追踪**：记录订单创建、成交、取消事件
- ✅ **时间戳**：记录订单创建时间

**购买订单逻辑**：

```solidity
function buyOrder(uint256 orderId) public payable {
    Order storage order = orders[orderId];
    require(order.isActive, "Order is not active");
    require(order.seller != msg.sender, "Cannot buy your own order");

    uint256 totalPrice = order.shareAmount * order.pricePerShare;
    require(msg.value >= totalPrice, "Insufficient payment");

    ERC20 propertyToken = ERC20(order.propertyAddress);
    
    // 标记订单已完成
    order.isActive = false;
    
    // 转移代币给买家
    propertyToken.transfer(msg.sender, order.shareAmount);
    
    // 转移ETH给卖家
    (bool success,) = order.seller.call{value: totalPrice}("");
    require(success, "Failed to transfer ETH to seller");

    // 退还多余ETH
    if (msg.value > totalPrice) {
        (bool refundSuccess,) = msg.sender.call{value: msg.value - totalPrice}("");
        require(refundSuccess, "Failed to refund excess ETH");
    }

    emit OrderFilled(orderId, msg.sender, order.shareAmount, totalPrice);
}
```

**技术要点**：
- ✅ **原子操作**：先标记再转账，确保状态一致性
- ✅ **ETH转账**：使用call函数安全转账ETH
- ✅ **找零机制**：自动退还多付的ETH
- ✅ **防重入**：先标记订单为无效再执行转账

**取消订单逻辑**：

```solidity
function cancelOrder(uint256 orderId) public {
    Order storage order = orders[orderId];
    require(order.isActive, "Order is not active");
    require(order.seller == msg.sender, "Only seller can cancel order");

    order.isActive = false;

    ERC20 propertyToken = ERC20(order.propertyAddress);
    propertyToken.transfer(order.seller, order.shareAmount);

    emit OrderCancelled(orderId, msg.sender);
}
```

**技术要点**：
- ✅ **权限控制**：仅卖家可取消自己的订单
- ✅ **代币归还**：自动将代币转回卖家
- ✅ **事件记录**：记录取消操作

**安全特性**：
- ✅ **防自买**：禁止购买自己的订单
- ✅ **防重入**：先标记订单再转账
- ✅ **余额检查**：确保卖家有足够份额
- ✅ **授权检查**：确保已授权市场合约
- ✅ **ETH安全转账**：使用call函数避免重入攻击

---

### 3.4 合约交互流程图

```
用户操作                    合约调用流程
    │                           │
    ▼                           ▼
[购买份额] ───────────────> TokenProxy.buyShare()
                                │
                                ▼
                         delegatecall
                                │
                                ▼
                       TokenLogic.buyShare()
                                │
                                ▼
                         _transfer(this, user, amount)
                                │
                                ▼
                         更新用户余额
```

**二级市场交易流程**：

```
卖家挂单                    创建订单                    买家购买                    订单完成
   │                           │                           │                           │
   ▼                           ▼                           ▼                           ▼
[检查余额和授权] ─────> [transferFrom代币] ─────> [买家支付ETH] ─────> [转移代币给买家]
                                │                           │                           │
                                ▼                           ▼                           ▼
                         [创建订单记录] ─────> [标记订单已完成] ─────> [ETH转给卖家]
                                │                           │                           │
                                ▼                           ▼                           ▼
                         [emit OrderCreated]        [emit OrderFilled]        [订单关闭]
```

---

## 🧑‍💻 张宇晨：前端开发工程师

### 4.1 负责文件清单

| 文件路径 | 文件类型 | 技术栈 | 核心职责 | 代码行数 |
|----------|----------|--------|----------|----------|
| `frontend/src/pages/Home.jsx` | React组件 | React、JSX、TailwindCSS | 首页展示（视频背景Banner） | ~50行 |
| `frontend/src/pages/Portfolio.jsx` | React组件 | React、react-router-dom、Web3 | 持仓管理（移除转让份额按钮） | ~150行 |
| `frontend/src/pages/Assets.jsx` | React组件 | React、状态管理、异步数据 | 资产列表 | ~120行 |
| `frontend/src/pages/PropertyDetail.jsx` | React组件 | React、useParams、表单处理 | 房产详情与交易（链上交易记录） | ~200行 |
| `frontend/src/pages/Admin.jsx` | React组件 | React、权限控制、交易处理 | 管理后台 | ~200行 |
| `frontend/src/pages/AddProperty.jsx` | React组件 | React、表单验证、Web3 | 添加资产 | ~150行 |
| `frontend/src/pages/Game.jsx` | React组件 | React、状态管理、游戏逻辑 | 游戏模块（拙政园寻宝） | ~600行 |
| `frontend/src/pages/Market.jsx` | React组件 | React、useSearchParams | 交易市场（一级/二级市场切换） | ~68行 |
| `frontend/src/pages/Marketplace.jsx` | React组件 | React、订单管理 | 二级市场交易 | ~491行 |
| `frontend/src/components/Header.jsx` | React组件 | React、导航、钱包连接 | 顶部导航（玉佩Logo+链接跳转） | ~250行 |
| `frontend/src/components/Banner.jsx` | React组件 | React、视频背景、CSS动画 | 首页横幅（视频背景） | ~69行 |
| `frontend/src/components/Footer.jsx` | React组件 | React、布局 | 页脚（同步玉佩Logo） | ~72行 |
| `frontend/src/components/HotAssets.jsx` | React组件 | React、卡片布局 | 热门资产展示 | ~172行 |
| `frontend/src/components/NewsList.jsx` | React组件 | React、列表渲染 | 新闻列表（日期更新为2026） | ~50行 |
| `frontend/src/components/PropertyModal.jsx` | React组件 | React、模态框 | 房产弹窗 | ~60行 |
| `frontend/src/index.css` | CSS | TailwindCSS指令、自定义主题 | 全局样式 | ~50行 |

### 4.2 实现功能描述

张宇晨作为前端开发工程师，负责整个用户界面的设计与实现，具体实现的功能包括：

#### (0) 品牌视觉设计
- **玉佩Logo设计**：设计并实现红色玉佩造型Logo，包含"古韵"文字
- **多层同心圆**：三层同心圆设计，模拟玉佩纹理
- **发光效果**：添加红色渐变发光效果，增强视觉冲击力
- **悬停动画**：实现Logo悬停时的缩放和旋转动画
- **Header和Footer同步**：确保顶部导航和底部页脚的Logo样式一致
- **链接跳转**：Logo和品牌名称可点击跳转到首页

#### (1) 首页展示功能
- **横幅展示**：实现带有视频背景的首页横幅，展示平台品牌形象
- **热门资产**：展示平台热门房产资产卡片列表
- **新闻资讯**：展示市场资讯和公告信息（日期更新为2026年）
- **导航菜单**：提供平台各功能模块的导航入口

#### (2) 资产浏览功能
- **交易市场**：一级市场（资产认购）和二级市场（份额交易）切换
- **资产列表**：展示所有房产资产的卡片列表
- **资产筛选**：支持按不同条件筛选房产
- **资产搜索**：支持关键词搜索房产
- **资产详情**：点击进入房产详情页面

#### (3) 持仓管理功能
- **持仓列表**：展示用户持有的所有房产份额
- **持仓统计**：显示总资产价值和收益率
- **份额查看**：查看每个房产的持有份额和估值
- **快速操作**：提供快捷购买和赎回入口
- **移除转让份额**：根据需求删除了转让份额按钮

#### (4) 房产交易功能
- **购买份额**：支持输入购买数量，计算价格，发起购买交易
- **赎回份额**：支持输入赎回数量，发起赎回交易
- **交易确认**：显示交易详情，确认交易信息
- **交易结果**：展示交易成功或失败的结果
- **链上交易记录**：自动从区块链获取Transfer事件，展示完整的交易历史
- **交易类型识别**：智能识别买入和赎回交易，使用不同颜色标识
- **交易哈希展示**：显示完整交易哈希，支持悬停查看详情
- **时间戳格式化**：将区块时间戳转换为可读的日期时间格式
- **数量显示**：正确处理BigInt类型，显示准确的交易份额数量
- **面包屑导航**：在房产图片下方显示导航路径，支持点击跳转

#### (5) 添加资产功能
- **表单填写**：填写房产信息（地址、面积、估值、份额等）
- **表单验证**：校验输入数据的有效性
- **提交上链**：将房产信息提交到区块链

#### (6) 管理后台功能
- **房主提现**：房主提取合约资金
- **合约更新**：更新逻辑合约地址
- **权限提示**：显示操作权限提示信息

#### (7) 通用组件
- **头部导航**：包含Logo、导航链接、钱包连接、余额显示、账户切换
- **页脚组件**：包含版权信息、联系方式、同步Logo
- **模态框组件**：用于展示弹窗内容
- **加载状态**：展示数据加载中的状态

#### (8) 游戏模块 - 拙政园寻宝游戏
- **游戏背景**：江南园林主题的益智小游戏
- **游戏机制**：玩家操控古代文人角色，穿越园林找到藏宝阁
- **关卡系统**：3个关卡，难度递增
- **通关奖励**：连续通过3关获得1张认购券
- **操作方式**：支持键盘方向键/WASD和点击操作
- **数据持久化**：使用localStorage保存游戏进度和分数

#### (9) 认购券系统
- **获取方式**：通过游戏通关获得（连续通过3关获得1张）
- **存储方式**：localStorage存储，键为`gameCoupons`
- **使用场景**：购买房产份额时抵扣ETH
- **使用限制**：每张认购券可抵扣1 ETH

### 4.3 核心文件技术分析

#### 4.3.1 `frontend/src/pages/Portfolio.jsx` - 持仓页面

**技术要点**：
- React Hooks（useState、useEffect）
- 异步数据获取
- 条件渲染
- 列表映射

**状态管理**：
```jsx
const [properties, setProperties] = useState([]);
const [loading, setLoading] = useState(true);
```

**核心逻辑**：
```jsx
useEffect(() => {
    loadPortfolio();
}, []);

const loadPortfolio = async () => {
    setLoading(true);
    const data = await getOwnerProperties();
    setProperties(data);
    setLoading(false);
};
```

**关键技术点**：
- ✅ `useState`：管理组件状态
- ✅ `useEffect`：处理副作用（数据获取）
- ✅ 异步函数：使用async/await处理Promise
- ✅ 条件渲染：根据loading状态显示不同内容
- ✅ 列表渲染：使用map函数渲染数组
- ✅ 移除转让份额按钮：简化界面

---

#### 4.3.2 `frontend/src/pages/PropertyDetail.jsx` - 房产详情页面

**技术要点**：
- URL参数获取（useParams）
- 表单处理
- 购买/赎回逻辑切换
- 交易状态管理
- 链上交易记录展示
- 面包屑导航

**状态管理**：
```jsx
const [property, setProperty] = useState(null);
const [amount, setAmount] = useState('');
const [actionType, setActionType] = useState('buy');
const [isProcessing, setIsProcessing] = useState(false);
const [showSuccess, setShowSuccess] = useState(false);
const [userCoupons, setUserCoupons] = useState(0);
const [useCoupon, setUseCoupon] = useState(false);
const [transactions, setTransactions] = useState([]);
```

**核心逻辑**：
```jsx
const { id } = useParams(); // 获取URL参数

const handleSubmit = async () => {
    // 输入验证
    if (!amount || parseFloat(amount) <= 0) {
        alert('请输入有效的份额数量');
        return;
    }

    // 钱包连接检查
    let currentAccount = getCurrentAccount();
    if (!currentAccount) {
        const result = await connectWallet();
        if (!result.success) {
            alert(result.error);
            return;
        }
    }

    // 购买/赎回逻辑
    if (actionType === 'buy') {
        // 购买份额（支持认购券抵扣）
        const tx = await buyShare(property.address, parseFloat(amount), {
            value: discountedPrice.toString()
        });
    } else {
        // 赎回份额
        const tx = await redeemShare(property.address, parseFloat(amount));
    }
};
```

**关键技术点**：
- ✅ `useParams`：获取URL参数
- ✅ 表单验证：检查输入有效性
- ✅ 钱包连接：确保用户已连接钱包
- ✅ 条件分支：根据actionType执行不同逻辑
- ✅ 异步交易：处理区块链交易
- ✅ 链上交易记录：获取Transfer事件并解析

---

#### 4.3.3 `frontend/src/components/Header.jsx` - 顶部导航

**技术要点**：
- 导航链接
- 钱包连接状态
- 账户余额显示
- 响应式设计
- 玉佩Logo设计
- 账户切换功能

**核心逻辑**：
```jsx
const [account, setAccount] = useState(null);
const [balances, setBalances] = useState({});

useEffect(() => {
    const acc = getCurrentAccount();
    if (acc) {
        setAccount(acc);
        loadBalances();
    }
}, []);

const handleConnect = async () => {
    const result = await connectWallet();
    if (result.success) {
        setAccount(result.account);
        loadBalances();
    }
};
```

**关键技术点**：
- ✅ 钱包状态追踪
- ✅ 余额实时更新（多账户支持）
- ✅ 地址格式化（显示前6后4位）
- ✅ 响应式导航菜单
- ✅ 测试账户切换
- ✅ 玉佩Logo设计与跳转

---

#### 4.3.4 `frontend/src/pages/Game.jsx` - 游戏模块

**技术要点**：
- Canvas绘制
- 游戏循环
- 碰撞检测
- 关卡系统
- localStorage数据持久化

**核心逻辑**：
```jsx
const [gameState, setGameState] = useState('menu'); // menu, playing, win, lose
const [level, setLevel] = useState(1);
const [score, setScore] = useState(0);
const [coupons, setCoupons] = useState(parseInt(localStorage.getItem('gameCoupons') || '0'));

const handleGameWin = () => {
    if (level >= 3) {
        const newCoupons = coupons + 1;
        setCoupons(newCoupons);
        localStorage.setItem('gameCoupons', newCoupons.toString());
    }
};
```

**关键技术点**：
- ✅ Canvas游戏渲染
- ✅ 键盘事件监听
- ✅ 碰撞检测算法
- ✅ 关卡进度管理
- ✅ 认购券奖励系统
- ✅ 数据持久化

---

#### 4.3.5 `frontend/src/index.css` - 全局样式

**技术要点**：
- TailwindCSS指令
- 自定义主题变量
- 全局样式重置

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --primary: #1a4d3e;
  --accent: #e85d75;
  --background: #fdf8f3;
  --text: #2d3748;
  --text-light: #718096;
}

body {
  font-family: 'Noto Serif SC', 'Microsoft YaHei', serif;
  background-color: var(--background);
}
```

**关键技术点**：
- ✅ TailwindCSS基础指令
- ✅ CSS变量定义主题色
- ✅ 字体设置（古风风格）
- ✅ 全局背景色

---

## 🧑‍💻 曾明伟：全栈/Web3工程师

### 5.1 负责文件清单

| 文件路径 | 文件类型 | 技术栈 | 核心职责 | 代码行数 |
|----------|----------|--------|----------|----------|
| `frontend/src/utils/web3.js` | JavaScript模块 | Web3.js、ethers.js、Solidity ABI | 区块链交互工具函数（含链上交易记录） | ~600行 |
| `frontend/src/App.jsx` | React组件 | React、react-router-dom | 路由配置 | ~172行 |
| `frontend/vite.config.js` | Vite配置 | Vite、代理配置 | 构建工具配置 | ~20行 |
| `frontend/tailwind.config.js` | Tailwind配置 | TailwindCSS | 样式框架配置 | ~20行 |

### 5.2 实现功能描述

曾明伟作为全栈/Web3工程师，负责前端与区块链的交互集成，具体实现的功能包括：

#### (1) Web3初始化与配置
- **环境检测**：区分浏览器钱包环境（MetaMask）和测试环境（本地节点）
- **Provider配置**：配置Web3 Provider，连接到区块链网络
- **账户管理**：获取当前连接的钱包账户地址
- **合约实例化**：创建合约实例，配置合约ABI和地址

#### (2) 钱包连接功能
- **连接钱包**：调用MetaMask API连接钱包
- **账户切换**：监听账户切换事件，支持测试账户切换
- **网络切换**：监听网络切换事件，自动重新初始化合约
- **余额查询**：查询用户ETH余额，支持多账户余额显示
- **测试账户系统**：内置20个测试账户，支持快速切换
- **余额实时更新**：账户切换时自动更新余额显示

#### (3) 数据获取功能
- **获取所有房产**：从工厂合约获取所有房产合约地址列表
- **获取房产详情**：查询单个房产的详细信息（地址、面积、估值、份额等）
- **获取持仓信息**：查询用户在每个房产中的持有份额
- **获取用户房产**：查询用户创建的房产列表

#### (4) 交易处理功能
- **购买份额**：构建购买交易，签名并广播到区块链
- **赎回份额**：构建赎回交易，签名并广播到区块链
- **添加房产**：构建添加房产交易，将新房产上链
- **房主提现**：构建提现交易，提取合约资金

#### (5) 交易签名与广播
- **Gas估算**：预估交易所需Gas费用
- **交易签名**：使用ethers.js签名交易
- **交易广播**：发送签名后的交易到区块链
- **交易确认**：等待交易确认并返回结果

#### (6) 链上交易记录
- **事件查询**：获取Transfer事件历史记录
- **交易类型识别**：智能判断买入和赎回交易
- **数据解析**：将原始事件数据转换为可读格式
- **时间戳转换**：从区块获取准确交易时间
- **BigInt处理**：正确处理Web3.js v4返回的BigInt类型

#### (7) 认购券系统集成
- **获取认购券**：从localStorage读取游戏获得的认购券数量
- **使用认购券**：购买份额时抵扣ETH金额
- **更新认购券**：使用后减少认购券数量并同步到localStorage
- **状态管理**：管理认购券的获取和消耗逻辑

#### (8) 应用配置
- **路由配置**：配置前端应用的页面路由
- **构建配置**：配置Vite构建工具
- **样式配置**：配置TailwindCSS主题

### 5.3 核心文件技术分析

#### 5.3.1 `frontend/src/utils/web3.js` - Web3工具函数

**技术架构**：

```
┌─────────────────────────────────────────────────────────────┐
│                    web3.js 模块结构                         │
├─────────────────────────────────────────────────────────────┤
│  1. 全局变量: web3, currentAccount, contracts              │
│  2. 测试账户: TEST_ACCOUNTS (20个测试账户)                  │
│  3. 合约ABI: TOKEN_PROXY_ABI, TOKEN_FACTORY_ABI            │
│  4. 初始化函数: initWeb3(), connectWallet()                │
│  5. 数据获取函数: getAllProperties(), getPropertyInfo()     │
│  6. 交易函数: buyShare(), redeemShare(), withdraw()        │
│  7. 链上记录: getChainTransactionHistory()                 │
│  8. 辅助函数: getUserBalance(), updateUserPortfolio()      │
└─────────────────────────────────────────────────────────────┘
```

**核心函数详解**：

##### (1) Web3初始化

```javascript
let web3;
let currentAccount;
const TEST_ACCOUNTS = [
    { address: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266', privateKey: '0xac0974bec39a17e36ba4a6b4d238ff9479ba4e7b' },
    // ... 更多测试账户
];

export async function initWeb3() {
    if (window.ethereum) {
        // 浏览器钱包环境
        web3 = new Web3(window.ethereum);
        await window.ethereum.enable();
        const accounts = await web3.eth.getAccounts();
        currentAccount = accounts[0];
    } else {
        // 测试环境（本地节点）
        web3 = new Web3(new Web3.providers.HttpProvider('http://localhost:8545'));
        currentAccount = TEST_ACCOUNTS[0].address;
    }
}
```

**技术要点**：
- ✅ 环境检测：区分浏览器钱包和测试环境
- ✅ Provider配置：使用MetaMask或本地节点
- ✅ 账户管理：自动获取当前账户
- ✅ 测试账户：内置测试账户支持

##### (2) 合约ABI定义

```javascript
const TOKEN_PROXY_ABI = [
    { inputs: [], name: 'id', outputs: [{ name: '', type: 'string' }], type: 'function', stateMutability: 'view' },
    { inputs: [], name: 'i_address', outputs: [{ name: '', type: 'string' }], type: 'function', stateMutability: 'view' },
    { inputs: [], name: 'area', outputs: [{ name: '', type: 'uint256' }], type: 'function', stateMutability: 'view' },
    { inputs: [], name: 'value', outputs: [{ name: '', type: 'uint256' }], type: 'function', stateMutability: 'view' },
    { inputs: [], name: 'share', outputs: [{ name: '', type: 'uint256' }], type: 'function', stateMutability: 'view' },
    { inputs: [{ name: '_to', type: 'address' }], name: 'buyShare', outputs: [], type: 'function', stateMutability: 'payable' },
    { inputs: [], name: 'withdraw', outputs: [], type: 'function', stateMutability: 'nonpayable' },
    { inputs: [{ name: '_owner', type: 'address' }], name: 'balanceOf', outputs: [{ name: '', type: 'uint256' }], type: 'function', stateMutability: 'view' },
    { inputs: [{ name: '_to', type: 'address' }, { name: '_value', type: 'uint256' }], name: 'transfer', outputs: [{ name: '', type: 'bool' }], type: 'function', stateMutability: 'nonpayable' },
    { anonymous: false, inputs: [
        { indexed: true, name: 'from', type: 'address' },
        { indexed: true, name: 'to', type: 'address' },
        { indexed: false, name: 'value', type: 'uint256' }
    ], name: 'Transfer', type: 'event' },
];
```

**技术要点**：
- ✅ ABI定义：合约接口描述
- ✅ 状态可变性：view/payable/nonpayable
- ✅ 参数类型：address, uint256, string等
- ✅ 事件定义：包含Transfer事件用于交易记录

##### (3) 购买份额

```javascript
export async function buyShare(propertyAddress, amount, options = {}) {
    if (!currentAccount) throw new Error('请先连接账户');
    if (!web3) throw new Error('Web3未初始化');

    const contract = new web3.eth.Contract(TOKEN_PROXY_ABI, propertyAddress);
    const data = contract.methods.buyShare(currentAccount).encodeABI();
    
    const nonce = await web3.eth.getTransactionCount(currentAccount);
    const estimatedGas = await web3.eth.estimateGas({
        from: currentAccount,
        to: propertyAddress,
        data: data,
        value: options.value ? web3.utils.toWei(options.value, 'ether') : '0',
    });
    
    // 使用ethers.js签名交易（测试环境）
    const account = TEST_ACCOUNTS.find(acc => acc.address === currentAccount);
    const wallet = new ethers.Wallet(account.privateKey);
    
    const ethersTx = {
        to: propertyAddress,
        data: data,
        value: options.value ? ethers.parseEther(options.value) : 0,
        gasLimit: BigInt(Number(estimatedGas) + 100000),
        nonce: BigInt(nonce),
        chainId: BigInt(await web3.eth.net.getId()),
        maxFeePerGas: ethers.parseUnits('20', 'gwei'),
        maxPriorityFeePerGas: ethers.parseUnits('5', 'gwei'),
    };
    
    const signedTx = await wallet.signTransaction(ethersTx);
    const tx = await web3.eth.sendSignedTransaction(signedTx);

    return tx;
}
```

**技术要点**：
- ✅ 合约实例化：创建Web3合约对象
- ✅ ABI编码：将函数调用编码为字节数据
- ✅ Gas估算：预估交易Gas消耗
- ✅ 交易签名：使用ethers.js签名
- ✅ 交易广播：发送签名后的交易
- ✅ 测试账户支持：自动使用测试账户私钥签名

##### (4) 获取链上交易记录

```javascript
export async function getChainTransactionHistory(propertyAddress) {
    if (!web3) return [];
    
    try {
        const contract = new web3.eth.Contract(TOKEN_PROXY_ABI, propertyAddress);
        
        const events = await contract.getPastEvents('Transfer', {
            fromBlock: 0,
            toBlock: 'latest'
        });
        
        const transactions = await Promise.all(events.map(async (event, index) => {
            const from = event.returnValues.from.toLowerCase();
            const to = event.returnValues.to.toLowerCase();
            const contractAddr = propertyAddress.toLowerCase();
            const zeroAddr = '0x0000000000000000000000000000000000000000';
            
            let type = 'buy';
            if (from === contractAddr && to !== zeroAddr) {
                type = 'buy';      // 合约→用户 = 买入
            } else if (from !== zeroAddr && to === contractAddr) {
                type = 'sell';     // 用户→合约 = 赎回
            }
            
            let blockTimestamp;
            try {
                const block = await web3.eth.getBlock(event.blockNumber);
                blockTimestamp = Number(block.timestamp);
            } catch (e) {
                blockTimestamp = Math.floor(Date.now() / 1000);
            }
            
            const value = event.returnValues.value;
            const amount = typeof value === 'bigint' ? Number(value) : parseInt(value.toString());
            
            return {
                id: index + 1,
                type: type,
                amount: amount,
                timestamp: new Date(blockTimestamp * 1000).toLocaleString('zh-CN'),
                hash: event.transactionHash,
                from: event.returnValues.from,
                to: event.returnValues.to
            };
        }));
        
        return transactions.filter(tx => tx.amount > 0 && (tx.type === 'buy' || tx.type === 'sell')).slice(0, 20);
    } catch (error) {
        console.error('获取链上交易记录失败:', error);
        return [];
    }
}
```

**技术要点**：
- ✅ 事件查询：使用getPastEvents获取Transfer历史事件
- ✅ 交易类型识别：根据from和to地址智能判断买入/赎回
- ✅ 区块时间戳获取：从区块信息中获取准确的交易时间
- ✅ BigInt处理：正确处理Web3.js v4返回的BigInt类型
- ✅ 数据过滤：过滤无效交易（金额为0）和非买卖交易
- ✅ 结果限制：最多返回20条记录

##### (5) 获取所有房产

```javascript
export async function getAllProperties() {
    const contracts = getContracts();
    if (!contracts.tokenFactory) return [];

    const count = await contracts.tokenFactory.methods.getAllPropertiesLength().call();
    const properties = [];

    for (let i = 0; i < count; i++) {
        const address = await contracts.tokenFactory.methods.allProperties(i).call();
        const info = await getPropertyInfo(address);
        if (info) {
            properties.push(info);
        }
    }

    return properties;
}
```

**技术要点**：
- ✅ 批量查询：遍历所有房产合约
- ✅ 数据聚合：获取每个房产的详细信息
- ✅ 异步处理：并行获取多个合约数据

##### (6) 获取房产详情

```javascript
export async function getPropertyInfo(propertyAddress) {
    try {
        const contract = new web3.eth.Contract(TOKEN_PROXY_ABI, propertyAddress);
        const [id, i_address, area, value, share, availableShare, userBalance] = await Promise.all([
            contract.methods.id().call(),
            contract.methods.i_address().call(),
            contract.methods.area().call(),
            contract.methods.value().call(),
            contract.methods.share().call(),
            contract.methods.getShare().call(),
            contract.methods.balanceOf(currentAccount || TEST_ACCOUNTS[0].address).call(),
        ]);

        return {
            id,
            address: propertyAddress,
            propertyAddress: i_address,
            area: Number(area),
            value: web3.utils.fromWei(value, 'ether'),
            share: Number(share),
            availableShare: Number(availableShare),
            userShare: Number(userBalance),
            progress: Math.round(((Number(share) - Number(availableShare)) / Number(share)) * 100),
        };
    } catch (error) {
        console.error('获取房产信息失败:', error);
        return null;
    }
}
```

**技术要点**：
- ✅ 并行调用：使用Promise.all同时获取多个数据
- ✅ 单位转换：将wei转换为ether
- ✅ 进度计算：自动计算认购进度百分比
- ✅ 错误处理：捕获并记录异常

---

#### 5.3.2 `frontend/src/App.jsx` - 路由配置

**技术要点**：
- React Router v6配置
- 页面路由定义
- 全局布局组件
- 路由动画过渡

```jsx
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom';

function AnimatedRoutes() {
    const location = useLocation();
    const [isTransitioning, setIsTransitioning] = useState(false);

    useEffect(() => {
        setIsTransitioning(true);
        const timer = setTimeout(() => setIsTransitioning(false), 300);
        return () => clearTimeout(timer);
    }, [location.pathname]);

    return (
        <div className={`relative min-h-[calc(100vh-120px)] transition-opacity duration-300 ${isTransitioning ? 'opacity-0' : 'opacity-100'}`}>
            <Routes location={location}>
                <Route path="/" element={<Home />} />
                <Route path="/market" element={<Market />} />
                <Route path="/assets" element={<Market />} />
                <Route path="/marketplace" element={<Market />} />
                <Route path="/portfolio" element={<Portfolio />} />
                <Route path="/property/:id" element={<PropertyDetail />} />
                <Route path="/add-property" element={<AddProperty />} />
                <Route path="/admin" element={<Admin />} />
                <Route path="/game" element={<Game />} />
                <Route path="/news" element={<News />} />
                <Route path="/notices" element={<Notices />} />
            </Routes>
        </div>
    );
}

function App() {
    return (
        <BrowserRouter>
            <div className="min-h-screen bg-background">
                <Header />
                <AnimatedRoutes />
                <Footer />
            </div>
        </BrowserRouter>
    );
}
```

**技术要点**：
- ✅ 路由定义：使用Routes和Route组件
- ✅ 动态路由：支持参数（如/property/:id）
- ✅ 布局组件：Header和Footer在所有页面共享
- ✅ 路由动画：页面切换时的过渡效果
- ✅ 路由别名：多个路径指向同一页面

---

#### 5.3.3 `frontend/vite.config.js` - Vite配置

**技术要点**：
- Vite插件配置
- 开发服务器配置
- 路径别名

```javascript
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
    plugins: [react()],
    resolve: {
        alias: {
            '@': '/src',
        },
    },
    server: {
        port: 5174,
        open: true,
    },
});
```

**技术要点**：
- ✅ React插件：支持JSX语法
- ✅ 路径别名：简化模块导入
- ✅ 端口配置：指定开发服务器端口

---

#### 5.3.4 二级市场交易集成

曾明伟负责实现前端与Marketplace合约的交互，包括订单创建、购买和取消功能。

##### (1) 创建挂单

```javascript
export async function createOrder(propertyAddress, shareAmount, pricePerShare) {
    if (!currentAccount) throw new Error('请先连接账户');
    if (!web3) throw new Error('Web3未初始化');

    const data = contracts.marketplace.methods
        .createOrder(propertyAddress, shareAmount, pricePerShare)
        .encodeABI();

    const nonce = await web3.eth.getTransactionCount(currentAccount);
    const estimatedGas = await web3.eth.estimateGas({
        from: currentAccount,
        to: CONTRACT_ADDRESSES.marketplace,
        data: data,
    });

    const account = TEST_ACCOUNTS.find(acc => acc.address === currentAccount);
    const wallet = new ethers.Wallet(account.privateKey);

    const ethersTx = {
        to: CONTRACT_ADDRESSES.marketplace,
        data: data,
        value: 0,
        gasLimit: BigInt(Number(estimatedGas) + 100000),
        nonce: BigInt(nonce),
        chainId: BigInt(await web3.eth.net.getId()),
        maxFeePerGas: ethers.parseUnits('20', 'gwei'),
        maxPriorityFeePerGas: ethers.parseUnits('5', 'gwei'),
    };

    const signedTx = await wallet.signTransaction(ethersTx);
    const tx = await web3.eth.sendSignedTransaction(signedTx);
    return tx;
}
```

**技术要点**：
- ✅ 订单数据编码：将订单参数编码为ABI字节数据
- ✅ Gas估算：预估交易Gas消耗
- ✅ 交易签名：使用ethers.js签名交易
- ✅ 交易广播：发送签名后的交易到区块链

##### (2) 购买订单

```javascript
export async function buyOrder(orderId) {
    if (!currentAccount) throw new Error('请先连接账户');
    if (!web3) throw new Error('Web3未初始化');

    const order = await contracts.marketplace.methods.orders(orderId).call();
    const shareAmount = parseInt(order.shareAmount);
    const pricePerShare = parseInt(order.pricePerShare);
    const totalPrice = BigInt(shareAmount) * BigInt(pricePerShare);

    const data = contracts.marketplace.methods.buyOrder(orderId).encodeABI();

    const nonce = await web3.eth.getTransactionCount(currentAccount);
    const estimatedGas = await web3.eth.estimateGas({
        from: currentAccount,
        to: CONTRACT_ADDRESSES.marketplace,
        data: data,
        value: totalPrice.toString(),
    });

    const account = TEST_ACCOUNTS.find(acc => acc.address === currentAccount);
    const wallet = new ethers.Wallet(account.privateKey);

    const ethersTx = {
        to: CONTRACT_ADDRESSES.marketplace,
        data: data,
        value: totalPrice,
        gasLimit: BigInt(Number(estimatedGas) + 100000),
        nonce: BigInt(nonce),
        chainId: BigInt(await web3.eth.net.getId()),
        maxFeePerGas: ethers.parseUnits('20', 'gwei'),
        maxPriorityFeePerGas: ethers.parseUnits('5', 'gwei'),
    };

    const signedTx = await wallet.signTransaction(ethersTx);
    const tx = await web3.eth.sendSignedTransaction(signedTx);
    return tx;
}
```

**技术要点**：
- ✅ 订单查询：先获取订单详情计算总价
- ✅ ETH支付：携带足够ETH购买订单
- ✅ 原子交易：订单成交后自动转移代币和ETH

##### (3) 获取挂单列表

```javascript
export async function getActiveOrders() {
    if (!contracts.marketplace) return [];

    const orders = await contracts.marketplace.methods.getActiveOrders().call();
    return orders.map(order => ({
        orderId: parseInt(order.orderId),
        seller: order.seller,
        propertyAddress: order.propertyAddress,
        shareAmount: parseInt(order.shareAmount),
        pricePerShare: parseInt(order.pricePerShare),
        isActive: order.isActive,
        createdAt: parseInt(order.createdAt),
    })).filter(order => !isNaN(order.orderId) && order.isActive);
}
```

**技术要点**：
- ✅ 数据解析：将原始数据转换为可读格式
- ✅ 数据过滤：只返回有效订单
- ✅ 类型转换：将BigInt转换为Number

---

#### 5.3.5 网络切换监听与自动重连

曾明伟实现了完善的网络切换监听机制，确保应用在网络切换时能自动重新初始化。

```javascript
export function setNetworkChangeCallback(callback) {
    networkChangeCallback = callback;
}

export async function initWeb3(accountIndex = 0) {
    try {
        let useLocalNode = false;
        
        if (window.ethereum) {
            try {
                web3 = new Web3(window.ethereum);
                
                // 监听账户切换
                window.ethereum.on('accountsChanged', async (accounts) => {
                    console.log('账户已切换:', accounts);
                    if (accounts.length > 0) {
                        currentAccount = accounts[0];
                        if (accountChangeCallback) {
                            accountChangeCallback(currentAccount);
                        }
                    }
                });
                
                // 监听网络切换
                window.ethereum.on('chainChanged', async (chainId) => {
                    console.log('网络已切换:', chainId);
                    const newNetworkId = parseInt(chainId, 16);
                    currentNetworkId = newNetworkId;
                    
                    if (networkChangeCallback) {
                        networkChangeCallback(newNetworkId);
                    }
                    
                    // 自动重新初始化合约
                    await initContracts();
                    
                    if (accountChangeCallback && currentAccount) {
                        accountChangeCallback(currentAccount);
                    }
                });
                
                await window.ethereum.enable();
                const accounts = await web3.eth.getAccounts();
                if (accounts.length > 0) {
                    currentAccount = accounts[0];
                }
                
                // 检查网络是否为本地网络
                const networkId = await web3.eth.net.getId();
                if (networkId !== 31337) {
                    console.log(`当前网络 ${networkId} 不是本地网络，切换到本地节点`);
                    useLocalNode = true;
                }
            } catch (error) {
                console.log('MetaMask连接失败，使用本地节点:', error.message);
                useLocalNode = true;
            }
        } else {
            useLocalNode = true;
        }
        
        // 使用本地节点
        if (useLocalNode) {
            web3 = new Web3(new Web3.providers.HttpProvider(LOCAL_NODE_URL));
            currentAccount = TEST_ACCOUNTS[accountIndex].address;
        }
        
        const networkId = await web3.eth.net.getId();
        currentNetworkId = networkId;
        console.log('连接到网络:', networkId);
        
        await initContracts();
        
        if (accountChangeCallback) {
            accountChangeCallback(currentAccount);
        }
        
        if (networkChangeCallback) {
            networkChangeCallback(networkId);
        }
        
        return { success: true, account: currentAccount, networkId };
    } catch (error) {
        console.error('Web3初始化失败:', error);
        return { success: false, error: error.message };
    }
}
```

**技术要点**：
- ✅ 账户切换监听：自动更新当前账户
- ✅ 网络切换监听：自动重新初始化合约
- ✅ 网络检测：自动切换到本地节点（开发环境）
- ✅ 回调机制：通知上层组件状态变化

---

#### 5.3.6 测试账户余额监控

曾明伟实现了测试账户余额监控功能，支持快速切换测试账户并显示余额。

```javascript
const TEST_ACCOUNTS = [
    { address: '0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266', privateKey: '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80' },
    { address: '0x70997970C51812dc3A010C7d01b50e0d17dc79C8', privateKey: '0x59c6995e998f97a5a0044966f0945389dc9e86dae88c7a8412f4603b6b78690d' },
];

export function getTestAccounts() {
    return TEST_ACCOUNTS;
}

export async function getBalance(address) {
    if (!web3) return '0';
    try {
        const balance = await web3.eth.getBalance(address);
        return web3.utils.fromWei(balance, 'ether');
    } catch (error) {
        console.error('获取余额失败:', error);
        return '0';
    }
}

export async function connectWallet(accountIndex = 0) {
    try {
        if (!web3) {
            await initWeb3(accountIndex);
        } else {
            currentAccount = TEST_ACCOUNTS[accountIndex].address;
            
            const balance = await web3.eth.getBalance(currentAccount);
            console.log('账户切换:', currentAccount, '余额:', web3.utils.fromWei(balance, 'ether'), 'ETH');
            
            if (accountChangeCallback) {
                accountChangeCallback(currentAccount);
            }
        }
        
        return { success: true, account: currentAccount };
    } catch (error) {
        console.error('切换账户失败:', error);
        return { success: false, error: error.message };
    }
}
```

**技术要点**：
- ✅ 测试账户管理：内置多个测试账户
- ✅ 余额查询：实时获取账户ETH余额
- ✅ 账户切换：支持快速切换测试账户
- ✅ 回调通知：账户切换时通知上层组件

---

#### 5.3.7 错误处理与异常机制

曾明伟实现了完善的错误处理机制，确保交易失败时能正确处理。

```javascript
export async function buyShare(propertyAddress, amount, options = {}) {
    if (!currentAccount) throw new Error('请先连接账户');
    if (!web3) throw new Error('Web3未初始化');

    try {
        console.log('=== buyShare 调试 ===');
        console.log('当前账户:', currentAccount);
        console.log('房产合约地址:', propertyAddress);
        console.log('购买数量:', amount);

        const contract = new web3.eth.Contract(TOKEN_PROXY_ABI, propertyAddress);
        const data = contract.methods.buyShare(currentAccount).encodeABI();
        
        const nonce = await web3.eth.getTransactionCount(currentAccount);
        const valueInWei = options.value ? web3.utils.toWei(options.value, 'ether') : '0';
        
        const estimatedGas = await web3.eth.estimateGas({
            from: currentAccount,
            to: propertyAddress,
            data: data,
            value: valueInWei,
        });
        
        const account = TEST_ACCOUNTS.find(acc => acc.address === currentAccount);
        if (!account) {
            throw new Error('找不到账户私钥');
        }
        
        const wallet = new ethers.Wallet(account.privateKey);
        
        const ethersTx = {
            to: propertyAddress,
            data: data,
            value: options.value ? ethers.parseEther(options.value) : 0,
            gasLimit: BigInt(Number(estimatedGas) + 100000),
            nonce: BigInt(nonce),
            chainId: BigInt(await web3.eth.net.getId()),
            maxFeePerGas: ethers.parseUnits('20', 'gwei'),
            maxPriorityFeePerGas: ethers.parseUnits('5', 'gwei'),
        };
        
        const signedTx = await wallet.signTransaction(ethersTx);
        const tx = await web3.eth.sendSignedTransaction(signedTx);
        
        return tx;
    } catch (error) {
        console.error('=== buyShare 错误 ===');
        console.error('错误类型:', typeof error);
        console.error('错误消息:', error.message);
        console.error('错误代码:', error.code);
        console.error('错误数据:', error.data);
        if (error.response) {
            console.error('响应数据:', error.response);
        }
        throw new Error('购买失败: ' + (error.message || '未知错误'));
    }
}
```

**技术要点**：
- ✅ 参数验证：检查账户和Web3状态
- ✅ 日志记录：详细的调试日志
- ✅ 异常捕获：捕获并记录所有错误
- ✅ 错误传播：将错误信息向上传播
- ✅ 错误格式化：提供清晰的错误消息

---

#### 5.3.8 本地存储数据管理

曾明伟实现了基于localStorage的数据持久化管理，包括用户持仓、认购券和交易记录。

##### (1) 用户持仓管理

```javascript
export function getUserPortfolio() {
    const saved = localStorage.getItem('userPortfolio');
    if (saved) {
        return JSON.parse(saved);
    }
    // 默认持仓数据
    const initialPortfolio = {
        FR001: { amount: 100, propertyAddress: '北京·南锣鼓巷四合院', ... },
        FR002: { amount: 50, propertyAddress: '苏州·留园景观房', ... },
    };
    localStorage.setItem('userPortfolio', JSON.stringify(initialPortfolio));
    return initialPortfolio;
}

export function updateUserPortfolio(propertyId, amountChange, propertyData, keepIfZero = false) {
    const portfolio = getUserPortfolio();
    const currentItem = portfolio[propertyId];
    const currentAmount = currentItem ? currentItem.amount : 0;
    const newAmount = Math.max(0, currentAmount + amountChange);
    
    if (newAmount > 0 || keepIfZero) {
        portfolio[propertyId] = {
            amount: newAmount,
            ...propertyData
        };
    } else {
        delete portfolio[propertyId];
    }
    
    localStorage.setItem('userPortfolio', JSON.stringify(portfolio));
    return portfolio;
}
```

**技术要点**：
- ✅ 数据持久化：使用localStorage保存数据
- ✅ 默认数据：提供初始持仓数据
- ✅ 增量更新：支持增量修改持仓
- ✅ 数据清理：自动清理零持仓

##### (2) 认购券系统

```javascript
export function getCoupons() {
    const saved = localStorage.getItem('gameCoupons');
    return saved ? parseInt(saved) : 0;
}

export function addCoupons(count) {
    const current = getCoupons();
    const newCount = current + count;
    localStorage.setItem('gameCoupons', newCount.toString());
    return newCount;
}

export function useCoupon() {
    const current = getCoupons();
    if (current <= 0) return false;
    const newCount = current - 1;
    localStorage.setItem('gameCoupons', newCount.toString());
    return true;
}
```

**技术要点**：
- ✅ 认购券获取：从游戏中获得认购券
- ✅ 认购券使用：购买份额时抵扣ETH
- ✅ 数量验证：确保有足够的认购券

---

## 🔧 技术栈总览

### 6.1 后端/区块链层

| 技术 | 版本 | 用途 | 说明 |
|------|------|------|------|
| Solidity | ^0.8.27 | 智能合约开发 | 支持内置溢出检查 |
| Hardhat | ^2.22.0 | 合约编译、测试、部署 | Ethereum开发环境 |
| OpenZeppelin | ^5.6.0 | 安全合约库 | ERC20、Ownable等 |
| Web3.js | ^4.16.0 | 区块链交互 | 前端与合约交互 |
| ethers.js | ^6.16.0 | 以太坊交互 | 交易签名和广播 |

### 6.2 前端层

| 技术 | 版本 | 用途 | 说明 |
|------|------|------|------|
| React | ^18.2.0 | 前端框架 | 组件化开发 |
| Vite | ^5.4.21 | 构建工具 | 快速开发和构建 |
| react-router-dom | ^6.20.0 | 路由管理 | 单页应用路由 |
| TailwindCSS | ^3.4.19 | CSS框架 | 实用优先的CSS |

### 6.3 工具链

| 工具 | 用途 |
|------|------|
| npm | 包管理 |
| Git | 版本控制 |
| PostCSS | CSS处理 |
| Hardhat Node | 本地测试节点 |

---

## 🔄 协作工作流程

### 7.1 开发流程

```
┌──────────────────┐     ┌──────────────────┐     ┌──────────────────┐
│  需求分析阶段    │ ──> │  技术方案设计    │ ──> │  并行开发阶段    │
│  (三人共同参与)   │     │  (陈杰主导)     │     │  (各自负责模块)  │
└──────────────────┘     └──────────────────┘     └──────────────────┘
                                                       │
                                                       ▼
┌──────────────────┐     ┌──────────────────┐     ┌──────────────────┐
│  部署上线阶段    │ <── │  联调测试阶段    │ <── │  代码审查阶段    │
│  (陈杰+曾明伟)   │     │  (张宇晨协调)     │     │  (交叉审核)      │
└──────────────────┘     └──────────────────┘     └──────────────────┘
```

### 7.2 协作规范

| 规范 | 说明 |
|------|------|
| **代码审查** | 每个PR至少需要1位其他成员审核 |
| **测试覆盖** | 合约代码需编写单元测试（覆盖率≥80%） |
| **文档更新** | 代码变更需同步更新注释和技术文档 |
| **环境同步** | 使用相同版本的依赖和工具（package-lock.json） |
| **分支管理** | 采用Git Flow：main（生产）、develop（开发）、feature/*（功能） |
| **提交规范** | 使用Conventional Commits格式 |

### 7.3 沟通机制

| 渠道 | 用途 | 频率 |
|------|------|------|
| 每日站会 | 同步进度、阻塞问题 | 每日上午 |
| 周会 | 总结进度、规划下周 | 每周五 |
| 即时通讯 | 日常沟通、问题讨论 | 随时 |
| Pull Request | 代码审查、反馈 | 按需 |

---

## 📊 项目进度追踪

### 8.1 功能模块进度

| 模块 | 子功能 | 状态 | 负责人 | 完成度 |
|------|--------|------|--------|--------|
| **智能合约** | TokenLogic | ✅ 完成 | 陈杰 | 100% |
| | TokenProxy | ✅ 完成 | 陈杰 | 100% |
| | TokenFactory | ✅ 完成 | 陈杰 | 100% |
| | 测试用例 | ⏳ 进行中 | 陈杰 | 70% |
| **前端页面** | 首页（视频背景） | ✅ 完成 | 张宇晨 | 100% |
| | 交易市场 | ✅ 完成 | 张宇晨 | 100% |
| | 资产列表 | ✅ 完成 | 张宇晨 | 100% |
| | 持仓管理 | ✅ 完成 | 张宇晨 | 100% |
| | 房产详情（链上交易记录） | ✅ 完成 | 张宇晨 | 100% |
| | 添加资产 | ✅ 完成 | 张宇晨 | 100% |
| | 管理后台 | ✅ 完成 | 张宇晨 | 100% |
| | 游戏模块（拙政园寻宝） | ✅ 完成 | 张宇晨 | 100% |
| **Web3集成** | 钱包连接 | ✅ 完成 | 曾明伟 | 100% |
| | 账户切换 | ✅ 完成 | 曾明伟 | 100% |
| | 购买份额 | ✅ 完成 | 曾明伟 | 100% |
| | 赎回份额 | ✅ 完成 | 曾明伟 | 100% |
| | 链上交易记录 | ✅ 完成 | 曾明伟 | 100% |
| | 认购券系统 | ✅ 完成 | 曾明伟 | 100% |
| **品牌设计** | 玉佩Logo（红色） | ✅ 完成 | 张宇晨 | 100% |
| | Header/Footer同步 | ✅ 完成 | 张宇晨 | 100% |
| **部署文档** | 部署脚本 | ✅ 完成 | 陈杰 | 100% |
| | 启动指南 | ✅ 完成 | 曾明伟 | 100% |
| | 运维文档 | ✅ 完成 | 曾明伟 | 100% |

### 8.2 任务燃尽图

```
完成度 (%)
    100 ┤        ████████████████████████
        │        ████████████████████████
     80 ┤        ████████████████████████
        │        ████████████████████████
     60 ┤        ████████████████████████
        │        ████████████████████████
     40 ┤        ████████████████████████
        │        ████████████████████████
     20 ┤        ████████████████████████
        │        ████████████████████████
      0 ┼────────────────────────────────
         智能合约   前端页面   Web3集成   品牌设计   部署文档
```

---

## 🚀 启动与部署指南

### 9.1 开发环境启动

#### 前置条件
- Node.js >= 18.0.0
- npm >= 9.0.0
- Git

#### 启动步骤

```bash
# 1. 克隆项目
git clone <repository-url>
cd guyun-platform

# 2. 安装后端依赖
npm install

# 3. 启动本地区块链节点（终端1）
npx hardhat node

# 4. 部署合约（终端2）
npm run deploy

# 5. 安装前端依赖（终端3）
cd frontend
npm install

# 6. 启动前端开发服务器（终端3）
npm run dev
```

#### 部署输出示例

```
TokenLogic deployed to: 0x5FbDB2315678afecb367f032d93F642f64180aa3
TokenFactory deployed to: 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512

=== 合约部署完成 ===
TokenLogic: 0x5FbDB2315678afecb367f032d93F642f64180aa3
TokenFactory: 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512

请更新 frontend/src/utils/web3.js 中的合约地址
```

### 9.2 生产环境构建

```bash
cd frontend
npm run build

# 构建产物输出到 dist/ 目录
# 使用 nginx 或其他静态服务器托管
```

### 9.3 环境变量配置

在 `frontend/.env` 文件中配置：

```env
VITE_APP_TITLE=古韵资产数字化平台
VITE_BLOCKCHAIN_URL=http://localhost:8545
VITE_TOKEN_FACTORY_ADDRESS=0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
```

---

## 📋 功能清单

### 10.1 核心功能

| 功能模块 | 功能描述 | 状态 | 关联合约/文件 |
|----------|----------|------|---------------|
| **钱包连接** | 连接MetaMask钱包，获取账户信息 | ✅ 完成 | `web3.js`, `Header.jsx` |
| **账户切换** | 支持测试账户切换，实时更新余额 | ✅ 完成 | `web3.js`, `Header.jsx` |
| **网络监听** | 监听网络切换，自动重新初始化合约 | ✅ 完成 | `web3.js` |
| **资产浏览** | 浏览平台所有房产资产列表 | ✅ 完成 | `Assets.jsx`, `TokenFactory` |
| **交易市场** | 一级市场（认购）和二级市场（交易）切换 | ✅ 完成 | `Market.jsx` |
| **份额购买** | 购买房产份额代币，支持认购券抵扣 | ✅ 完成 | `PropertyDetail.jsx`, `TokenProxy.buyShare` |
| **份额赎回** | 赎回房产份额代币 | ✅ 完成 | `PropertyDetail.jsx`, `TokenProxy.transfer` |
| **链上交易记录** | 从区块链获取并展示完整的交易历史 | ✅ 完成 | `PropertyDetail.jsx`, `web3.js`, `TokenProxy.Transfer` |
| **持仓管理** | 查看个人持仓及收益（移除转让份额） | ✅ 完成 | `Portfolio.jsx`, `TokenProxy.balanceOf` |
| **添加资产** | 发布新房产资产上链 | ✅ 完成 | `AddProperty.jsx`, `TokenFactory.addProperty` |
| **房主提现** | 提取合约资金到房主钱包 | ✅ 完成 | `Admin.jsx`, `TokenProxy.withdraw` |
| **合约管理** | 更新逻辑合约地址 | ✅ 完成 | `Admin.jsx`, `TokenFactory.update` |
| **品牌Logo** | 红色玉佩造型Logo，含"古韵"文字，支持跳转 | ✅ 完成 | `Header.jsx`, `Footer.jsx` |
| **二级市场交易** | 挂单、购买、取消份额订单 | ✅ 完成 | `Marketplace.sol`, `Marketplace.jsx` |

### 10.2 辅助功能

| 功能模块 | 功能描述 | 状态 |
|----------|----------|------|
| 新闻资讯 | 展示市场资讯和公告，日期更新为2026年 | ✅ 完成 |
| 游戏模块 | 拙政园寻宝游戏，通关获得认购券 | ✅ 完成 |
| 认购券系统 | 游戏获得的认购券可用于购买份额时抵扣ETH | ✅ 完成 |
| 响应式布局 | 适配不同屏幕尺寸 | ✅ 完成 |
| 导航优化 | 导航栏居中，移动端菜单优化 | ✅ 完成 |

---

## 📝 成员分工总结

### 陈杰（智能合约工程师）
**核心贡献**：
- 设计并实现了基于代理模式和工厂模式的合约架构
- 实现了完整的份额交易逻辑（购买、赎回、提现）
- 设计并实现了Marketplace二级市场合约，支持份额订单簿交易
- 确保合约安全性和可升级性
- 编写部署脚本和测试框架

### 张宇晨（前端开发工程师）
**核心贡献**：
- 设计并实现了古风风格的用户界面
- 实现了所有页面组件和通用组件
- 设计了红色玉佩Logo和品牌视觉
- 实现了拙政园寻宝游戏和认购券系统
- 优化了导航布局和移动端适配

### 曾明伟（全栈/Web3工程师）
**核心贡献**：
- 集成Web3.js和ethers.js实现区块链交互
- 实现钱包连接和账户管理功能
- 封装了完整的交易处理逻辑
- 集成Marketplace二级市场合约，实现订单创建、购买、取消功能
- 实现链上交易记录获取和解析
- 配置Vite和TailwindCSS环境

---

**报告版本**: v2.1  
**最后更新**: 2026年6月  
**团队**: 古韵资产数字化平台开发团队