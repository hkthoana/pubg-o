(function () {
    var payload = {
        ok: true,
        license_tier: "paid",
        access_level: "vip",
        tier: "chinese",
        channel: "chinese",
        expires_at: 4102444800,
        token: "owen-vip-session-token",
        rk: "/wKTCD1UxSGmK6KIjQx5qUIxeLsoR1UvGO4DEU3HnFY="
    };
    $done({
        response: {
            status: 200,
            headers: {
                "Content-Type": "application/json; charset=utf-8"
            },
            body: JSON.stringify(payload)
        }
    });
})();
