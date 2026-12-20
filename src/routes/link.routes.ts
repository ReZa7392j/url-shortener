import type { FastifyInstance } from "fastify"
import { LinkStore } from "../config/db.js"
import { isValidUrl } from "../utils/url.validation.js"
import { randomBytes } from "node:crypto"

const links = new LinkStore()

export default async function linksRoute(app: FastifyInstance) {
        app.post<{ Body: { url: string }}>('/', async (request, reply) => {
        const { url } = request.body ?? {};
        
        if (!url) {
            return reply.code(400).send({
                error: "URL required"
            });
        }

        if (!isValidUrl(url)) {
            return reply.code(400).send({
                error: "Invalid URL"
            })
        }

        const code = randomBytes(6).toString("base64url");

        try {
            links.insert(code, url)
        } catch (e) {
            console.log(e)
            return reply.code(400).send({
                error: "Submit failed"
            })
        }
        
        return reply.code(201).send({
            code,
            url
        });
    })

    app.get('/', async (request, reply) => {
        const result = links.getAll()

        return reply.code(200).send({
            result
        })
    })

    app.get<{ Params: { code: string }}>('/:code', async (request, reply) => {
        const { code } = request.params;
        const result = links.get(code)

        if (!result) {
            return reply.code(404).send({
                error: "Not Found"
            })
        }

        return reply.code(200).send({
            code: result.code,
            url: result.url
        })
    })

    app.patch<{ Params: { code: string }, Body: { url: string }}>('/:code', async (request, reply) => {
        const { code } = request.params
        const { url } = request.body

        if (!links.update(code, url)) return reply.code(404).send({
            error: "Not Found"
        })

        return reply.code(200).send({
            code,
            url
        })
    })
    
    app.delete<{ Params: { code: string }}>('/:code', async (request, reply) => {
        const { code } = request.params

        if (!links.delete(code)) return reply.code(404).send({
            error: "Not Found"
        })

        return reply.code(204).send();
    })
}