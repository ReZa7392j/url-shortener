import fastify from "fastify"
import linksRoute from "./src/routes/links.js";
import redirectRoute from "./src/routes/redirect.js";

const app = fastify({ logger:  true });

app.register(redirectRoute)
app.register(linksRoute, { prefix: "/links"})

try {
    await app.listen({port: 3000, host: '0.0.0.0' })
} catch (err) {
    app.log.error(err)
    process.exit(1)
}