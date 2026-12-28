/*
 * SuperChinese & SuperTest VIP/CHAO/Max/HSKK Unlock (Shadowrocket)
 */

const NEGATIVE_KEYS = new Set([
  "vipexpired", "vip_expired", "isexpired", "is_expired",
  "expired", "isfree", "is_free", "islocked", "is_locked", "locked",
  "show_chao_buy", "showchaobuy", "maxexpired", "max_expired"
]);

const POSITIVE_KEYS = new Set([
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
  "free", "max", "ismax", "is_max", "maxstatus", "max_status"
]);

function setBoolOrInt(obj, key, targetBool) {
  const val = obj[key];
  if (typeof val === "boolean") {
    obj[key] = targetBool;
  } else if (typeof val === "number" && Number.isInteger(val)) {
    obj[key] = targetBool ? 1 : 0;
  } else if (typeof val === "string") {
    const low = val.toLowerCase();
    if (low === "true" || low === "false") {
      obj[key] = targetBool ? "true" : "false";
    } else if (low === "0" || low === "1") {
      obj[key] = targetBool ? "1" : "0";
    }
  }
}

function patchDict(obj) {
  if (!obj || typeof obj !== "object") return;
  if (Array.isArray(obj)) {
    for (const item of obj) patchDict(item);
    return;
  }

  for (const key of Object.keys(obj)) {
    const val = obj[key];
    const lk = key.toLowerCase();

    if (NEGATIVE_KEYS.has(lk)) {
      setBoolOrInt(obj, key, false);
    } else if (POSITIVE_KEYS.has(lk)) {
      setBoolOrInt(obj, key, true);
    } else if ((lk === "vip_type" || lk === "viptype") && typeof val === "number") {
      obj[key] = 1;
    } else if (lk === "strategy" && val === 0) {
      obj[key] = 1;
    } else if ((lk === "chao_num" || lk === "chaonum") && typeof val === "number" && val < 1) {
      obj[key] = 1;
    } else if (typeof val === "boolean" || val === 0 || val === 1) {
      if (/(vip|plus|premium|member|subscri|chao|max)/.test(lk)) {
        if (/(expir|end|over|cancel|buy)/.test(lk)) {
          setBoolOrInt(obj, key, false);
        } else {
          setBoolOrInt(obj, key, true);
        }
      }
    }

    if (val && typeof val === "object") {
      patchDict(val);
    }
  }
}

try {
  const body = $response.body;
  if (body) {
    const data = JSON.parse(body);
    patchDict(data);
    $done({ body: JSON.stringify(data) });
  } else {
    $done({});
  }
} catch (e) {
  $done({});
}
