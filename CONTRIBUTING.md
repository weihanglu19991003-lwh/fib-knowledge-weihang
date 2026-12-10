# 内容与组件贡献

## 新增知识页面

1. 先阅读全部根目录维护文档，确认所属模块和来源状态。
2. 在 `docs/modules/` 新增 Markdown，沿用中文说明与英文术语对照。
3. 写明定义、原理、影响因素、操作意义、设备适用性、常见误解、图解、来源；资料不全时保留待完善标记。
4. 在模块索引添加链接；新模块才修改 `docs/.vitepress/modules.ts`。不要重构全站。
5. 以 `$...$` / `$$...$$` 写数学公式；使用相对 `.md` 链接和可追溯来源。

## 新增交互组件

纯数值计算放 `docs/.vitepress/theme/lib/`，Vue/SVG 展示放 `theme/components/`。ScienceLab 提供控件、图题与结果。各交互 SVG 放在 figures/，静态面板由 SciencePlate 渲染。先阅读 FIGURE_GUIDELINES.md，把图放在正文首次解释相关概念的附近。

必须给出单位、有效输入范围、坐标约定、模型假设和无效输入行为。示意图添加 title、aria-label、文本结果；滑块需可键盘操作，不依赖颜色区分结论。避免动画、渐变和装饰卡片。

补充独立数值测试，验证零值、边界、比例关系和单位。修改视觉或交互时增加浏览器断言，检查手机宽度与深色模式。

## 验证与提交

```sh
npm run typecheck
npm test
npm run build
npm run check:links
npm run test:e2e
```

更新 CHANGELOG.md、PROJECT_STATUS.md 及受影响来源记录。PR 描述说明实际行为、证据、检查结果及未验证内容。不将测试失败改成跳过来伪造通过；PR 验证通过后才合并到 main 自动部署。
