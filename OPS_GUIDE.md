# 🛡️ 古韵资产数字化平台 - 运维指南

## 📋 目录

1. [监控体系](#1-监控体系)
2. [日志管理](#2-日志管理)
3. [备份与恢复](#3-备份与恢复)
4. [安全策略](#4-安全策略)
5. [故障排查](#5-故障排查)
6. [性能优化](#6-性能优化)
7. [维护计划](#7-维护计划)
8. [紧急响应](#8-紧急响应)
9. [更新日志](#9-更新日志)

---

## 1. 监控体系

### 1.1 基础设施监控

| 监控项 | 工具 | 告警阈值 | 责任人 |
|--------|------|----------|--------|
| CPU 使用率 | Prometheus + Grafana | > 80% | 运维团队 |
| 内存使用率 | Prometheus + Grafana | > 85% | 运维团队 |
| 磁盘使用率 | Prometheus + Grafana | > 90% | 运维团队 |
| 网络流量 | Prometheus + Grafana | 峰值 > 100Mbps | 运维团队 |
| 端口状态 | Nagios/Zabbix | 端口不可达 | 运维团队 |

### 1.2 应用监控

| 监控项 | 工具 | 告警阈值 | 责任人 |
|--------|------|----------|--------|
| 前端响应时间 | New Relic | > 3s | 成员B |
| 合约调用成功率 | 自定义监控 | < 99% | 成员A |
| 交易确认时间 | 自定义监控 | > 5min | 成员C |
| 错误日志数量 | ELK Stack | > 100/hour | 运维团队 |

### 1.3 区块链监控

```bash
# 监控区块链节点状态
curl http://localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"eth_blockNumber","params":[],"id":1}'

# 监控合约余额
curl http://localhost:8545 \
  -X POST \
  -H "Content-Type: application/json" \
  -d '{"jsonrpc":"2.0","method":"eth_getBalance","params":["0x合约地址","latest"],"id":1}'
```

### 1.4 监控仪表盘

- **Grafana 地址**: http://monitor.guyun.com:3000
- **用户名**: admin
- **密码**: 运维团队内部共享

---

## 2. 日志管理

### 2.1 日志收集

| 日志类型 | 存储位置 | 保留期限 |
|----------|----------|----------|
| 前端日志 | `/var/log/guyun/frontend/` | 30天 |
| 合约部署日志 | `/var/log/guyun/contracts/` | 永久 |
| 区块链节点日志 | `/var/log/hardhat/` | 7天 |
| Nginx 访问日志 | `/var/log/nginx/` | 30天 |

### 2.2 日志格式

```json
{
  "timestamp": "2026-06-04T10:30:00Z",
  "level": "INFO",
  "service": "frontend",
  "component": "web3",
  "message": "Transaction confirmed",
  "txHash": "0xabc123...",
  "blockNumber": 12345678,
  "gasUsed": 21000,
  "error": null,
  "userId": "0x..."
}
```

### 2.3 日志查询

```bash
# 查询错误日志
grep -i "error" /var/log/guyun/frontend/*.log

# 查询特定交易
grep "0xabc123" /var/log/guyun/frontend/*.log

# 实时监控日志
tail -f /var/log/guyun/frontend/app.log

# 使用 ELK 查询
# 访问: http://elk.guyun.com:5601
```

---

## 3. 备份与恢复

### 3.1 数据备份

| 数据类型 | 备份频率 | 备份方式 | 存储位置 |
|----------|----------|----------|----------|
| 合约代码 | 每次部署前 | Git 版本控制 | Gitee |
| 合约部署地址 | 每次部署后 | 配置文件 | 加密存储 |
| 前端代码 | 每次发布 | Git 版本控制 | Gitee |
| 服务器配置 | 每周 | 脚本备份 | 异地存储 |

### 3.2 备份脚本示例

```bash
#!/bin/bash
# backup.sh - 自动备份脚本

DATE=$(date +%Y%m%d_%H%M%S)
BACKUP_DIR="/backup"
PROJECT_DIR="/var/www/guyun-platform"
REMOTE_BACKUP="backup@guyun-backup:/backup"

# 创建备份目录
mkdir -p "${BACKUP_DIR}"

# 备份合约代码
tar -czf "${BACKUP_DIR}/contracts_${DATE}.tar.gz" \
    "${PROJECT_DIR}/contracts" \
    "${PROJECT_DIR}/scripts" \
    "${PROJECT_DIR}/hardhat.config.js"

# 备份前端代码
tar -czf "${BACKUP_DIR}/frontend_${DATE}.tar.gz" \
    "${PROJECT_DIR}/frontend/src" \
    "${PROJECT_DIR}/frontend/package.json"

# 备份部署地址
cp "${PROJECT_DIR}/frontend/src/utils/web3.js" \
   "${BACKUP_DIR}/web3_config_${DATE}.js"

# 同步到异地存储
rsync -avz "${BACKUP_DIR}/" "${REMOTE_BACKUP}/"

# 清理7天前的本地备份
find "${BACKUP_DIR}" -type f -mtime +7 -delete

echo "Backup completed: ${DATE}" | mail -s "备份完成" ops@guyun.com
```

### 3.3 恢复流程

```
故障发生 → 确认备份完整性 → 停止服务 → 恢复备份 → 验证恢复 → 启动服务 → 通知用户
```

---

## 4. 安全策略

### 4.1 访问控制

| 资源 | 访问级别 | 认证方式 |
|------|----------|----------|
| 服务器 SSH | 管理员 | 密钥认证 + IP白名单 |
| 数据库 | 内部 | IP白名单 + 密码 |
| 合约部署 | 成员A | 多重签名 |
| 管理后台 | Owner | 钱包认证 |
| 监控系统 | 运维团队 | 用户名密码 + IP白名单 |

### 4.2 密钥管理

| 密钥类型 | 存储方式 | 轮换周期 |
|----------|----------|----------|
| 服务器私钥 | 硬件安全模块 | 季度 |
| 合约部署私钥 | 硬件钱包 | 季度 |
| API 密钥 | 环境变量 | 月度 |
| 数据库密码 | 密钥管理服务 | 月度 |

### 4.3 安全审计

```bash
# 定期检查合约安全性
npx slither contracts/

# 检查依赖漏洞
npm audit

# 检查前端安全
npm audit --prefix frontend

# 检查服务器安全
sudo apt update && sudo apt upgrade -y

# 安全扫描
nmap -sV localhost
```

### 4.4 安全基线

- 禁用 root 远程登录
- 启用防火墙（UFW/iptables）
- 定期更新系统
- 使用 HTTPS 加密传输
- 实施最小权限原则

---

## 5. 故障排查

### 5.1 常见故障

| 故障现象 | 可能原因 | 排查步骤 |
|----------|----------|----------|
| 前端无法加载 | Nginx 服务停止 | 检查 Nginx 状态 |
| 钱包连接失败 | 区块链节点离线 | 检查 Hardhat 节点 |
| 交易失败 | Gas 不足或合约错误 | 检查交易日志 |
| 页面响应慢 | 网络延迟或资源瓶颈 | 检查服务器资源 |
| 合约调用失败 | 合约地址错误 | 验证合约地址配置 |

### 5.2 排查流程

```
用户报告问题 → 确认问题范围 → 收集日志 → 定位根因 → 实施修复 → 验证修复 → 记录文档 → 通知用户
```

### 5.3 常用命令

```bash
# 检查服务状态
systemctl status nginx
systemctl status hardhat

# 查看进程
ps aux | grep node
ps aux | grep nginx

# 检查端口
netstat -tlnp | grep 8545
netstat -tlnp | grep 5173

# 检查区块链连接
curl -s http://localhost:8545 | head -10

# 检查磁盘空间
df -h

# 检查内存使用
free -h
```

---

## 6. 性能优化

### 6.1 前端优化

| 优化项 | 措施 | 预期效果 |
|--------|------|----------|
| 代码压缩 | Vite 构建压缩 | 减少包体积 60% |
| 图片优化 | WebP 格式 + CDN | 加速加载 40% |
| 缓存策略 | HTTP 缓存头 | 减少重复请求 |
| 懒加载 | React.lazy + Suspense | 首屏加速 30% |
| 代码分割 | Vite 代码分割 | 按需加载 |

### 6.2 合约优化

| 优化项 | 措施 | 预期效果 |
|--------|------|----------|
| Gas 优化 | 减少存储操作 | 降低交易成本 50% |
| 批量操作 | 合并多次调用 | 减少交易次数 |
| 事件优化 | 减少不必要事件 | 降低 Gas 消耗 |
| 代理模式 | 使用代理合约 | 支持升级 |

### 6.3 服务器优化

```bash
# 调整文件描述符限制
echo "* soft nofile 65535" >> /etc/security/limits.conf
echo "* hard nofile 65535" >> /etc/security/limits.conf

# 优化 TCP 连接
echo "net.ipv4.tcp_tw_reuse = 1" >> /etc/sysctl.conf
echo "net.ipv4.tcp_fin_timeout = 30" >> /etc/sysctl.conf
echo "net.core.somaxconn = 4096" >> /etc/sysctl.conf
sysctl -p

# 优化 Nginx 配置
echo "worker_processes auto;" > /etc/nginx/nginx.conf
echo "worker_connections 1024;" >> /etc/nginx/nginx.conf
```

---

## 7. 维护计划

### 7.1 日常维护

| 任务 | 频率 | 责任人 |
|------|------|--------|
| 检查日志 | 每日 | 运维团队 |
| 备份验证 | 每周 | 运维团队 |
| 安全扫描 | 每周 | 运维团队 |
| 性能监控 | 每日 | 运维团队 |
| 节点状态检查 | 每小时 | 自动化脚本 |

### 7.2 定期维护

| 任务 | 频率 | 责任人 |
|------|------|--------|
| 依赖更新 | 月度 | 成员A/B/C |
| 合约审计 | 季度 | 成员A |
| 服务器维护 | 季度 | 运维团队 |
| 容灾演练 | 半年 | 运维团队 |
| 安全评估 | 年度 | 第三方安全公司 |

### 7.3 维护窗口

- **日常维护**：00:00 - 02:00（低峰期）
- **重大更新**：周六 00:00 - 04:00
- **紧急维护**：按需，提前通知用户

---

## 8. 紧急响应

### 8.1 响应级别

| 级别 | 定义 | 响应时间 |
|------|------|----------|
| P0 | 系统完全不可用 | 15分钟内 |
| P1 | 核心功能故障 | 1小时内 |
| P2 | 次要功能故障 | 4小时内 |
| P3 | 轻微问题/建议 | 24小时内 |

### 8.2 响应流程

```
告警触发 → 值班人员确认 → 评估级别 → 通知责任人 → 实施修复 → 验证恢复 → 复盘总结
```

### 8.3 联系方式

| 角色 | 联系方式 | 值班时间 |
|------|----------|----------|
| 运维值班 | ops@guyun.com | 7x24 |
| 成员A | dev-a@guyun.com | 工作日 |
| 成员B | dev-b@guyun.com | 工作日 |
| 成员C | dev-c@guyun.com | 工作日 |
| 紧急热线 | +86-xxx-xxxxxxx | 7x24 |

### 8.4 故障通知模板

```
【古韵平台 - 故障通知】

时间：YYYY-MM-DD HH:MM:SS
级别：P0/P1/P2/P3
影响范围：前端/后端/合约/全部
描述：故障详细描述
状态：处理中/已恢复
预计恢复时间：YYYY-MM-DD HH:MM:SS
责任人：XXX
联系方式：XXX
```

---

## 9. 更新日志

| 版本 | 日期 | 更新内容 |
|------|------|----------|
| v1.0 | 2026-06-04 | 初始版本，包含完整运维流程 |
| v1.1 | 2026-06-05 | 添加监控仪表盘信息 |
| v1.2 | 2026-06-06 | 更新安全策略和故障通知模板 |

---

**文档版本**：v1.2  
**更新日期**：2026年6月