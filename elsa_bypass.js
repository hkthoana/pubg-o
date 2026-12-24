(function () {
  var EXPIRE_TS = 4102444800; // 2100-01-01T00:00:00Z
  var START_TS = 1731226709;

  if (typeof $response === "undefined") {
    var reqHeaders = ($request && $request.headers) ? $request.headers : {};
    var cleaned = {};
    for (var rk in reqHeaders) {
      if (!Object.prototype.hasOwnProperty.call(reqHeaders, rk)) continue;
      var rkl = rk.toLowerCase();
      if (rkl === "if-none-match" || rkl === "if-modified-since" || rkl === "accept-encoding") continue;
      cleaned[rk] = reqHeaders[rk];
    }
    cleaned["Accept-Encoding"] = "identity";
    $done({ headers: cleaned });
    return;
  }

  var url = ($request && $request.url) ? $request.url : "";
  var path = url.replace(/^https?:\/\/[^\/]+/, "").split("?")[0].replace(/\/+/g, "/");
  var rawBody = ($response && $response.body) ? $response.body : "{}";

  var data = {};
  try {
    data = JSON.parse(rawBody);
  } catch (e) {
    data = {};
  }

  function unlockTree(obj) {
    if (!obj || typeof obj !== "object") return 0;
    var cnt = 0;
    if (Array.isArray(obj)) {
      for (var i = 0; i < obj.length; i++) cnt += unlockTree(obj[i]);
      return cnt;
    }
    if (obj.is_unlocked === false) {
      obj.is_unlocked = true;
      cnt++;
    }
    if (obj.is_locked === true) {
      obj.is_locked = false;
      cnt++;
    }
    for (var k in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, k) && typeof obj[k] === "object") {
        cnt += unlockTree(obj[k]);
      }
    }
    return cnt;
  }

  function finishJson(obj, status) {
    var headers = {};
    if ($response && $response.headers) {
      for (var k in $response.headers) {
        if (Object.prototype.hasOwnProperty.call($response.headers, k)) {
          var lk = k.toLowerCase();
          if (lk !== "content-length" && lk !== "content-encoding" && lk !== "transfer-encoding") {
            headers[k] = $response.headers[k];
          }
        }
      }
    }
    headers["Content-Type"] = "application/json";
    headers["Cache-Control"] = "no-store";
    $done({
      status: status || 200,
      headers: headers,
      body: JSON.stringify(obj)
    });
  }

  // 1. /entitlement/api/v1/user/entitlements
  if (path === "/entitlement/api/v1/user/entitlements") {
    var ownerId = (data.tier && data.tier.owner_id) ? data.tier.owner_id : "";
    var tierObj = {
      code: "premium",
      start_at: START_TS,
      expire_at: EXPIRE_TS,
      owner_type: "individual",
      owner_id: ownerId
    };
    data.tier = tierObj;
    data.tiers = [
      tierObj,
      {
        code: "professional",
        start_at: START_TS,
        expire_at: EXPIRE_TS,
        owner_type: "individual",
        owner_id: ownerId
      }
    ];
    if (!data.entitlements) data.entitlements = {};
    data.entitlements.memberships = [
      {
        code: "elsa_speak.membership.premium",
        start_at: START_TS,
        expire_at: EXPIRE_TS,
        application: "elsa_speak",
        owner_type: "individual",
        owner_id: ownerId
      }
    ];
    var feats = data.entitlements.features || [];
    for (var i = 0; i < feats.length; i++) {
      feats[i].expire_at = EXPIRE_TS;
      feats[i].credit_total = null;
    }
    data.entitlements.features = feats;
    var assets = data.entitlements.assets || [];
    for (var j = 0; j < assets.length; j++) {
      assets[j].expire_at = EXPIRE_TS;
      assets[j].credit_total = 999999;
    }
    data.entitlements.assets = assets;
    finishJson(data, 200);
    return;
  }

  // 2. /entitlement/api/v1/user/entitlement/<code>
  if (path.indexOf("/entitlement/api/v1/user/entitlement/") === 0) {
    var parts = path.split("/");
    var code = parts[parts.length - 1] || "elsa_speak.feature.lesson";
    data.code = data.code || code;
    data.expire_at = EXPIRE_TS;
    data.credit_used = 0;
    data.credit_remaining = 999999;
    data.credit_total = 999999;
    data.limit_key = null;
    data.reason = null;
    data.limits = [];
    finishJson(data, 200);
    return;
  }

  // 3. /entitlement/api/v1/user/operator/play_lesson
  if (path === "/entitlement/api/v1/user/operator/play_lesson") {
    var avail = data.available_entitlements || [];
    var uid = data.user_id || ((avail.length > 0 && avail[0].user_id) ? avail[0].user_id : "");
    var patched = {
      allowed: true,
      user_id: uid,
      code: "elsa_speak.feature.lesson",
      expire_at: EXPIRE_TS,
      credit_used: 0,
      credit_remaining: 999999,
      credit_total: 999999,
      limit_key: null,
      reason: null,
      limits: [],
      owner_type: "individual",
      available_entitlements: [
        {
          user_id: uid,
          code: "elsa_speak.feature.lesson",
          expire_at: EXPIRE_TS,
          credit_used: 0,
          credit_remaining: 999999,
          credit_total: 999999,
          limit_key: null,
          reason: null,
          owner_type: "individual"
        }
      ]
    };
    finishJson(patched, 200);
    return;
  }

  // 4. /sl-api/api/users/me/subscriptions
  if (path === "/sl-api/api/users/me/subscriptions") {
    data.subscriptions = [
      {
        product: "premium_lifetime_membership_ios_non_consumable",
        package: "premium",
        product_type: "lifetime",
        order_id: "elsa_vip_lifetime",
        start: START_TS,
        end: EXPIRE_TS,
        start_utc: "2024-11-10 08:18:29",
        end_utc: "2100-01-01 00:00:00",
        credit_total_per_month: -1,
        credit_limit_per_recording: -1,
        credit_remaining: 999999,
        is_trial: false,
        additional_note: null,
        receipts: [],
        payment_method: "apple"
      }
    ];
    finishJson(data, 200);
    return;
  }

  // 5. /product-catalog/v1/eligible/upgrade-to-premium
  if (path === "/product-catalog/v1/eligible/upgrade-to-premium") {
    data.eligible = false;
    data.current_tier = "premium";
    data.current_platform = "ios";
    data.is_lifetime_membership = true;
    finishJson(data, 200);
    return;
  }

  // 6. /speak-app/v1/skills/* & /speak-app/v2/avatars/*
  if (path.indexOf("/speak-app/v1/skills/") === 0 || path.indexOf("/speak-app/v2/avatars") === 0) {
    if (unlockTree(data) > 0) {
      finishJson(data, 200);
      return;
    }
    $done({});
    return;
  }

  $done({});
})();
