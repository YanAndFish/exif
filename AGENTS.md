# Repository Guidelines

## 项目结构与模块组织
- `src/`：TypeScript 源码目录，`src/index.ts` 为库入口，`src/cli.ts` 为命令行入口。
- `dist/`：构建产物（ESM/CJS/类型声明），不要手动编辑。
- 根目录配置：`tsconfig.json`、`tsdown.config.ts`、`eslint.config.mjs`、`bump.config.ts`。

## 构建、测试与开发命令
- `pnpm build`：使用 tsdown 打包到 `dist/`。
- `pnpm tsc`：仅类型检查，不输出文件。
- `pnpm lint` / `pnpm lint:fix`：ESLint 代码检查与自动修复。
- `pnpm release`：使用 bumpp 升级版本号。
- `pnpm update-deps`：用 taze 交互式更新依赖。

## 编码风格与命名约定
- 语言：TypeScript，优先使用 ES 模块写法。
- 缩进：使用 2 空格，由 ESLint（@antfu/eslint-config）和编辑器格式化结果为准。
- 命名：文件与目录使用小写/短横线或保持现有风格；导出项用 `camelCase` 或 `PascalCase`，保持一致。

## 测试指南
- 当前仓库未包含测试脚本或框架。
- 如需新增测试，建议建立 `tests/` 或 `src/__tests__/`，并在 `package.json` 添加相应脚本（例如 `pnpm test`）。

## 提交与合并请求规范
- 提交信息遵循 Conventional Commits（示例：`chore: update package configuration`）。
- PR 需包含：变更说明、运行的命令（如 `pnpm build`/`pnpm lint`）、以及影响到 CLI 或 API 的示例用法或输出截图（如适用）。

## 代理与联网命令
- 执行需要联网的命令前先设置代理：
  `export https_proxy=http://127.0.0.1:7890 http_proxy=http://127.0.0.1:7890 all_proxy=socks5://127.0.0.1:7890`
- 典型命令：`pnpm install`、`pnpm update-deps`、`git push` 等。
