import type { FastifyInstance } from "fastify";
import { links } from "../config/db.js"

export default async function redirectRoute(app: FastifyInstance) {
    app.get<{ Params: { code: string }}>('/:code',{
        schema: {
            tags: ["links"],
            summary: "Redirect to the original link",
            params: {
                type: "object",
                properties: { code: { type: "string" }},
                required: ["code"],
            },
            response: {
                302: {
                    type: "null",
                    description: "Redirect to the original URL"
                },
                400: {
                    type: "object",
                    description: "Invalid code",
                    properties: {
                        error: { type: "string" },
                        message: { type: "string" }
                    },
                },
                404: {
                    type: "object",
                    description: "Link not found",
                    properties: {
                        error: { type: "string" }
                    }
                }
            }
        }
    }, async (request, reply) => {
        const { code } = request.params;

        if ( !/^[a-zA-Z0-9_-]{8}$/.test(code) ) {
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