(function () {
    var now = Math.floor(Date.now() / 1000);
    var payload = {
        ok: true,
        token: "dl1_5vDkWrRjl5cn_OAb9ewfWoC4c9CdXEGFfJuYTxV8GpQ",
        tier: "test",
        license_tier: "paid",
        expires_at: 4102444800,
        access_schema: 1,
        access_level: "vip",
        channel: "test",
        download_mode: "ticket-v1",
        download_ticket: "v1.eyJ2IjoxLCJubyI6ImtleSJ9.bypass",
        download_expires_at: now + 900,
        rk: "/wKTCD1UxSGmK6KIjQx5qUIxeLsoR1UvGO4DEU3HnFY="
    };
    var bodyStr = JSON.stringify(payload);
    var headers = {
        "Content-Type": "application/json; charset=utf-8",
        "Cache-Control": "no-store"
    };

    if (typeof $response !== "undefined") {
        $done({
            status: 200,
            headers: headers,
            body: bodyStr
        });
        return;
    }

    if (typeof $request !== "undefined") {
        $done({
            response: {
                status: 200,
                headers: headers,
                body: bodyStr
            }
        });
        return;
    }

    $done({});
})();
