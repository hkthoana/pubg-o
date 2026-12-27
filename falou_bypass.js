(function () {
  var EXPIRES_ISO = "2099-12-31T23:59:59Z";
  var EXPIRES_MS = 4102444799000;
  var PRODUCT_ID = "app.falou.premium.yearly.ultra";
  var url = ($request && $request.url) ? $request.url : "";

  function finishJson(obj, statusCode) {
    var headers = {};
    if ($response && $response.headers) {
      for (var k in $response.headers) {
        if (!Object.prototype.hasOwnProperty.call($response.headers, k)) continue;
        var kl = k.toLowerCase();
        if (kl === "content-length" ||
            kl === "content-encoding" ||
            kl === "transfer-encoding" ||
            kl === "etag" ||
            kl === "alt-svc") {
          continue;
        }
        headers[k] = $response.headers[k];
      }
    }
    headers["Content-Type"] = "application/json; charset=utf-8";
    headers["Cache-Control"] = "no-store";
    $done({
      status: statusCode || 200,
      headers: headers,
      body: JSON.stringify(obj)
    });
  }

  // Request phase: strip cache/ETag headers and force identity encoding
  if (typeof $response === "undefined") {
    var reqHeaders = ($request && $request.headers) ? $request.headers : {};
    var cleaned = {};
    for (var k in reqHeaders) {
      if (!Object.prototype.hasOwnProperty.call(reqHeaders, k)) continue;
      var kl = k.toLowerCase();
      if (kl === "if-none-match" ||
          kl === "if-modified-since" ||
          kl === "accept-encoding") {
        continue;
      }
      cleaned[k] = reqHeaders[k];
    }
    cleaned["Accept-Encoding"] = "identity";
    $done({ headers: cleaned });
    return;
  }

  var respStatus = ($response && $response.status) ? $response.status : 200;
  var body = ($response && $response.body) ? $response.body : "";

  function patchEntitlementObject(node) {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) {
      for (var i = 0; i < node.length; i++) {
        patchEntitlementObject(node[i]);
      }
      return;
    }

    var boolTrueKeys = [
      "isSubscribed", "is_subscribed",
      "isPremium", "is_premium",
      "isUltra", "is_ultra",
      "hasSubscription", "has_subscription",
      "hasActiveSubscription", "has_active_subscription",
      "subscribed", "active", "valid", "ok",
      "atlasGrantsLessons", "isAutoRenew", "auto_renew_status"
    ];
    for (var i = 0; i < boolTrueKeys.length; i++) {
      var bk = boolTrueKeys[i];
      if (Object.prototype.hasOwnProperty.call(node, bk)) {
        node[bk] = true;
      }
    }

    if (Object.prototype.hasOwnProperty.call(node, "subscriptionStatus")) {
      node.subscriptionStatus = "subscribed";
    }
    if (Object.prototype.hasOwnProperty.call(node, "subscriptionStatusAI")) {
      node.subscriptionStatusAI = "subscribed";
    }
    if (Object.prototype.hasOwnProperty.call(node, "status") && typeof node.status === "string") {
      if (node.status === "free" || node.status === "expired" || node.status === "inactive" || node.status === "none") {
        node.status = "subscribed";
      }
    }
    if (Object.prototype.hasOwnProperty.call(node, "productIdentifier")) {
      node.productIdentifier = PRODUCT_ID;
    }
    if (Object.prototype.hasOwnProperty.call(node, "product_id")) {
      node.product_id = PRODUCT_ID;
    }
    if (Object.prototype.hasOwnProperty.call(node, "product_ids") && Array.isArray(node.product_ids)) {
      if (node.product_ids.indexOf(PRODUCT_ID) === -1) {
        node.product_ids.push(PRODUCT_ID);
      }
    }
    if (Object.prototype.hasOwnProperty.call(node, "activeSubscriptions") && Array.isArray(node.activeSubscriptions)) {
      if (node.activeSubscriptions.indexOf(PRODUCT_ID) === -1) {
        node.activeSubscriptions.push(PRODUCT_ID);
      }
    }
    if (Object.prototype.hasOwnProperty.call(node, "expires_date")) {
      node.expires_date = typeof node.expires_date === "number" ? EXPIRES_MS : EXPIRES_ISO;
    }
    if (Object.prototype.hasOwnProperty.call(node, "expirationDate")) {
      node.expirationDate = typeof node.expirationDate === "number" ? EXPIRES_MS : EXPIRES_ISO;
    }
    if (Object.prototype.hasOwnProperty.call(node, "expiresAt")) {
      node.expiresAt = typeof node.expiresAt === "number" ? EXPIRES_MS : EXPIRES_ISO;
    }

    for (var key in node) {
      if (!Object.prototype.hasOwnProperty.call(node, key)) continue;
      if (typeof node[key] === "object" && node[key] !== null) {
        patchEntitlementObject(node[key]);
      }
    }
  }

  try {
    // 1. /subscription/validate or falou-subscription-server
    if (url.indexOf("sub.falou.app/subscription/") !== -1 ||
        url.indexOf("falou-subscription-server") !== -1) {
      var data = {};
      if (body && body.trim().charAt(0) === "{") {
        data = JSON.parse(body);
        patchEntitlementObject(data);
      } else {
        data = {
          ok: true,
          valid: true,
          isSubscribed: true,
          isPremium: true,
          isUltra: true,
          status: "subscribed",
          subscriptionStatus: "subscribed",
          subscriptionStatusAI: "subscribed",
          productIdentifier: PRODUCT_ID,
          expirationDate: EXPIRES_ISO,
          entitlements: {
            is_premium: true,
            product_ids: [PRODUCT_ID],
            expires_date: EXPIRES_ISO
          }
        };
      }
      finishJson(data, 200);
      return;
    }

    // 2. Atlas entitlements / svc.falou.app JSON responses
    if (body && (body.trim().charAt(0) === "{" || body.trim().charAt(0) === "[")) {
      if (respStatus >= 400) {
        $done({});
        return;
      }
      var parsed = JSON.parse(body);
      patchEntitlementObject(parsed);
      finishJson(parsed, respStatus);
      return;
    }
  } catch (e) {
    // Fallback: pass through unmodified on parse error
  }

  $done({});
})();
