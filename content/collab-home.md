---
title: "协作平台"
description: "协作平台（Collaboration Platform）是给项目负责人用的 Windows 本地工作台：把目标拆成任务步骤，派给电脑和手机上的 AI 助手，并通过你自己的 Google 云盘与手机端交换回执。"
url: "/collab/"
type: "collab"
hiddenInHomeList: true
build:
  list: never
---

**协作平台**是「世界一隅」推出的 Windows 本地工作台（桌面程序名为「工程协作台」）。它供项目负责人安排多智能体协作：把一个目标拆成带前置依赖的任务步骤，分别派给电脑上的 AI 助手和手机上的 AI 助手，收回每一步的回复，最后由负责人审核归档。

隐私政策：[协作平台隐私政策（Privacy Policy）](https://worldcorner.xyz/collab/privacy/)

## 协作平台做什么

- **目标拆解**：输入一个目标，由你选定的总控助手把它拆成 2 至 12 个任务节点，每个节点写明验收条件和前置依赖。
- **分工派单**：每个步骤可以派给本机的命令行助手、你配置的模型接口，或留作需要人工处理的步骤；同一成员一次只接一单。
- **手机端协作**：为手机上的 AI 助手（例如 Muse、Google AI Studio）生成任务单，并收回它们保存的审核回执。
- **独立复核**：参与过前置步骤的成员不能执行独立复核；成果经负责人确认后才归档。

## 为什么使用 Google 云盘

手机上的助手和电脑上的协作平台不直接通信，两边通过**你自己的** Google 云盘里的一个文件夹（默认名为「协作平台」）交换文件：

1. **收回回执**：手机端助手把审核回执保存到这个文件夹，协作平台把回执下载到你的电脑，并登记到对应的任务步骤。
2. **下发任务单和资料**：下一版本将支持把你指定的任务单和资料放进同一文件夹，供你自己的手机端助手读取。

连接使用开源工具 rclone，由你本人的 Google 账号授权，授权客户端建在你自己的 Google Cloud 项目中。云盘文件的传输只发生在你的设备和 Google 云盘之间：协作平台没有开发者服务器，也不经过中间服务器中转。

## 需要的 Google 授权范围

```text
https://www.googleapis.com/auth/drive
```

**通过 Google 授权得到什么**：协作平台不获取你的 Google 账号、邮箱、头像或通讯录。经你同意后，它得到的只是在上述文件夹内列出、读取（以及在下发资料时写入）文件的能力，用于「收回回执」和「下发任务单和资料」这两项功能，不作别的用途。

需要完整的云盘读写范围，是因为文件夹里的回执由手机上的其他应用写入，只允许应用读取「自己创建的文件」的较小范围（`drive.file`）读不到这些回执。实际使用中，协作平台只在你指定的「协作平台」文件夹内列出和读取文件，不读取也不修改你云盘中的其他文件，也不访问 Gmail、通讯录、日历等其他 Google 服务的数据。

**读写与只读的取舍**：当前版本对云盘只做读取（收回回执）。申请读写范围是为了「下发任务单和资料」：它需要在文件夹里创建和写入文件，只读范围做不到。只读范围（`drive.readonly`）在 Google 的分类里与读写范围同属受限范围，验证要求相同，换成只读并不能降低验证门槛，却会让下发功能无法实现。

## 面向谁、遵守什么

协作平台面向个人和团队负责人，在自己的 Google 账号和自己的设备上使用。它不投放广告，不出售用户数据，不把从 Google API 获得的数据用于广告。**使用规范**：严禁将协作平台或其使用的 Google API 用于创建、生成、传播或分享任何未经当事人同意的 AI 生成的私密或敏感图像、视频（AI NCII）；发现此类使用，开发者将停止向该用户提供更新与支持，并保留追究法律责任的权利。前置步骤的成果只有在你就该轮派发确认后，才会发给该步骤的执行成员；外部模型服务是否会把收到的内容用于训练，以及你该如何选择，见隐私政策的核实结果。协作平台对 Google API 的使用以及通过其接收的任何信息，遵守 [Google API 服务条款](https://developers.google.com/terms/) 和 [Google API 服务用户数据政策（包括有限使用要求）](https://developers.google.com/terms/api-services-user-data-policy#limited-use)。

## 下载与支持

- 程序下载与说明：[工程协作台（Windows 便携版）](https://worldcorner.xyz/downloads/engineering-ai/)
- 问题反馈：[GitHub Issues](https://github.com/zhao818/world-corner-blog/issues)

## English summary

**Collaboration Platform (协作平台)** is a Windows desktop workbench for project leads, published by 世界一隅 (World Corner) under the program name 工程协作台. It breaks a goal into dependent task steps, assigns each step to an AI assistant on the computer or on the user's own phone, collects every reply, and lets the project lead review and archive the results.

It uses the Google Drive scope `https://www.googleapis.com/auth/drive` only within a folder named 协作平台 in the user's own Google Drive: the current version reads review receipts that the user's own phone-side assistants save there, and an upcoming version will also write task sheets and materials into that same folder. The read-write scope is requested because writing needs it; the read-only scope `drive.readonly` is in the same restricted category at Google, and the narrower `drive.file` scope cannot read receipts written by other apps. Transfers happen directly between the user's device and Google Drive through the open-source tool rclone. There is no developer server.

**What the Google authorization grants.** The app does not obtain the user's Google account, email address, profile picture, or contacts. With the user's consent it only gains the ability to list, read, and (when materials are pushed) write files inside the folder described above, for the two features "collect receipts" and "deliver task sheets and materials", and for no other purpose.

**Rules of use.** Using 协作平台 or the Google APIs it relies on to create, generate, distribute, or share non-consensual AI-generated intimate or sensitive images or videos (AI NCII) is strictly prohibited. If such use is found, the developer will stop providing updates and support to that user and reserves the right to pursue legal action.

Replies from earlier steps are sent to the member assigned to a later step only after the user confirms that round of dispatch. Whether an external model service may use received content for training, and how to choose, is documented with verified facts in the privacy policy.

The app does not advertise and does not sell data. It follows the [Google API Terms of Service](https://developers.google.com/terms/) and the [Google API Services User Data Policy, including the Limited Use requirements](https://developers.google.com/terms/api-services-user-data-policy#limited-use).

Privacy policy: [https://worldcorner.xyz/collab/privacy/](https://worldcorner.xyz/collab/privacy/) · Download: [https://worldcorner.xyz/downloads/engineering-ai/](https://worldcorner.xyz/downloads/engineering-ai/)
