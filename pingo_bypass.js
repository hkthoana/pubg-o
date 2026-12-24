(function () {
  var PRO_PRODUCT_ID = "com.picoai.subscription.yearly";
  var STARTS_AT = "2025-01-01T00:00:00.000Z";
  var EXPIRES_AT = "2099-12-31T23:59:59.000Z";

  // http-request: strip cache headers on static_config so server returns 200 OK instead of 304
  if (typeof $response === "undefined") {
    var headers = Object.assign({}, $request.headers || {});
    delete headers["If-None-Match"];
    delete headers["if-none-match"];
    delete headers["If-Modified-Since"];
    delete headers["if-modified-since"];
    $done({ headers: headers });
    return;
  }

  // http-response
  var url = ($request && $request.url) ? $request.url.toLowerCase() : "";
  var body = $response.body;
  if (!body) {
    $done({});
    return;
  }

  var data;
  try {
    data = JSON.parse(body);
  } catch (e) {
    $done({});
    return;
  }

  if (!data || typeof data !== "object") {
    $done({});
    return;
  }

  if (url.indexOf("api.superwall.me") !== -1 && url.indexOf("/static_config") !== -1) {
    if (Array.isArray(data.trigger_options)) {
      for (var i = 0; i < data.trigger_options.length; i++) {
        var t = data.trigger_options[i];
        if (t && typeof t === "object") {
          t.feature_gating = "NON_GATED";
          t.rules = [];
        }
      }
    }
    if (Array.isArray(data.triggers)) {
      for (var j = 0; j < data.triggers.length; j++) {
        var tc = data.triggers[j];
        if (tc && typeof tc === "object") {
          tc.featureGating = "NON_GATED";
          tc.rules = [];
        }
      }
    }
    if (Array.isArray(data.paywall_responses)) {
      for (var k = 0; k < data.paywall_responses.length; k++) {
        var pw = data.paywall_responses[k];
        if (pw && typeof pw === "object") {
          pw.feature_gating = "NON_GATED";
        }
      }
    }
    $done({ body: JSON.stringify(data) });
    return;
  }

  if (url.indexOf("subscriptions-api.superwall.com") !== -1 && url.indexOf("/entitlements") !== -1) {
    data.entitlements = [
      {
        identifier: "pro",
        type: "SERVICE_LEVEL"
      }
    ];

    if (!data.customerInfo || typeof data.customerInfo !== "object") {
      data.customerInfo = {};
    }

    var ents = data.customerInfo.entitlements;
    if (!Array.isArray(ents) || ents.length === 0) {
      ents = [
        {
          identifier: "pro",
          type: "SERVICE_LEVEL",
          productIds: [PRO_PRODUCT_ID]
        }
      ];
    }

    for (var m = 0; m < ents.length; m++) {
      var ent = ents[m];
      if (ent && typeof ent === "object") {
        ent.isActive = true;
        ent.isLifetime = true;
        ent.willRenew = true;
        ent.store = "APP_STORE";
        ent.latestProductId = PRO_PRODUCT_ID;
        ent.startsAt = STARTS_AT;
        ent.expiresAt = EXPIRES_AT;
        ent.state = "SUBSCRIBED";
        ent.offerType = null;
      }
    }

    data.customerInfo.entitlements = ents;
    data.customerInfo.subscriptions = [
      {
        productId: PRO_PRODUCT_ID,
        isActive: true,
        isLifetime: true,
        willRenew: true,
        isSandbox: false,
        store: "APP_STORE",
        startsAt: STARTS_AT,
        expiresAt: EXPIRES_AT,
        state: "SUBSCRIBED",
        offerType: null
      }
    ];

    if (!Array.isArray(data.customerInfo.nonSubscriptions)) {
      data.customerInfo.nonSubscriptions = [];
    }

    $done({ body: JSON.stringify(data) });
    return;
  }

  $done({});
})();
