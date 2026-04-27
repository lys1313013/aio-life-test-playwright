# Playwright E2E Test Framework for aio-life-front

## 项目结构

```
playwright-aio-life-test/
├── e2e/
│   └── basic.spec.ts        # 基础示例测试
├── playwright.config.ts     # Playwright 配置
├── package.json
└── README.md
```

## 前置条件

- Node.js >= 18
- aio-life-front 开发服务器运行在 http://localhost:5173

## 安装

```bash
cd /Users/hurry/Documents/GitHub/lys1313013/aio-life-test-playwright
npm install
npx playwright install chromium
```

## 运行测试

### 方式一：普通模式
```bash
npm test
```

### 方式二：UI 模式（可视化操作）
```bash
npm run test:ui
```

### 方式三：有头模式（可以看到浏览器）
```bash
npm run test:headed
```

### 查看报告
```bash
npm run report
```

## 注意事项

1. **确保开发服务器运行**：测试假设 aio-life-front 的 Vite 开发服务器已在 http://localhost:5173 运行
2. **不要修改被测项目**：本测试框架独立于 aio-life-front 源码，仅通过 URL 进行端到端测试
3. **配置文件说明**：`playwright.config.ts` 中的 `webServer` 配置仅作 URL 校验，不会自动启动 Vite 服务

## 添加更多测试

在 `e2e/` 目录下创建新的 `.spec.ts` 文件，Playwright 会自动识别并执行。

## 环境变量

复制 `.env.example` 为 `.env`，填入测试账号密码：
- `TEST_USERNAME` - 测试用户名
- `TEST_PASSWORD` - 测试密码
