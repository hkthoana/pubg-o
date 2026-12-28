"""
SuperChinese VIP MITM Rewriter v3
- Unlocks VIP + CHAO (1000 days)
- Unlocks all lessons (unlock=1, free=1)
- Blocks ads & hides purchase/trial popups
Run: mitmweb -s mitm_superchinese.py --listen-host 192.168.1.21 --listen-port 8888 --web-port 8081
"""
import json
import os
import time
from mitmproxy import http

TARGET_HOSTS = ("api.superchinese.com", "api.hskonline.com")
DUMP_FILE = os.path.join(os.path.dirname(os.path.abspath(__file__)), "mitm_dump.jsonl")

NEGATIVE_KEYS = {
    "vipexpired", "vip_expired", "isexpired", "is_expired",
    "expired", "isfree", "is_free", "islocked", "is_locked", "locked",
    "show_chao_buy", "showchaobuy", "maxexpired", "max_expired",
}

POSITIVE_KEYS = {
    "vip", "isvip", "is_vip", "vipstatus", "vip_status",
    "plus", "isplus", "is_plus", "plusstatus", "plus_status",
    "chao", "ischao", "is_chao", "chaostatus", "chao_status",
    "premium", "ispremium", "is_premium", "haspremium", "has_premium",
    "member", "ismember", "is_member",
    "subscribed", "issubscribed", "is_subscribed",
    "hassubscription", "has_subscription",
    "ischaopremium", "is_chao_premium", "ispluspremium", "is_plus_premium",
    "chaosubscribed", "chao_subscribed", "plussubscribed", "plus_subscribed",
    "unlocked", "isunlocked", "is_unlocked", "unlock", "canstudy", "can_study",
    "free", "max", "ismax", "is_max", "maxstatus", "max_status",
}

PATCHED_COUNT = 0


def set_bool_or_int(obj: dict, key: str, target_bool: bool) -> bool:
    val = obj[key]
    if isinstance(val, bool):
        if val != target_bool:
            obj[key] = target_bool
            return True
    elif isinstance(val, int):
        target_int = 1 if target_bool else 0
        if val != target_int:
            obj[key] = target_int
            return True
    elif isinstance(val, str) and val.lower() in ("0", "1", "true", "false"):
        target_str = ("true" if target_bool else "false") if val.lower() in ("true", "false") else ("1" if target_bool else "0")
        if val != target_str:
            obj[key] = target_str
            return True
    return False


def patch_dict(obj: dict) -> bool:
    changed = False
    for key in list(obj.keys()):
        val = obj[key]
        lk = key.lower()

        if lk in NEGATIVE_KEYS:
            if set_bool_or_int(obj, key, False):
                changed = True
        elif lk in POSITIVE_KEYS:
            if set_bool_or_int(obj, key, True):
                changed = True
        elif lk in ("vip_type", "viptype") and isinstance(val, int):
            if val != 1:
                obj[key] = 1
                changed = True
        elif lk == "strategy" and val == 0:
            obj[key] = 1
            changed = True
        elif lk in ("chao_num", "chaonum") and isinstance(val, int):
            if val < 1:
                obj[key] = 1
                changed = True
        elif isinstance(val, (bool, int)) and not isinstance(val, float):
            if any(x in lk for x in ("vip", "plus", "premium", "member", "subscri", "chao")):
                if any(x in lk for x in ("expir", "end", "over", "cancel", "buy")):
                    if set_bool_or_int(obj, key, False):
                        changed = True
                elif isinstance(val, bool) or val in (0, 1):
                    if set_bool_or_int(obj, key, True):
                        changed = True

        if isinstance(val, dict):
            if patch_dict(val):
                changed = True
        elif isinstance(val, list):
            for item in val:
                if isinstance(item, dict):
                    if patch_dict(item):
                        changed = True

    return changed


def patch_specific_endpoint(path: str, data):
    if not isinstance(data, dict):
        return False

    changed = False

    # 1. Profile: 1000-day VIP + CHAO, hide buy guide
    if path.startswith("/v2/my/profile"):
        now_ts = int(data.get("serverTime") or time.time())
        expire_1000d = now_ts + 1000 * 86400
        data["vip"] = 1
        data["is_chao"] = 1
        data["chao_num"] = 1
        data["vip_type"] = 1
        data["vip_expired"] = expire_1000d
        data["chao_expired"] = expire_1000d
        data["vip_label"] = "Super Chinese CHAO (1000 ngày)"
        if isinstance(data.get("vip_buy_guide"), dict):
            data["vip_buy_guide"] = {"interval": 0, "daily_limit": 0}
        changed = True

    # 2. Block ads
    elif path.startswith("/v1/ad/info"):
        flow_empty = {"ads": [], "list": [], "items": [], "show": 0, "status": 0}
        for k, v in flow_empty.items():
            if k in data:
                data[k] = v
        if "info" in data:
            data["info"] = None
        changed = True

    # 3. Hide VIP promo activity & trial popup
    elif path.startswith("/v5/vip/activity"):
        data["activity"] = 0
        data["duration"] = 0
        changed = True

    elif path.startswith("/v1/chao/trial-popup"):
        for k in list(data.keys()):
            if isinstance(data[k], int):
                data[k] = 0
            elif isinstance(data[k], bool):
                data[k] = False
        changed = True

    # 4. Hide buy CHAO button in AI config
    elif path.startswith("/v1/ai/config"):
        data["show_chao_buy"] = 0
        changed = True

    # 5. SuperTest VIP package-check
    elif path.startswith("/v1/vip/package-check"):
        for k in ("status", "valid", "has_package", "is_vip", "vip"):
            if k in data:
                data[k] = 1
        changed = True

    # 6. SuperTest HSKK strategy
    elif path.startswith("/hskk/"):
        if "strategy" in data:
            data["strategy"] = 1
            changed = True
        for list_key in ("items", "exam", "special"):
            if isinstance(data.get(list_key), list):
                for item in data[list_key]:
                    if isinstance(item, dict) and "strategy" in item:
                        item["strategy"] = 1
                        changed = True

    return changed


def response(flow: http.HTTPFlow) -> None:
    global PATCHED_COUNT

    if not any(h in flow.request.pretty_host for h in TARGET_HOSTS):
        return

    ct = flow.response.headers.get("content-type", "")
    if "json" not in ct:
        return

    path = flow.request.path.split("?")[0]
    body = flow.response.get_text(strict=False)
    if not body:
        return

    try:
        data = json.loads(body)
    except Exception:
        return

    if any(p in path for p in ("/hskk/", "/v4/exam/", "/v1/vip/", "/v1/max/")):
        with open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "hsk_dump.jsonl"), "a", encoding="utf-8") as df:
            df.write(json.dumps({"path": path, "data": data}, ensure_ascii=False) + "\n")

    changed = patch_specific_endpoint(path, data)
    if isinstance(data, dict):
        if patch_dict(data):
            changed = True
    elif isinstance(data, list):
        for item in data:
            if isinstance(item, dict) and patch_dict(item):
                changed = True

    if changed:
        PATCHED_COUNT += 1
        flow.response.set_text(json.dumps(data, ensure_ascii=False))
        print(f"[MITM] ✅ Patched {path} (#{PATCHED_COUNT})")
