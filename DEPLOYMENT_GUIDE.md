# 🚀 古韵资产数字化平台 - 部署与启动指南

## 📋 目录

1. [环境要求](#1-环境要求)
2. [安装步骤](#2-安装步骤)
3. [开发环境启动](#3-开发环境启动)
4. [测试环境部署](#4-测试环境部署)
5. [生产环境部署](#5-生产环境部署)
6. [配置说明](#6-配置说明)
7. [常见问题](#7-常见问题)

---

## 1. 环境要求

### 1.1 系统要求

| 项目 | 要求 |
|------|------|
| 操作系统 | Windows 10+/macOS 10.15+/Linux |
| CPU | 双核以上 |
| 内存 | 4GB 以上 |
| 硬盘 | 至少 10GB 可用空间 |

### 1.2 软件依赖

| 软件 | 版本 | 用途 |
|------|------|------|
| Node.js | >= 18.0.0 | 运行时环境 |
| npm | >= 9.0.0 | 包管理器 |
| Git | >= 2.20.0 | 版本控制 |
| MetaMask | >= 10.0.0 | 浏览器钱包（可选） |

### 1.3 区块链环境

| 环境 | 说明 |
|------|------|
| Hardhat Node | 本地测试节点（开发环境） |
| Goerli/Sepolia | 以太坊测试网（测试环境） |
| Ethereum Mainnet | 以太坊主网（生产环境） |

---

## 2. 安装步骤

### 2.1 克隆项目

```bash
# 克隆仓库
git clone <repository-url>
cd guyun-platform

# 查看项目结构
ls -la
```

### 2.2 安装后端依赖

```bash
# 安装项目依赖
npm install

# 检查安装是否成功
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
# 请更新 frontend/src/utils/web3.js 中的合约地址
```

### 3.3 启动前端开发服务器

**终端3 - 启动前端：**

```bash
# 进入前端目录
cd frontend

# 启动开发服务器
npm run dev

# 预期输出：
# VITE v5.4.21  ready in 300 ms
# 
#  ➜  Local:   http://localhost:5174/
#  ➜  Network: use --host to expose
```

### 3.4 访问应用

打开浏览器访问：http://localhost:5174/

---

## 4. 测试环境部署

### 4.1 配置测试网络

在 `hardhat.config.js` 中配置测试网：

```javascript
module.exports = {
  networks: {
    sepolia: {
      url: "https://sepolia.infura.io/v3/YOUR_INFURA_API_KEY",
      accounts: ["YOUR_PRIVATE_KEY"]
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

    location / {
        try_files $uri $uri/ /index.html;
    }

    location /api {
        proxy_pass http://localhost:8545;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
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
COPY dist/ /usr/share/nginx/html/
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

```bash
# 构建镜像
docker build -t guyun-platform .

# 运行容器
docker run -d -p 80:80 guyun-platform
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

# 网络配置
VITE_NETWORK_NAME=localhost
VITE_NETWORK_CHAIN_ID=31337
```

### 6.2 Hardhat 配置

`hardhat.config.js` 配置项：

```javascript
module.exports = {
  solidity: "0.8.27",
  networks: {
    localhost: {
      url: "http://localhost:8545",
      chainId: 31337
    },
    sepolia: {
      url: "https://sepolia.infura.io/v3/YOUR_API_KEY",
      accounts: ["YOUR_PRIVATE_KEY"]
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
# 查找占用端口的进程
lsof -ti:8545 | xargs kill -9  # macOS/Linux
netstat -ano | findstr :8545    # Windows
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

### 7.3 MetaMask 连接失败

**问题**：无法连接钱包或账户不显示

**解决**：

1. 确保 MetaMask 已安装并解锁
2. 确保网络设置正确（本地网络或测试网）
3. 确保浏览器允许弹出窗口
4. 尝试重新连接钱包

### 7.4 合约部署失败

**问题**：`Error: insufficient funds for gas * price + value`

**解决**：

1. 检查账户余额是否充足
2. 检查私钥是否正确
3. 检查网络配置是否正确

---

## 📞 技术支持

| 问题类型 | 联系人 |
|----------|--------|
| 智能合约 | 成员A |
| 前端开发 | 成员B |
| Web3集成 | 成员C |

---

**文档版本**：v1.0  
**更新日期**：2026年6月