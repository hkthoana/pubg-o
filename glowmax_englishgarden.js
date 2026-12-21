(function () {
  var EXPIRES_ISO = "2099-12-31T23:59:59Z";
  var PURCHASE_ISO = "2026-08-11T17:18:35Z";

  // Request phase: strip ETag/cache headers so server returns 200 with body
  if (typeof $response === "undefined") {
    var reqHeaders = ($request && $request.headers) ? $request.headers : {};
    var cleaned = {};
    for (var k in reqHeaders) {
      if (!Object.prototype.hasOwnProperty.call(reqHeaders, k)) continue;
      var kl = k.toLowerCase();
      if (kl === "if-none-match" || kl === "if-modified-since" || kl === "x-revenuecat-etag") {
        continue;
      }
      cleaned[k] = reqHeaders[k];
    }
    $done({ headers: cleaned });
    return;
  }

  var url = ($request && $request.url) ? $request.url : "";
  var body = ($response && $response.body) ? $response.body : "";
  if (!body) {
    $done({});
    return;
  }

  try {
    // 1. GlowMax - RevenueCat subscriber entitlements
    if (url.indexOf("api.revenuecat.com/v1/subscribers/") !== -1 &&
        url.indexOf("/offerings") === -1 &&
        url.indexOf("/attributes") === -1) {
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
        $done({ body: JSON.stringify(rc) });
        return;
      }
    }

    // 2. GlowMax - Backend credits & is_premium
    if (url.indexOf("api.glowmax.instory.codes/api/v1/me/credits") !== -1) {
      var cr = JSON.parse(body);
      cr.credits = 9999;
      cr.glowup_credits = 9999;
      cr.is_premium = true;
      $done({ body: JSON.stringify(cr) });
      return;
    }

    // 3. GlowMax - Tutorial status & videos
    if (url.indexOf("api.glowmax.instory.codes/api/v1/tutorial/") !== -1) {
      var tut = JSON.parse(body);
      if (tut && typeof tut === "object" && Object.prototype.hasOwnProperty.call(tut, "unlocked")) {
        tut.unlocked = true;
        $done({ body: JSON.stringify(tut) });
        return;
      }
    }

    // 4. English Garden (FormStudy) - Supabase user_entitlements
    if (url.indexOf("exwxpcliznbykkbaaboj.supabase.co/rest/v1/user_entitlements") !== -1) {
      var spoofed = [
        {
          product_id: "premium_lifetime",
          store: "app_store",
          is_active: true,
          expires_at: EXPIRES_ISO
        }
      ];
      $done({ body: JSON.stringify(spoofed) });
      return;
    }
  } catch (e) {}

  $done({});
})();
