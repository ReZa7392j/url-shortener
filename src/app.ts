import fastify from "fastify"
import linksRoute from "./routes/link.routes.js";
import redirectRoute from "./routes/redirect.routes.js";

const app = fastify({ logger:  true });

app.addHook("onRequest", async (request, reply) => {
    reply.headers({
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "DENY",
        "Referrer-Policy": "no-referrer",
        "Content-Security-Policy": "default-src 'none'; frame-ancestors 'none'",
        "Strict-Transport-Security": "max-age=15552000; includeSubDomains",
    });
});

app.register(redirectRoute)
app.register(linksRoute, { prefix: "/links"})

try {
    await app.listen({port: 3000, host: '0.0.0.0' })
} catch (err) {
    app.log.error(err)
    process.exit(1)
}