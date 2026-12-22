export default {
    async fetch(request) {
        if (request.method !== "POST") {
            return Response.json(
                { ok: false, error: "Method not allowed" },
                { status: 405 }
            );
        }

        const webhook = process.env.DISCORD_WEBHOOK_URL;

        if (!webhook) {
            return Response.json(
                { ok: false, error: "Missing webhook URL" },
                { status: 500 }
            );
        }

        const ip = request.headers
            .get("x-forwarded-for")
            ?.split(",")[0]
            ?.trim() || "Unknown";

        const time = new Date().toLocaleString("vi-VN", {
            timeZone: "Asia/Ho_Chi_Minh"
        });

        const result = await fetch(webhook, {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                content:
                    `🔔 **Có lượt truy cập mới!**\n` +
                    `**IP:** ${ip}\n` +
                    `**Thời gian:** ${time}`,
                allowed_mentions: {
                    parse: []
                }
            })
        });

        if (!result.ok) {
            return Response.json(
                { ok: false, error: "Discord webhook failed" },
                { status: 502 }
            );
        }

        return Response.json({ ok: true });
    }
};
