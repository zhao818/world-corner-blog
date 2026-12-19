---
title: "协作平台隐私政策"
description: "协作平台隐私政策：我们访问哪些数据、何时向谁发送什么、外部服务是否会把数据用于训练（已逐项核实）、如何存储和保留、你如何撤销授权和删除数据，以及如何联系我们。"
url: "/collab/privacy/"
type: "collab"
hiddenInHomeList: true
build:
  list: never
---

生效日期：2026 年 12 月 19 日。本政策中的事实按协作台 0.9.8 版程序代码和各服务的公开政策核实，核实日期为 2026 年 12 月 19 日。

本隐私政策说明「协作平台」（桌面程序名为「工程协作台」，由世界一隅提供）如何处理你的数据，尤其是连接 Google 云盘时涉及的 Google 用户数据。协作平台不运营面向用户的服务器，数据保存在你自己的 Google 账号和你自己的电脑上。

## 1. 我们收集和访问哪些数据

协作平台不要求你提供姓名、电话等个人身份信息，也不主动收集。经你授权后，它通过开源工具 rclone 访问你 Google 云盘中名为「协作平台」的文件夹（可在设置中更改文件夹名），仅限其中的文件：

- 手机端 AI 助手保存的审核回执（Markdown 文本文件）；
- 你选择放入该文件夹、供手机端助手读取的任务单和资料。

授权范围为 `https://www.googleapis.com/auth/drive`。**通过 Google 授权，协作平台得不到你的账号、邮箱、头像或通讯录**；它得到的只是在上述文件夹内列出和读取文件的能力（下发资料功能上线后还包括写入）。这一范围在技术上覆盖整个云盘，但协作平台只在上述文件夹内列出和读取文件，不会读取、修改或删除你云盘中的其他文件。协作平台不访问你的 Gmail、通讯录、日历或其他 Google 服务的数据，也不使用 Cookie 或跟踪器。

## 2. 数据如何流转：何时发送什么

协作平台只在下面几种情况下处理或发送数据，每一种都由你在界面上发起：

| 场景 | 何时发生 | 涉及什么数据 | 去向 |
| --- | --- | --- | --- |
| 收回回执 | 你点「云端回执」 | 「协作平台」文件夹里的回执文件 | 从你的云盘下载到你的电脑 |
| 派发任务步骤 | 你点「开始 / 继续」并在确认框中确认 | 一段文字：目标、该步骤的标题与验收条件、前置步骤的回复与依据、已登记材料的文字摘录、纠错提示 | 该步骤的执行成员（本机模型、外部模型接口或桌面智能体） |
| GitHub 桥接成员 | 某步骤的执行成员是经 GitHub 桥接的成员 | 同上那段文字，不超过 12000 字 | 你自己的私有 GitHub 仓库 |
| 联合评审 | 你发起联合评审；你点「并发机内联审」并确认后 | 评审资料包（你提交的评审对象文本） | 保存在你的电脑；确认后发送给匹配的模型类评审员 |
| 手机端助手 | 你复制任务单发给手机上的助手 | 任务单里的已知事实与审核问题 | 由你自行发送给手机端应用 |

需要特别说明的两点：

- 前置步骤的成果如果来自手机端回执，派发后续步骤时，提示里就包含回执的正文。
- 程序不会把云盘里的文件本身发给任何模型服务，材料只以文字摘录的形式进入提示。

每一轮派发前，程序都会列出接收成员和将发送的内容，并等你确认。某个成员调用失败时，程序可能按你的设置把该步骤改派给同岗位的其他成员。

## 3. 我们如何使用这些数据

- 把回执下载到你的电脑，登记到对应的任务步骤，供你核对进度；
- 在你确认后，把前置步骤的回复作为后续步骤的上下文，交给你选定的执行成员，用于汇总和合议。

除此之外不作其他用途。协作平台自身不把你的数据用于广告，不出售，也不训练模型。

## 4. 数据的存储与保留

- **你的 Google 云盘**：文件夹中的文件由你自行管理，协作平台不会删除云盘上的文件。
- **你的电脑**：下载的回执保存在你电脑上该项目的「09_AI工作区」文件夹中，联合评审资料保存在该项目的「联合评审」文件夹中。授权令牌由 rclone 保存在你电脑当前 Windows 用户的私有配置目录中。

数据保留到你在云盘或电脑上删除它们为止。协作平台没有开发者服务器，因此不存在服务器端副本。

## 5. 外部接收方：已核实的情况

Google 的有限使用要求规定，从 Google API 获得的数据只能用于提供界面上的功能，并且开发者要确保接收方同样遵守。为便于你判断，我们按类别核实了接收方的情况。

- **本机模型（例如 Ollama）**：数据不出你的电脑。
- **DeepSeek 开放平台 API**：其《开放平台隐私政策》第七章第 2 条写明，“除与您另有书面约定外，在经安全加密技术处理和去标识化前提下，我们可能将通过开放平台提交的输入和输出用于开发、训练、评估及改进模型、算法、安全系统和相关技术”。也就是说，发给它的内容**可能被用于训练模型**，除非你与它另有书面约定。
- **桌面智能体命令行工具（例如 Antigravity、智谱 ZCode、Codex CLI、Qoder）**：内容发往各自背后的模型服务商，按其服务条款处理。我们没有逐一核实它们的训练政策，请你在配置前自行确认。
- **GitHub 私有仓库**：桥接数据只写入你自己的私有仓库，受 GitHub 服务条款约束。

