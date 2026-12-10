# 当前状态

更新：2026-12-10。版本：v0.1 重建初版。无原始 ZIP；初始化前仓库只有 README。

## 已建立

VitePress 工程、10 个模块目录、11 个交互模型、MathJax、全文搜索、章节导航、深色模式、手机布局、纯公式模块与测试、Pages Actions、长期维护文档。

## 内容边界

除基础量讲解外，各专业模块主要为待完善目录。尚无核实的 CX / UX 本机配置、操作手册、实验室 SOP、工艺参数或实验案例。52° 为指定教学模型；示意图不是标定。

## 验证与发布

本地 Node.js 24.22.3 验收结果：

- 锁定安装 `npm ci`：通过，无需密钥。
- `npm run typecheck`：通过。
- `npm test`：10 项通过、0 失败、0 跳过，含独立参考数值、边界与积分守恒。
- `npm run build`：通过，生成 15 个 HTML 页面（含 404）。
- `npm run check:links`：523 个内部链接/资源/锚点检查通过；MathJax SVG 和 SSR 模型内容存在。
- `npm run test:e2e`：桌面与手机尺寸 Chromium 共 6 项通过，0 失败、0 跳过；覆盖导航、本地搜索、深色模式、11 项交互、无横向溢出及无效入射能量提示。
- 桌面/手机截图已人工复核；手机为 Chromium 设备模拟，未做真机 Safari 验证。
- 开发服务器的驻留模型已验证从 62.415 到 124.83 平均离子数的交互变化。

GitHub：远端 main 仍是初始化提交，计划以 PR 合并，尚未部署。Pages API 的创建/配置请求返回 `403 Resource not accessible by integration`，尽管仓库权限元数据显示 admin。需管理员手动在 Pages 设置中选 GitHub Actions。Actions 的远端执行结果应以 PR 检查为准，本文件的提交内容不把本地成功当作线上成功。

可复用云环境的 install_script 与 start_skill 已保存到配置草稿；尚未发布云环境快照。

## 下一步

完成当前验收、提交并尝试推送；仓库管理员启用 Pages 的 GitHub Actions Source，合并到 main 后检查 Actions 和目标站点。随后优先补齐权威资料及基本物理条目的引用。
