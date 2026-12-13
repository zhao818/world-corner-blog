---
title: "工程协作台"
description: "面向土建与市政工程的 Windows 本地多智能体协作、点位核查与任务指挥台。"
url: "/downloads/engineering-ai/"
hideMeta: true
ShowToc: false
comments: false
---

<img src="/downloads/engineering-ai/icon.png" width="48" height="48" alt="工程协作台图标">

**工程协作台是「世界一隅」发布的 Windows 本地工程协同桌面软件。** 用于道路点表标高核查、DWG/DXF 副图比对、多智能体分工调度与人工审核归档。

<p><strong><a href="https://github.com/zhao818/world-corner-blog/releases/download/engineering-ai-v0.4.0/EngineeringAIWorkbench-v0.4.0-Windows-Portable.zip" download>下载 Windows 便携版（V0.4.0）</a></strong></p>

版本 0.4.0 · 38.46 MiB · Windows 10/11（64 位），解压后直接运行 `工程协作台.exe`。本地点表试算、离线演练和任务归档不需要联网。程序未做商业代码签名，Windows 可能提示「未知发布者」；请先核对来源与下方校验值，并将完整目录解压到稳定可写路径后使用。

<details><summary>便携包 SHA-256</summary><code>bef13d24e69f850ed2f8a37940e8a2383491ac8aa9016705ff321e26aacf32ad</code></details>


- **四步入门引导**：首次打开提供交互式向导，可从认识流程、准备点表、执行计算到查看结果一路点击体验，随时可跳过或从顶部重新打开。
- **点表与图纸核查**：支持 UTF-8 逗号分隔 CSV（最简表头 `编号,X,Y,H`）和可选 DWG/DXF 隔离副本核对，自动生成 Excel 对照表、派生复核 DXF 与文本核查报告。
- **我的 AI 团队**：成员与岗位解耦，可按需配置人工交接、本机命令行智能体（Antigravity、ZCode、Codex CLI、Claude Code）或兼容 Chat Completions API（含本机 Ollama）；凭据经 Windows 用户凭据加密保存于本机。
- **任务指挥中心（V0.4.0 新增）**：输入工程目标，由用户选定的总控智能体拆解 2 至 12 个带父子层级与前置依赖的任务节点，并用有向无环图校验防环。
- **并行调度与兜底接管**：最多 3 路并发派发（同一成员一次最多接一单），防自审规则阻止曾参与前置步骤的成员执行独立复核；支持一次针对性修正、总控自动接手、暂停等待在途回复以及中断后安全恢复。
- **Colab 复算与安全边界**：支持导出 `.ipynb` 供本机 Jupyter 或手工上传 Colab 批量复算并逐行比对回读；不自动上传真实工程图纸，所有正式成果须经人工填写审核意见并通过 SHA-256 防篡改校验后才归档至 `11_正式成果`（仅供内部核对，不得替代正式设计或施工审批）。


### V0.4.0 更新（2026-12-13）

- 新增「任务指挥中心」，支持自然语言目标拆解、层次任务树、总进度条、最多三路并行执行、失败修正与总控接手、计划修改级联重跑及带摘要校验的人工汇总归档。
- 内置五步「离线演练」，无需配置任何 AI 账号或联网即可完整体验并行、预设偏差拦截、总控接手与归档流程。
- 配备与「世界一隅」同系的专属品牌图标（桌面快捷方式、安装包及窗口标题栏统一更新）。

### V0.3.0 更新

- 新增四步使用引导、个人 AI 团队配置与连接测试、可编辑派单正文、团队回执留档及 Colab 笔记本导出校验。
