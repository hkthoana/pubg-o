(function () {
    var data = {};
    try {
        var body = $response && $response.body ? $response.body : "";
        if (body) {
            data = JSON.parse(body);
        }
    } catch (e) {
        data = {};
    }
    data.ok = true;
    data.license_tier = "paid";
    data.access_level = "vip";
    data.tier = "test";
    data.channel = "test";
    data.expires_at = 4102444800;
    if (!data.token) {
        data.token = "owen-vip-session-token";
    }
    if (!data.rk) {
        data.rk = "/wKTCD1UxSGmK6KIjQx5qUIxeLsoR1UvGO4DEU3HnFY=";
    }
    $done({
        status: 200,
        headers: {
            "Content-Type": "application/json; charset=utf-8"
        },
        body: JSON.stringify(data)
    });
})();
