# 🚀 古韵资产数字化平台 - 部署与启动指南

## 📋 目录

1. [环境要求](#1-环境要求)
2. [安装步骤](#2-安装步骤)
3. [开发环境启动](#3-开发环境启动)
4. [测试环境部署](#4-测试环境部署)
5. [生产环境部署](#5-生产环境部署)
6. [配置说明](#6-配置说明)
7. [常见问题](#7-常见问题)
8. [更新日志](#8-更新日志)

---

## 1. 环境要求

### 1.1 系统要求

| 项目 | 要求 |
|------|------|
| 操作系统 | Windows 10+/macOS 10.15+/Linux |
| CPU | 双核以上 |
| 内存 | 8GB 以上 |
| 硬盘 | 至少 20GB 可用空间 |

### 1.2 软件依赖

| 软件 | 版本 | 用途 |
|------|------|------|
| Node.js | >= 18.18.0 | 运行时环境 |
| npm | >= 9.8.1 | 包管理器 |
| Git | >= 2.42.0 | 版本控制 |
| Hardhat | ^2.20.0 | 区块链开发框架 |

### 1.3 区块链环境

| 环境 | 网络ID | RPC URL |
|------|--------|---------|
| Hardhat Node | 31337 | http://localhost:8545 |
| Sepolia 测试网 | 11155111 | https://sepolia.infura.io/v3/ |
| Ethereum 主网 | 1 | https://mainnet.infura.io/v3/ |

---

## 2. 安装步骤

### 2.1 克隆项目

```bash
# 克隆仓库（SSH方式）
git clone git@gitee.com:yjxs99/home.git
cd home

# 查看项目结构
ls -la
```

### 2.2 安装后端依赖

```bash
# 安装项目依赖
npm install

# 验证安装
npm list --depth=0
```

### 2.3 安装前端依赖

```bash
# 进入前端目录
cd frontend

# 安装前端依赖
npm install

# 返回项目根目录
cd ..
```

---

## 3. 开发环境启动

### 3.1 启动本地区块链节点

**终端1 - 运行 Hardhat 节点：**

```bash
# 在项目根目录执行
npx hardhat node

# 预期输出：
# Started HTTP and WebSocket JSON-RPC server at http://127.0.0.1:8545/
# 
# Accounts
# ========
# Account #0: 0xf39Fd6e51aad88F6F4ce6aB8827279cffFb92266 (10000 ETH)
# Account #1: 0x70997970C51812dc3A010C7d01b50e0d17dc79C8 (10000 ETH)
# ...
```

### 3.2 部署智能合约

**终端2 - 部署合约：**

```bash
# 在项目根目录执行
npm run deploy

# 预期输出：
# TokenLogic deployed to: 0x5FbDB2315678afecb367f032d93F642f64180aa3
# TokenFactory deployed to: 0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
# 
# === 合约部署完成 ===
# 合约地址已自动写入 frontend/src/utils/web3.js
```

### 3.3 启动前端开发服务器

**终端3 - 启动前端：**

```bash
# 进入前端目录
cd frontend

# 启动开发服务器
npm run dev

# 预期输出：
# VITE v6.5.0  ready in 400 ms
# 
#  ➜  Local:   http://localhost:5173/
#  ➜  Network: use --host to expose
```

### 3.4 访问应用

打开浏览器访问：http://localhost:5173/

### 3.5 连接钱包

1. 安装 MetaMask 浏览器插件
2. 添加本地网络：
   - 网络名称：Hardhat
   - RPC URL：http://localhost:8545
   - 链ID：31337
   - 符号：ETH
3. 导入测试账户（使用 Hardhat 节点输出的私钥）

---

## 4. 测试环境部署

### 4.1 配置测试网络

在 `hardhat.config.js` 中配置测试网：

```javascript
module.exports = {
  solidity: "0.8.20",
  networks: {
    sepolia: {
      url: "https://sepolia.infura.io/v3/YOUR_INFURA_API_KEY",
      accounts: ["YOUR_PRIVATE_KEY"],
      chainId: 11155111
    }
  }
};
```

### 4.2 部署到测试网

```bash
# 部署到 Sepolia 测试网
npx hardhat run scripts/deploy.js --network sepolia

# 部署完成后记录合约地址
```

### 4.3 配置前端

更新 `frontend/src/utils/web3.js` 中的合约地址：

```javascript
const TOKEN_FACTORY_ADDRESS = "0x..."; // 替换为实际部署地址
```

---

## 5. 生产环境部署

### 5.1 前端构建

```bash
cd frontend

# 构建生产版本
npm run build

# 构建产物输出到 dist/ 目录
ls -la dist/
```

### 5.2 部署到服务器

#### 方式一：使用 Nginx

```bash
# 复制构建产物到服务器
scp -r dist/* user@server:/var/www/guyun-platform/

# 配置 Nginx
cat > /etc/nginx/sites-available/guyun-platform <<EOF
server {
    listen 80;
    server_name your-domain.com;

    root /var/www/guyun-platform;
    index index.html;

    # Gzip 压缩
    gzip on;
    gzip_types text/html text/css application/javascript;

    location / {
        try_files \$uri \$uri/ /index.html;
    }

    # 安全头
    add_header X-Frame-Options "SAMEORIGIN";
    add_header X-XSS-Protection "1; mode=block";
    add_header X-Content-Type-Options "nosniff";
}
EOF

# 启用站点
ln -s /etc/nginx/sites-available/guyun-platform /etc/nginx/sites-enabled/

# 重启 Nginx
systemctl restart nginx
```

#### 方式二：使用 Docker

```dockerfile
# Dockerfile
FROM nginx:alpine

# 复制构建产物
COPY dist/ /usr/share/nginx/html/

# 配置 Nginx
COPY nginx.conf /etc/nginx/conf.d/default.conf

EXPOSE 80

CMD ["nginx", "-g", "daemon off;"]
```

```bash
# 构建镜像
docker build -t guyun-platform:latest .

# 运行容器
docker run -d -p 80:80 --name guyun-platform guyun-platform:latest

# 查看日志
docker logs -f guyun-platform
```

---

## 6. 配置说明

### 6.1 环境变量

在 `frontend/.env` 文件中配置：

```env
# 应用配置
VITE_APP_TITLE=古韵资产数字化平台
VITE_APP_VERSION=1.0.0

# 区块链配置
VITE_BLOCKCHAIN_URL=http://localhost:8545
VITE_TOKEN_FACTORY_ADDRESS=0xe7f1725E7734CE288F8367e1Bb143E90bb3F0512
VITE_TOKEN_LOGIC_ADDRESS=0x5FbDB2315678afecb367f032d93F642f64180aa3

# 网络配置
VITE_NETWORK_NAME=localhost
VITE_NETWORK_CHAIN_ID=31337
```

### 6.2 Hardhat 配置

`hardhat.config.js` 配置项：

```javascript
require("@nomicfoundation/hardhat-toolbox");

module.exports = {
  solidity: "0.8.20",
  networks: {
    localhost: {
      url: "http://127.0.0.1:8545",
      chainId: 31337
    },
    sepolia: {
      url: process.env.SEPOLIA_URL || "",
      accounts: process.env.SEPOLIA_PRIVATE_KEY ? [process.env.SEPOLIA_PRIVATE_KEY] : []
    }
  },
  paths: {
    artifacts: "./artifacts"
  }
};
```

---

## 7. 常见问题

### 7.1 端口占用

**问题**：`Error: listen EADDRINUSE: address already in use :::8545`

**解决**：

```bash
# macOS/Linux
lsof -ti:8545 | xargs kill -9

# Windows PowerShell
Get-Process -Id (Get-NetTCPConnection -LocalPort 8545).OwningProcess | Stop-Process -Force
```

### 7.2 依赖安装失败

**问题**：`npm ERR! code ERESOLVE`

**解决**：

```bash
# 清理缓存
npm cache clean --force

# 删除 node_modules 和 package-lock.json
rm -rf node_modules package-lock.json

# 重新安装
npm install
```

### 7.3 合约部署失败

**问题**：`Error: insufficient funds for gas * price + value`

**解决**：
1. 检查账户余额是否充足
2. 检查私钥是否正确
3. 检查网络配置是否正确

### 7.4 MetaMask 连接失败

**问题**：无法连接钱包或账户不显示

**解决**：
1. 确保 MetaMask 已安装并解锁
2. 确保网络设置正确（本地网络或测试网）
3. 确保浏览器允许弹出窗口
4. 尝试重新连接钱包

---

## 8. 更新日志

| 版本 | 日期 | 更新内容 |
|------|------|----------|
| v1.0 | 2026-06-04 | 初始版本，包含完整部署流程 |
| v1.1 | 2026-06-05 | 添加 Docker 部署方式 |
| v1.2 | 2026-06-06 | 更新安全配置和环境变量说明 |

---

## 📞 技术支持

| 问题类型 | 联系人 |
|----------|--------|
| 智能合约 | 成员A |
| 前端开发 | 成员B |
| Web3集成 | 成员C |

---

**文档版本**：v1.2  
**更新日期**：2026年6月