我们只核实并陈述事实，不替任何第三方服务作出承诺。如果某位接收方的条款不符合你的要求，请不要把包含云盘回执的步骤派给它，改用本机模型。协作平台当前版本会在派发前列出接收成员并请你确认，但不会自动拦截这类发送。

## 6. Google API 的有限使用

协作平台对从 Google API 接收的数据的使用，限于提供界面上可见的功能：保存回执、登记进度，以及经你逐轮确认后作为上下文交给你选定的执行成员。除此之外，不向第三方转移这些数据，也不用于广告、转售或信用评估，更不会将 Google API 用于生成未经当事人同意的私密图像（AI NCII）或任何此类用途。读取这些数据的只有你本人和你指定的助手。协作平台对 Google API 的使用以及通过其接收的任何信息，均遵守 [Google API 服务用户数据政策（包括有限使用要求）](https://developers.google.com/terms/api-services-user-data-policy#limited-use)。详情见 [Google API 服务条款](https://developers.google.com/terms/)。

## 7. 你的权利：撤销授权与删除数据

- **撤销授权**：随时在 [Google 账号的「第三方连接」](https://myaccount.google.com/connections) 页面移除协作平台，或在 rclone 配置中删除该远程。
- **删除数据**：直接删除云盘文件夹或电脑上对应文件夹里的文件。撤销授权不影响此前已下载到你电脑的文件。
- **访问和更正**：回执和任务记录都保存在你自己的云盘和电脑上，可随时查看和修改。
- **停止共享**：不配置模型服务或桥接成员，相应内容就不会发送出去。

## 8. 政策变更

本政策更新时会在本页修改生效日期，重大变更会随程序版本更新说明一同公布。

## 9. 联系我们

对本政策有疑问，或需要就你的数据提出请求，请发送邮件至 [tianbingzhao1@gmail.com](mailto:tianbingzhao1@gmail.com)，或通过 [GitHub Issues](https://github.com/zhao818/world-corner-blog/issues) 联系我们。我们会在合理期限内答复。

## English summary

This policy explains how 协作平台 (Collaboration Platform; program name 工程协作台, published by 世界一隅) handles your data, in particular Google user data. Facts were verified against version 0.9.8 of the program and the public policies of the services named below, on 2026-12-19.

- **Data we access.** The app does not ask for personal information and does not collect it on its own. With your authorization it uses the open-source tool rclone to list and read files only inside the Google Drive folder named 协作平台 in your own Drive: review receipts written by your own phone-side assistants, and task sheets or materials you choose to place there. It does not read, modify, or delete other files in your Drive, does not access Gmail, Contacts, or Calendar, and does not use cookies or trackers. The Google authorization does not give the app the user's account, email address, profile picture, or contacts, only the ability to list and read files inside that folder (and, once the materials-delivery feature ships, to write there). The scope is `https://www.googleapis.com/auth/drive`.
- **When data is sent, and what.** Only when you start a step and confirm the dispatch. The app then sends one text prompt to the member assigned to that step: the goal, the step title and acceptance criteria, the replies and evidence of prerequisite steps (this includes the full text of a receipt when a prerequisite came from a phone-side assistant), text excerpts of registered materials, and a correction note. Files themselves are never sent to any model service. Before every round the app lists the recipients and waits for your confirmation. If a member fails, the step may be reassigned to another member with the same role, according to your settings.
- **Joint review.** Review packets are stored on your computer; they are sent to matching model-type reviewers only after you start the automated joint review and confirm.
- **Storage and retention.** Data is stored only in your own Google Drive and on your own computer, and is kept until you delete it. There is no developer server and no server-side copy.
- **External recipients, as verified.** A local model (for example Ollama) keeps data on your device. The DeepSeek Open Platform API states in its privacy policy (Chapter 7, item 2) that, unless otherwise agreed in writing, inputs and outputs submitted through the platform may be used to develop, train, evaluate, and improve its models after security processing and de-identification, so content sent to it **may be used for model training**. Desktop agent command-line tools (for example Antigravity, 智谱 ZCode, Codex CLI, Qoder) forward content to their own model providers under their own terms; we have not verified each of their training policies. Bridge data is written only to your own private GitHub repository. We state verified facts and make no promises on behalf of third-party services. The current version of the app asks you to confirm the recipients before each round but does not automatically block such transfers.
- **Limited Use.** The app's use of Google API data is limited to the user-facing features: storing receipts, tracking progress, and, after your confirmation for each round, passing context to the member you chose. It is not otherwise transferred to third parties and is not used for advertising, resale, or credit assessment, and Google APIs are never used to create non-consensual intimate imagery (AI NCII) or for any such purpose. The app's use of Google APIs and any information received from them adheres to the [Google API Services User Data Policy, including the Limited Use requirements](https://developers.google.com/terms/api-services-user-data-policy#limited-use).
- **Your rights.** Revoke access at any time at [https://myaccount.google.com/connections](https://myaccount.google.com/connections), and delete data by deleting the files in Drive or on your computer.
- **Contact.** Email: [tianbingzhao1@gmail.com](mailto:tianbingzhao1@gmail.com) · [GitHub Issues](https://github.com/zhao818/world-corner-blog/issues)
