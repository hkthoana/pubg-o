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
        data.expires_at = 4102444800;
        $done({
            status: 200,
            body: JSON.stringify(data)
        });
    } catch (e) {
        $done({});
    }
})();
