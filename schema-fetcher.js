import axios from 'axios';

async function fetchOpenAPISchema(baseUrl) {
    const candidates = [
        '/openapi.json',
        '/swagger.json',
        '/api-docs',
        '/v3/api-docs',
    ];
    for (const path of candidates) {
        try {
            const { data } = await axios.get(`${baseUrl}${path}`);
            if (data.openapi || data.swagger)
                return data;
        } catch { 
            continue;
        }
    }
    throw new Error('OpenAPI schema not found');
}

function extractEndpoints(schema) {
    const endpoints = [];
    for (const [path, methods] of Object.entries(schema.paths)) {
        for (const [method, spec] of Object.entries(methods)) {
            endpoints.push({
                path,
                method: method.toUpperCase(),
                summary: spec.summary,
                description: spec.description,
                parameters: spec.parameters || [],
                requestBody: spec.requestBody,
                responses: spec.responses,
                tags: spec.tags || [],
            });
        }
    }
    return endpoints;
}

const schema = await fetchOpenAPISchema('https://petstore.swagger.io/v2/swagger.json');
const endpoints = extractEndpoints(schema);
console.log(`${endpoints.length} endpoint kinyerve`);