# 微信公众号 APPSECRET 已进入公开仓库

## 现象与证据

同一个 32 位十六进制密钥以字面量硬编码在 5 个脚本里，全部被 git 追踪：

```
scripts/push_draft.py:6
scripts/gen_and_push.py:27
scripts/push_ai_santao.py:24
scripts/push_ai_santao_v2.py:23
scripts/push_wechat_draft_intro.py:14
```

GitHub API 确认 `zhao818/world-corner-blog` 为 `"private": false, "visibility": "public"`，
且该字面量存在于根提交 `cc9e2af7`，即从仓库第一天起就在公开历史里。
任何能读仓库的人都能换取 `access_token`，向公众号发布或读取草稿。

同仓库其实已有正确写法：`scripts/platforms/wechat.py:15-26` 的 `_get_secret()`
按「平台 cookies → `~/.env_wx` 的 `WX_APPSECRET=`」顺序取值。

## 已完成（代码侧）

新增 `scripts/wx_credentials.py`，沿用与 `platforms/wechat.py` 相同的来源优先级
（`~/.claude/platform-cookies.json` 的 `wechat.appsecret` → `~/.env_wx` → `WX_APPSECRET`
环境变量），取不到时以明确中文提示退出。上述 5 个脚本改为
`APPSECRET = require_appsecret()`。

工作区已彻底无该字面量：`grep -rl "<secret>" --include=*.py --include=*.js .` 返回空；
6 个脚本 `python -m py_compile` 全部通过。

## 待办（只能由本人操作，Agent 不碰凭据）

1. **先在公众号后台轮换密钥**——历史里的旧值必须作废，只清 git 历史无效。
2. 轮换后写入 `~/.env_wx` 的 `WX_APPSECRET=`，跑一次推送脚本确认取到值。
3. 清理历史：`git filter-repo --replace-text` 后强推。本仓库约定不 force push，
   需要单独授权，且要确认没有他人正基于旧历史协作。
4. `platforms/wechat.py` 与新模块存在两份同逻辑的取值实现（前者是类方法，后者给独立脚本用）。
   确认脚本无误后可考虑合并，属可选清理，不影响安全。

## 验收标准

- `git log -S"<secret>" --all --oneline` 在清理后无结果。
- 5 个脚本在无环境变量时给出明确报错而非静默使用旧值。
- 旧密钥在微信后台显示已失效。
