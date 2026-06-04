# AGENTS.md

本文档为编码智能体(Coding Agents)专属工作指引，统一项目开发规范与交互编写标准。

## 项目架构

### 智能合约开发

合约代码统一存放目录：`./contracts/`

### 前端链上交互

- 使用 nodeJS 中的 `express` 框架
- 使用 Web3.js 库与区块链交互 `https://cdn.jsdelivr.net/npm/web3@latest/dist/web3.min.js`

前端代码统一存放目录 `./frontend/`

前端代码启动：`npm start`

前端代码停止：`Ctrl+C``

```bash
npm start
```

#### 合约数据读取

采用call方式调用只读合约方法，无需发起链上交易

```javascript
    const readContract = await contract.methods.get().call();
```

#### 合约数据写入

发起链上交易修改合约状态，固定配置 Gas 参数

```javascript
    const tx = await contract.methods.set(args).send({
    from: currentAccount,
    gasLimit: web3.utils.toHex(60000000000) // 统一设置Gas上限
    });
```

#### 循环读取

1、优先调用合约接口获取数组总长度
2、依据数组长度完成循环遍历取值

### 前端界面布局

- 前端界面采用 HTML、CSS、JavaScript 构建
- 前端界面布局采用响应式设计，适配不同屏幕尺寸
- 前端界面采用 Bootstrap 框架，提供一致的用户界面
- 前端界面采用 jQuery 库，简化 DOM 操作和事件处理
- 前端界面采用 Ajax 技术，实现无刷新数据交互