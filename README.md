# FIB Knowledge Base

Helios 5 CX / UX 交互式科研教材，中文讲解与英文术语对照。VitePress + Vue 3 + TypeScript + Markdown + MathJax + SVG，静态构建，无后端、数据库、API 密钥或付费服务。

**v0.1 是重建初版**：初始化时仓库仅有一行 README，未提供 `FIB_Knowledge_Base_v0.1_source.zip`，没有恢复原始代码。

## 本地开发

Node.js 22 LTS（云环境也验证 Node.js 24），npm。依赖版本由 package-lock.json 锁定。

```sh
npm ci
npm run dev
```

开发站点路径为 `/fib-knowledge-weihang/`，默认端口 3000。内容在 `docs/`，导航配置在 `docs/.vitepress/`，组件在 `docs/.vitepress/theme/components/`，纯数值模型在 `docs/.vitepress/theme/lib/models.ts`。

```sh
npm run typecheck
npm test
npm run build
npm run check:links
npx playwright install --with-deps chromium
npm run test:e2e
```

`npm run preview` 在 4173 端口提供已构建站点。浏览器测试自动启动 preview，并检查桌面和手机尺寸。若云环境的默认 npm 缓存不可写，可使用 `NPM_CONFIG_CACHE=/tmp/fib-npm npm ci`；不需要修改 HOME 或关闭签名/TLS 检查。

## 已有内容

- 10 个知识模块，其中前 8 个包含教材正文、近邻引用和原创图解。
- 11 项图文内嵌交互及 15 组静态图解，工具索引保留原有锚点。
- 本地全文搜索、章节导航、本页目录、深色模式、响应式布局。
- 公式单元测试、静态链接 / base 检查、桌面与手机浏览器测试。

不把定性图或理想模型当作真实设备标定。实际操作须遵循授权培训与本机 SOP。详情见 [REFERENCES.md](REFERENCES.md)。

## GitHub Pages

目标：<https://weihanglu19991003-lwh.github.io/fib-knowledge-weihang/>。

1. 仓库管理员打开 <https://github.com/weihanglu19991003-lwh/fib-knowledge-weihang/settings/pages>。
2. 在 **Build and deployment → Source** 选择 **GitHub Actions**。
3. 合并本次分支到 `main`（或在 `main` 手动运行工作流）。
4. 查看 <https://github.com/weihanglu19991003-lwh/fib-knowledge-weihang/actions> 的 **Validate and deploy Pages**：validate 与 deploy 均成功后，再打开目标网址确认。

工作流安装锁定依赖、检查类型、执行公式测试、构建、检查内部链接、执行桌面/手机浏览器测试后发布。PR 仅验证，不部署。`base` 为 `/fib-knowledge-weihang/`，产物为 `docs/.vitepress/dist/`。资源路径需遵循 VitePress base 处理规则，禁止把 `node_modules` 或构建输出提交到 Git。

本地构建通过不代表 GitHub Actions 或线上部署成功；实际状态记录在 [PROJECT_STATUS.md](PROJECT_STATUS.md)。

## 长期维护

开始开发前阅读 [AGENTS.md](AGENTS.md)、[CHANGELOG.md](CHANGELOG.md)、[ROADMAP.md](ROADMAP.md)、[CONTRIBUTING.md](CONTRIBUTING.md)、[REFERENCES.md](REFERENCES.md) 、[PROJECT_STATUS.md](PROJECT_STATUS.md) 与 [FIGURE_GUIDELINES.md](FIGURE_GUIDELINES.md)。

## v0.3 操作流程

八条流程位于 [docs/operations](docs/operations)，从找样到精减薄、力学试样、界面补偿和可编程路径。打开 [TEM 薄片](docs/operations/tem.md) 可直接比较分段加工、反算锥度、查询材料倍率与记录个人参数。浏览器数据保存在当前站点的 LocalStorage，CSV / JSON 用于迁移和备份。

科学推导、文件格式、配方备份与测试坑数据服务位于主题的 lib 目录。离线工具不连接显微镜。构建后 check:links 同时检查本地资料路径和未经允许的原始文件类型。

## v0.4 知识优先

从[知识体系](docs/modules/01-fundamentals.md)进入电压、电流、成像和探测器。参数案例与公开参考数据由仓库维护。科研工具继续提供加工路径导出与回读。旧版浏览器记录可通过[原备份地址](docs/operations/records.md)访问。
