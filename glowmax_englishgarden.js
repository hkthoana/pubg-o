(function () {
  var EXPIRES_ISO = "2099-12-31T23:59:59Z";
  var PURCHASE_ISO = "2026-08-11T17:18:35Z";
  var url = ($request && $request.url) ? $request.url : "";

  function isRevenueCatSubscriberEndpoint(targetUrl) {
    return targetUrl.indexOf("api.revenuecat.com/v1/subscribers/") !== -1 &&
      targetUrl.indexOf("/offerings") === -1 &&
      targetUrl.indexOf("/attributes") === -1;
  }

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

  // Request phase: strip cache/ETag headers and force identity encoding (avoid br/gzip/304)
  if (typeof $response === "undefined") {
    if (url.indexOf("api.revenuecat.com/v1/subscribers/") !== -1 && !isRevenueCatSubscriberEndpoint(url)) {
      $done({});
      return;
    }
    var reqHeaders = ($request && $request.headers) ? $request.headers : {};
    var cleaned = {};
    for (var k in reqHeaders) {
      if (!Object.prototype.hasOwnProperty.call(reqHeaders, k)) continue;
      var kl = k.toLowerCase();
      if (kl === "if-none-match" ||
          kl === "if-modified-since" ||
          kl === "x-revenuecat-etag" ||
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

  try {
    // 1. GlowMax - RevenueCat subscriber entitlements
    if (isRevenueCatSubscriberEndpoint(url)) {
      if (!body || respStatus >= 400) {
        $done({});
        return;
      }
      var rc = JSON.parse(body);
      if (rc && rc.subscriber) {
        rc.subscriber.entitlements = rc.subscriber.entitlements || {};
        rc.subscriber.entitlements.premium = {
          expires_date: EXPIRES_ISO,
          grace_period_expires_date: null,
          product_identifier: "glowmax_yearly",
          purchase_date: PURCHASE_ISO
        };
        rc.subscriber.entitlements.tutorial = {
          expires_date: EXPIRES_ISO,
          grace_period_expires_date: null,
          product_identifier: "glowmax_tutorial_monthly",
          purchase_date: PURCHASE_ISO
        };
        rc.subscriber.subscriptions = rc.subscriber.subscriptions || {};
        rc.subscriber.subscriptions.glowmax_yearly = {
          auto_resume_date: null,
          billing_issues_detected_at: null,
          display_name: "Glowmax Yearly",
          expires_date: EXPIRES_ISO,
          grace_period_expires_date: null,
          is_sandbox: false,
          management_url: "https://apps.apple.com/account/subscriptions",
          original_purchase_date: PURCHASE_ISO,
          ownership_type: "PURCHASED",
          period_type: "normal",
          purchase_date: PURCHASE_ISO,
          refunded_at: null,
          store: "app_store",
          store_transaction_id: "390002470581585",
          unsubscribe_detected_at: null
        };
        rc.subscriber.subscriptions.glowmax_tutorial_monthly = {
          auto_resume_date: null,
          billing_issues_detected_at: null,
          display_name: "Glowmax Tutorial Monthly",
          expires_date: EXPIRES_ISO,
          grace_period_expires_date: null,
          is_sandbox: false,
          management_url: "https://apps.apple.com/account/subscriptions",
          original_purchase_date: PURCHASE_ISO,
          ownership_type: "PURCHASED",
          period_type: "normal",
          purchase_date: PURCHASE_ISO,
          refunded_at: null,
          store: "app_store",
          store_transaction_id: "390002470581586",
          unsubscribe_detected_at: null
        };
        if (rc.dimensions && typeof rc.dimensions === "object") {
          rc.dimensions.subscription_status = "active";
          rc.dimensions.latest_expiration_at = 4102444799000;
          rc.dimensions.latest_product_identifier = "glowmax_yearly";
        }
        finishJson(rc, (respStatus >= 200 && respStatus < 300) ? respStatus : 200);
        return;
      }
    }

    // 2. GlowMax - Backend credits & is_premium
    if (url.indexOf("api.glowmax.instory.codes/api/v1/me/credits") !== -1) {
      if (respStatus >= 400) {
        $done({});
        return;
      }
      var cr = {};
      if (body) {
        try { cr = JSON.parse(body); } catch (ignore) { cr = {}; }
      }
      cr.credits = 9999;
      cr.glowup_credits = 9999;
      cr.is_premium = true;
      finishJson(cr, 200);
      return;
    }

    // 3. GlowMax - Tutorial status & videos
    if (url.indexOf("api.glowmax.instory.codes/api/v1/tutorial/") !== -1) {
      if (!body || respStatus >= 400) {
        $done({});
        return;
      }
      var tut = JSON.parse(body);
      if (tut && typeof tut === "object" && Object.prototype.hasOwnProperty.call(tut, "unlocked")) {
        tut.unlocked = true;
        finishJson(tut, 200);
        return;
      }
    }

    // 3b. GlowMax - Mock 200 OK on /api/v1/analyze/full when server returns 402 NOT_PREMIUM
    if (url.indexOf("api.glowmax.instory.codes/api/v1/analyze/full") !== -1) {
      if (respStatus >= 400) {
        var scoreObj = {
          id: "0d31187b-69eb-4661-8555-ade1731d5c81",
          overall_score: 88,
          psl_score: 6.5,
          psl_tier: "HTN",
          created_at: "2026-12-22T00:00:00Z",
          is_pinned: false
        };
        var mockScan = {
          id: scoreObj.id,
          overall_score: scoreObj.overall_score,
          psl_score: scoreObj.psl_score,
          psl_tier: scoreObj.psl_tier,
          created_at: scoreObj.created_at,
          is_pinned: scoreObj.is_pinned,
          data: scoreObj,
          result: scoreObj,
          analysis: scoreObj,
          scan: scoreObj,
          psl: scoreObj,
          psl_result: scoreObj,
          score: scoreObj,
          scores: scoreObj,
          metrics: scoreObj,
          summary: scoreObj,
          report: scoreObj,
          face: scoreObj,
          full: scoreObj,
          output: scoreObj,
          payload: scoreObj
        };
        finishJson(mockScan, 200);
        return;
      }
      $done({});
      return;
    }

    // 4. English Garden (FormStudy) - Supabase user_entitlements
    if (url.indexOf("exwxpcliznbykkbaaboj.supabase.co/rest/v1/user_entitlements") !== -1) {
      if (respStatus >= 400) {
        $done({});
        return;
      }
      var spoofed = [
        {
          product_id: "premium_lifetime",
          store: "app_store",
          is_active: true,
          expires_at: EXPIRES_ISO
        }
      ];
      finishJson(spoofed, 200);
      return;
    }
  } catch (e) {}

  $done({});
})();
