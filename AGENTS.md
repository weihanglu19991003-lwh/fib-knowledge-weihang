# 长期开发规则

每次修改前阅读根目录 README.md、AGENTS.md、CHANGELOG.md、ROADMAP.md、CONTRIBUTING.md、REFERENCES.md、PROJECT_STATUS.md，并遵循现有结构。

- 使用已有 checkout；云任务已有隔离环境，除非用户明确要求，不创建 Git worktree。
- 保持 VitePress / Vue / TypeScript / Markdown / SVG 技术架构和静态部署方式。
- 知识内容与交互组件、纯模型计算分离；不要为一篇新页面重构全站。
- 不删除已有交互组件；不擅自更改已经确认的科学结论。发现错误先记录证据、提出更正范围并获得授权。
- 正文以中文为主，保留英文专业术语；所有输入注明单位、坐标和符号约定。
- 每个结论标注文献证实 / 厂商标称 / 实验室 SOP / 经验起始值 / 理想模型 / 待验证假设。
- 不编造 DOI、设备规格、参考文献、实验结果或已完成的验证。未知信息标记待核实。
- 教学模型不是设备标定；不能把滑块范围当作 Helios 操作范围。不加入 AI 图片、AI 聊天或独立故障诊断系统。
- 正式页面尽量包含术语、定义、原理、影响因素、操作意义、CX/UX 适用设置、误解、交互、来源；未获本机资料时明确说明。
- 公式修改需独立参考数值、单位换算、边界和守恒测试；不得只测试实现的复制品。
- 工程修改执行 typecheck、test、build、check:links；影响交互、布局、搜索时执行 test:e2e。
- 保持 Pages base `/fib-knowledge-weihang/`；保留导航、搜索、手机布局、深色模式。
- 重要更新同步 CHANGELOG 和 PROJECT_STATUS；保留未运行/失败检查及部署权限限制。
- 未经验证不声称部署成功；不提交密钥、受限手册、未经授权的数据或构建缓存。

## 科学教材维护

- 修改前同时阅读 FIGURE_GUIDELINES.md 与 references/verification.md。新增核心内容先检索厂商、大学 SOP 和原始学术资料，阅读可用正文或摘要，再把支持该结论的来源放在相邻段落。
- 先核对型号、配置、材料、版本和证据类型，再扩展概念及图解。保留来源冲突与未验证线索。只读过题名或书目时不能写成技术依据。
- 登记 references/sources.json，并运行 node scripts/render-references.mjs 生成公开目录。更新 verification.md 和 research-queue.md，记录查到、未知与下一步。
- 在首次解释相应概念处嵌入图和交互。工具索引保留现有锚点。可以复用组件和纯模型。复杂图使用独立面板，并说明图形编码。
- 增加真实 SVG 几何回归检查，并在桌面、手机、暗色与重要边界状态下检查渲染。区分理论校验、视觉复核和实机标定，可单独报告。
