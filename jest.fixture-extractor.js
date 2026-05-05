import supertest from 'supertest';
import app from '../app.js';

const fixtures = {};

function recordedRequest(method, path) {
    return supertest(app)[method](path).then(res => {
        fixtures[`${method.toUpperCase()} ${path}`] ??= [];
        fixtures[`${method.toUpperCase()} ${path}`].push({
            status: res.status,
            body: res.body,
        });
        return res;
    });
}

describe('Users API', () => {
    it('GET /users/42 → 200', async () => {
        const res = await recordedRequest('get', '/users/42');
        expect(res.status).toBe(200);
        expect(res.body).toHaveProperty('name');
    });

    it('GET /users/999 → 404', async () => {
        const res = await recordedRequest('get', '/users/999');
        expect(res.status).toBe(404);
    });
});

afterAll(() => {
    writeFileSync('fixtures.json', JSON.stringify(fixtures, null, 2));}
);