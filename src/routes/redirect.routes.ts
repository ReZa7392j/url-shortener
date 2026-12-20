import type { FastifyInstance } from "fastify";
import { LinkStore } from "../config/db.js"

const links = new LinkStore();

export default async function redirectRoute(app: FastifyInstance) {
    app.get<{ Params: { code: string }}>('/:code', async (request, reply) => {
        const { code } = request.params;

        if (!code || typeof code !== 'string' || !/^[a-zA-Z0-9_-]{8}$/.test(code)) {
            return reply.code(400).send({
                error: "Invalid Code"
            })
        }

        const result = links.get(code)

        if (!result) return reply.code(404).send({
            error: "Not Found"
        })

        return reply.code(302).redirect(result.url)
    })
}