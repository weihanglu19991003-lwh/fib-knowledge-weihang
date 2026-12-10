# 参考资料管理

## 记录字段

每条来源需有稳定 ID、作者/机构、原始标题、版本/年份、URL 或核实过的 DOI、访问日期、页码/章节、具体支持结论、证据类别、适用边界、核实状态。不要凭记忆制造 DOI 或设备参数。

## 登记与核验

- [结构化文献目录](references/sources.json) 是来源记录。更新后运行 node scripts/render-references.mjs。稳定 ID 用于将章节引用链接到公开资源页。
- [技术结论的核验记录](references/verification.md) 解释读到什么以及可外推的范围。
- [研究队列](references/research-queue.md) 跟进未获手册、未读论文和本机参数。
- 保留并标注 DOI 题名、全文、摘要、厂商规格、SOP、理论推导和独立实测的区别。
