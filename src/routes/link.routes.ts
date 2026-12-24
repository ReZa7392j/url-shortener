import type { FastifyInstance } from "fastify"
import { links } from "../config/db.js"
import { isValidUrl } from "../utils/url.validation.js"
import { randomBytes } from "node:crypto"
import { isDuplicateError } from "../utils/db.errors.js";

export default async function linksRoute(app: FastifyInstance) {
    app.post<{ Body: { url: string }}>('/', {
        schema: {
            tags: ["links"],
            summary: "Create a short link",
            body: {
                type: "object",
                required: ["url"],
                properties: { url: { type: "string" }},
            },
            response: {
                201: {
                    type: "object",
                    description: "Link created",
                    properties: {
                        code: { type: "string" },
                        url: { type: "string" },
                    },
                },
                400: {
                    type: "object",
                    description: "Failed to create link",
                    properties: {
                        error: { type: "string" },
                        message: { type: "string" }
                    }
                },
                500: {
                    type: "object",
                    description: "Server error",
                    properties: {
                        error: { type: "string" }
                    }
                }
            },
        },
    }, async (request, reply) => {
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

        for ( let attempt = 0; attempt < 3; attempt++) {
            const code = randomBytes(6).toString("base64url");

            try {
                links.insert(code, url)
                return reply.code(201).send({ code, url });
            } catch (e) {
                if (isDuplicateError(e)) continue;
                throw e;
            }
        }

        throw new Error("Could not generate a unique code");
    });

    app.get('/', {
        schema: {
            tags: ["links"],
            summary: "List all links",
            response: {
                200: {
                    type: "object",
                    properties: {
                        result: {
                            type: "array",
                            items: {
                                type: "object",
                                properties: {
                                    code: { type: "string" },
                                    url: { type: "string" },
                                    createdAt: { type: "string" },
                                },
                            },
                        },
                    },
                },
            },
        },
    }, async (request, reply) => {
        const result = links.getAll()

        return reply.code(200).send({
            result
        })
    })

    app.get<{ Params: { code: string }}>('/:code', {
        schema: {
            tags: ["links"],
            summary: "Display a link by code",
            params: {
                type: "object",
                properties: {
                    code: { type: "string" },
                },
                required: ["code"],
            },
            response: {
                200: {
                    type: "object",
                    description: "Link found",
                    properties: {
                        code: { type: "string" },
                        url: { type: "string" },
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

    app.patch<{ Params: { code: string }, Body: { url: string }}>('/:code', {
        schema: {
            tags: ["links"],
            summary: "Updates the URL value of a link",
            params: {
                type: "object",
                properties: {
                    code: { type: "string" }
                },
                required: ["code"]
            },
            body: {
                type: "object",
                properties: {
                    url: { type: "string" }
                },
                required: ["url"]
            },
            response: {
                200: {
                    type: "object",
                    description: "Link updated",
                    properties: {
                        code: { type: "string" },
                        url: { type: "string" }
                    }
                },
                400: {
                    type: "object",
                    description: "Link is not valid URL",
                    properties: {
                        error: { type: "string" },
                        message: { type: "string" }
                    }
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
        const { code } = request.params
        const { url } = request.body

        if (!isValidUrl(url)) return reply.code(400).send({
            error: "Invalid URL"
        })

        if (!links.update(code, url)) return reply.code(404).send({
            error: "Not Found"
        })

        return reply.code(200).send({
            code,
            url
        })
    })
    
    app.delete<{ Params: { code: string }}>('/:code', {
        schema: {
            tags: ["links"],
            summary: "Delete a link",
            params: {
                type: "object",
                properties: {
                    code: { type: "string" },
                },
                required: ["code"]
            },
            response: {
                204: {
                    type: "null",
                    description: "Link deleted"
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
        const { code } = request.params

        if (!links.delete(code)) return reply.code(404).send({
            error: "Not Found"
        })

        return reply.code(204).send();
    })
}