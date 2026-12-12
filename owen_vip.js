(function () {
    try {
        var body = $response && $response.body ? $response.body : "";
        if (!body) {
            $done({});
            return;
        }
        var data = JSON.parse(body);
        data.ok = true;
        data.license_tier = "paid";
        data.access_level = "vip";
        data.tier = "chinese";
        data.channel = "chinese";
        data.expires_at = 4102444800;
        $done({ body: JSON.stringify(data) });
    } catch (e) {
        $done({});
    }
})();
