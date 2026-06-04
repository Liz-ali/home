# 古韵资产数字化平台

## 项目介绍

本项目是一个基于区块链技术的资产数字化平台，专注于房产资产的通证化管理。通过将房产信息上链，实现资产份额的发行、交易和流通，为用户提供透明、高效的资产投资渠道。

## 技术架构

### 后端技术栈
- **框架**: Hardhat (Ethereum Development Environment)
- **语言**: Solidity 0.8.20
- **智能合约**: ERC20 Token + Proxy Pattern + Factory Pattern

### 前端技术栈
- **框架**: React 18 + Vite
- **样式**: Tailwind CSS 3
- **区块链交互**: Web3.js
- **路由**: React Router

## 系统角色

| 角色 | 功能 |
| :--- | :--- |
| **房主** | 添加房产信息、设定房产份额、出售房产份额、查询房产信息、领取分红 |
| **投资者** | 购买房产份额、查询房产信息、领取分红、赎回份额 |
| **管理员** | 系统管理、合约管理 |

## 项目结构

```
├── contracts/          # 智能合约
│   ├── tokenLogic.sol   # 代币逻辑合约
│   ├── tokenProxy.sol   # 代理合约
│   └── tokenFactory.sol # 工厂合约
├── frontend/           # 前端应用
│   ├── src/            # 源代码
│   ├── public/         # 静态资源
│   └── index.html      # 入口页面
├── scripts/            # 部署脚本
├── test/               # 测试文件
└── hardhat.config.js   # Hardhat 配置
```

## 快速开始

### 环境要求
- Node.js >= 18.0.0
- npm >= 9.0.0

### 安装依赖

```bash
# 安装项目依赖
npm install

# 安装前端依赖
cd frontend
npm install
```

### 运行本地节点

```bash
npx hardhat node
```

### 部署合约

```bash
npx hardhat run scripts/deploy.js --network localhost
```

### 启动前端

```bash
cd frontend
npm run dev
```

## 功能特性

- ✅ 房产资产上链
- ✅ 份额代币发行
- ✅ 份额交易市场
- ✅ 分红领取系统
- ✅ 份额赎回功能
- ✅ 古韵寻宝游戏
- ✅ 认购券系统

## 文档

- [项目报告](PROJECT_REPORT.md)
- [部署指南](DEPLOYMENT_GUIDE.md)
- [运维文档](OPS_GUIDE.md)