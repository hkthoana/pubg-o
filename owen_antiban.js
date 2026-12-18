(function () {
    if (typeof $request !== "undefined") {
        $done({
            response: {
                status: 200,
                headers: {
                    "Content-Type": "application/json; charset=utf-8",
                    "Cache-Control": "no-store"
                },
                body: JSON.stringify({
                    ret: 0,
                    code: 0,
                    ok: true
                })
            }
        });
        return;
    }
    $done({});
})();
