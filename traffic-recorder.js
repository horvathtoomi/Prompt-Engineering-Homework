// Express middleware: rögzíti a request/response párokat
import { createWriteStream } from 'fs';

const recorder = new Map();

function recordingMiddleware(req, res, next) {
    const chunks = [];
    const origSend = res.json.bind(res);

    const sample = {
        timestamp: new Date().toISOString(),
        request: {
            method: req.method,
            path: req.route?.path || req.path,
            params: req.params,
            query: req.query,
            body: sanitize(req.body),
            headers: pickHeaders(req.headers),
        },
        response: {}
    };

    res.json = (body) => {
        sample.response = {
            status: res.statusCode,
            body: sanitize(body),
        };
        recordSample(req.route?.path, sample);
        return origSend(body);
    };

    next();
}

function sanitize(data) {
    const sensitive = ['password', 'token', 'ssn', 'creditCard'];
    return JSON.parse(JSON.stringify(data, (k, v) =>sensitive.includes(k) ? '[REDACTED]' : v));
}

function recordSample(key, sample) {
    if (!recorder.has(key))
        recorder.set(key, []);
    const arr = recorder.get(key);
    if (arr.length < 5)
        arr.push(sample);
}


export function exportSamples() {
    return Object.fromEntries(recorder);
}