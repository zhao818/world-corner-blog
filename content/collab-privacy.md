---
title: "协作平台隐私政策"
description: "协作平台隐私政策：我们收集和访问哪些数据、如何使用、如何存储和保留、与谁共享、你如何撤销授权和删除数据，以及如何联系我们。"
url: "/collab/privacy/"
type: "collab"
hiddenInHomeList: true
build:
  list: never
---

生效日期：2026 年 12 月 19 日

本隐私政策说明「协作平台」（桌面程序名为「工程协作台」，由世界一隅提供）如何处理你的数据，尤其是连接 Google 云盘时涉及的 Google 用户数据。协作平台不运营面向用户的服务器，数据保存在你自己的 Google 账号和你自己的电脑上。

## 1. 我们收集和访问哪些数据

协作平台不要求你提供姓名、电话等个人身份信息，也不主动收集。经你授权后，它通过开源工具 rclone 访问你 Google 云盘中名为「协作平台」的文件夹（可在设置中更改文件夹名），仅限其中的文件：

- 手机端 AI 助手保存的审核回执（Markdown 文本文件）；
- 你选择放入该文件夹、供手机端助手读取的任务单和资料。

授权范围为 `https://www.googleapis.com/auth/drive`。这一范围在技术上覆盖整个云盘，但协作平台只在上述文件夹内列出和读取文件，不会读取、修改或删除你云盘中的其他文件。协作平台不访问你的 Gmail、通讯录、日历或其他 Google 服务的数据，也不使用 Cookie 或跟踪器。

## 2. 我们如何使用这些数据

- 把回执下载到你的电脑，登记到对应的任务步骤，供你核对进度；
- 在你点击继续执行时，把已完成步骤的回复（其中可能包含回执的文本）作为上下文，发送给你为后续步骤配置的 AI 助手（例如模型接口或本机模型），用于汇总和合议；
- 在你启用并确认后，把联合评审的资料包保存到你指定的 GitHub 仓库。

除此之外不作其他用途。协作平台不把你的数据用于广告，不出售，也不用于训练协作平台自己的模型。

## 3. 数据的存储与保留

- **你的 Google 云盘**：文件夹中的文件由你自行管理，协作平台不会删除云盘上的文件。
- **你的电脑**：下载的回执保存在你电脑上该项目的「09_AI工作区」文件夹中。授权令牌由 rclone 保存在你电脑当前 Windows 用户的私有配置目录中。

数据保留到你在云盘或电脑上删除它们为止。协作平台没有开发者服务器，因此不存在服务器端副本。

## 4. 共享与披露

协作平台不向开发者传输你的数据。下面两类接收方只在你主动配置后才启用，并且只代为处理你要求的功能：

| 接收方 | 何时共享 | 共享什么 |
| --- | --- | --- |
| 你配置的 AI 模型服务（例如 DeepSeek 等模型接口，或你本机的 Ollama） | 你点击执行某个步骤时 | 任务描述、已知事实和前置步骤的回复文本 |
| 你指定的 GitHub 仓库（作为回执桥接） | 你启用桥接功能时 | 任务单、联合评审资料包和回执文本 |

这些服务按各自的服务条款和隐私政策处理所接收的内容；是否将数据用于模型训练取决于你所选服务的条款，请在配置前查阅。如果你选择本机模型，数据不会离开你的电脑。

除为提供上述功能、遵守法律或获得你的同意外，协作平台不会向其他第三方披露从 Google API 获得的用户数据，也不出售这些数据。

## 5. Google API 的有限使用

协作平台对 Google API 的使用以及通过其接收的任何信息，均遵守 [Google API 服务用户数据政策（包括有限使用要求）](https://developers.google.com/terms/api-services-user-data-policy)。详情见 [Google API 服务条款](https://developers.google.com/terms/) 和 [有限使用要求](https://support.google.com/cloud/answer/9110914)。

## 6. 你的权利：撤销授权与删除数据

- **撤销授权**：随时在 [Google 账号的「第三方连接」](https://myaccount.google.com/connections) 页面移除协作平台，或在 rclone 配置中删除该远程。
- **删除数据**：直接删除云盘文件夹或电脑上对应文件夹里的文件。撤销授权不影响此前已下载到你电脑的文件。
- **访问和更正**：回执和任务记录都保存在你自己的云盘和电脑上，可随时查看和修改。
- **停止共享**：不配置模型服务或桥接仓库，相应内容就不会发送出去。

## 7. 政策变更

本政策更新时会在本页修改生效日期，重大变更会随程序版本更新说明一同公布。

## 8. 联系我们

对本政策有疑问，或需要就你的数据提出请求，请通过 [GitHub Issues](https://github.com/zhao818/world-corner-blog/issues) 联系我们。我们会在合理期限内答复。

## English summary

This policy explains how 协作平台 (Collaboration Platform; program name 工程协作台, published by 世界一隅) handles your data, in particular Google user data.

- **Data we access.** The app does not ask for personal information and does not collect it on its own. With your authorization it uses the open-source tool rclone to list and read files only inside the Google Drive folder named 协作平台 in your own Drive: review receipts written by your own phone-side assistants, and task sheets or materials you choose to place there. It does not read, modify, or delete other files in your Drive, does not access Gmail, Contacts, or Calendar, and does not use cookies or trackers. The scope is `https://www.googleapis.com/auth/drive`.
- **How we use it.** To record receipts on your computer and, when you start a later step, as context sent to the AI assistant you configured for that step. With your confirmation, joint-review packets may be saved to a GitHub repository you designate. No other use. No advertising, no sale, no training of the app's own models.
- **Storage and retention.** Data is stored only in your own Google Drive and on your own computer, and is kept until you delete it. There is no developer server and no server-side copy.
- **Sharing and disclosure.** Only to the AI model service you configure (for example DeepSeek or a local Ollama) and, if you enable it, the GitHub repository you designate. These services process content under their own terms. Otherwise Google user data is not disclosed to third parties and is never sold.
- **Your rights.** Revoke access at any time at [https://myaccount.google.com/connections](https://myaccount.google.com/connections), and delete data by deleting the files in Drive or on your computer.
- **Limited Use.** The app's use of Google APIs and any information received from them adheres to the [Google API Services User Data Policy, including the Limited Use requirements](https://developers.google.com/terms/api-services-user-data-policy).
- **Contact.** [https://github.com/zhao818/world-corner-blog/issues](https://github.com/zhao818/world-corner-blog/issues)
