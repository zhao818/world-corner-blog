# -*- coding: utf-8 -*-
"""公众号凭证读取 — 密钥不进仓库，来源优先级与 platforms/wechat.py 一致"""
import json, os

APPID = "wx331b651c8159fdcb"
COOKIE_PATH = os.path.expanduser("~/.claude/platform-cookies.json")
ENV_FILE = os.path.expanduser("~/.env_wx")


def appsecret():
    try:
        if os.path.exists(COOKIE_PATH):
            with open(COOKIE_PATH, encoding="utf-8") as f:
                creds = (json.load(f).get("wechat") or {})
            secret = creds.get("appsecret", "")
            if secret:
                return secret
    except (OSError, ValueError):
        pass
    try:
        if os.path.exists(ENV_FILE):
            with open(ENV_FILE, encoding="utf-8") as f:
                for line in f:
                    line = line.strip()
                    if line.startswith("WX_APPSECRET="):
                        secret = line.split("=", 1)[1].strip()
                        if secret:
                            return secret
    except OSError:
        pass
    return os.environ.get("WX_APPSECRET", "")


def require_appsecret():
    secret = appsecret()
    if not secret:
        raise SystemExit(
            "缺少公众号 APPSECRET：请写入 " + ENV_FILE + " 的 WX_APPSECRET= 行，"
            "或 " + COOKIE_PATH + " 的 wechat.appsecret 字段，或设置 WX_APPSECRET 环境变量。"
            "轮换后的密钥不要提交进仓库。"
        )
    return secret
