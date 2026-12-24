import fastify from "fastify"
import linksRoute from "./routes/link.routes.js";
import redirectRoute from "./routes/redirect.routes.js";
import swagger from "@fastify/swagger"
import swaggerUi from "@fastify/swagger-ui";

const app = fastify({ logger:  true });
const port = Number(process.env.PORT) || 3000;

app.addHook("onRequest", async (request, reply) => {
    reply.headers({
        "X-Content-Type-Options": "nosniff",
        "X-Frame-Options": "DENY",
        "Referrer-Policy": "no-referrer",
        "Strict-Transport-Security": "max-age=15552000; includeSubDomains",
    })

    if (!request.url.startsWith("/docs")) {
        reply.header(
            "Content-Security-Policy",
            "default-src 'none'; frame-ancestors 'none'"
        );
    }
});

app.register(swagger, { 
    openapi: {
        info: {
            title: "Link Shortener API",
            version: "1.0.0"
        }
    }
})

app.register(swaggerUi, { routePrefix: "/docs"})
app.register(redirectRoute)
app.register(linksRoute, { prefix: "/links"})

try {
    await app.listen({port, host: '127.0.0.1' })
} catch (err) {
    app.log.error(err)
    process.exit(1)
}