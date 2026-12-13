(function () {
    var GITHUB_MODULES_BASE = "https://raw.githubusercontent.com/hkthoana/pubg-o/main/dumped_modules";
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
        var url = $request.url || "";

        if (url.indexOf("owen-source-modules-free-external-test.owenindahouse-dev.workers.dev") !== -1) {
            if (url.indexOf("/v1/source-modules/manifest") !== -1) {
                $done({
                    response: {
                        status: 302,
                        headers: {
                            "Location": GITHUB_MODULES_BASE + "/manifest.json?v=2"
                        }
                    }
                });
                return;
            }
            var m = url.match(/\/module\/(source-\d+)/);
            if (m) {
                $done({
                    response: {
                        status: 302,
                        headers: {
                            "Location": GITHUB_MODULES_BASE + "/" + m[1] + ".bin"
                        }
                    }
                });
                return;
            }
            $done({});
            return;
        }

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
