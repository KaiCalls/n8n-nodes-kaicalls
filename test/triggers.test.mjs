import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { test } from 'node:test';

const require = createRequire(import.meta.url);
const {
	KaiCallsCallCompleted,
} = require('../dist/nodes/KaiCallsCallCompleted/KaiCallsCallCompleted.node.js');
const {
	KaiCallsLeadCreated,
} = require('../dist/nodes/KaiCallsLeadCreated/KaiCallsLeadCreated.node.js');

const minutesAgo = (n) => new Date(Date.now() - n * 60_000).toISOString();

// Answers like the KaiCalls API: a plain array, oldest first when `after` is set.
function n8n(records, mode = 'trigger') {
	const state = {};
	return {
		records,
		requests: [],
		getMode: () => mode,
		getNodeParameter: (_name, fallback) => fallback,
		getWorkflowStaticData: () => state,
		helpers: {
			async httpRequestWithAuthentication(_credential, { qs }) {
				this.requests.push(qs);
				return this.records
					.filter((r) => !qs.after || r.created_at > qs.after)
					.sort((a, b) => a.created_at.localeCompare(b.created_at))
					.slice(0, qs.limit);
			},
		},
	};
}
const ids = (output) => output?.[0].map((item) => item.json.id) ?? [];
const poll = (Node, context) => new Node().poll.call(context);

test('a new lead starts the workflow once', async () => {
	const context = n8n([{ id: 'old', created_at: minutesAgo(30) }]);
	assert.deepEqual(ids(await poll(KaiCallsLeadCreated, context)), [], 'old leads are not replayed');
	context.records.push({ id: 'new', created_at: minutesAgo(0) });
	assert.deepEqual(ids(await poll(KaiCallsLeadCreated, context)), ['new']);
	assert.deepEqual(ids(await poll(KaiCallsLeadCreated, context)), []);
});

test('a call starts the workflow when it finishes, not when it starts', async () => {
	const call = { id: 'call', status: 'in-progress', created_at: minutesAgo(4) };
	const context = n8n([call]);
	assert.deepEqual(ids(await poll(KaiCallsCallCompleted, context)), []);
	Object.assign(call, { status: 'ended', duration: 200 });
	assert.deepEqual(ids(await poll(KaiCallsCallCompleted, context)), [], 'waits for the summary');
	call.summary = 'They close at 6.';
	assert.deepEqual(ids(await poll(KaiCallsCallCompleted, context)), ['call']);
});

test('a finished call that never gets a summary still comes through', async () => {
	const context = n8n([]);
	await poll(KaiCallsCallCompleted, context);
	context.records.push({
		id: 'missed',
		status: 'no-answer',
		duration: 0,
		created_at: minutesAgo(15),
	});
	assert.deepEqual(ids(await poll(KaiCallsCallCompleted, context)), ['missed']);
});

test('more than one page of records all come through', async () => {
	const context = n8n([]);
	await poll(KaiCallsLeadCreated, context);
	for (let i = 0; i < 250; i++) {
		context.records.push({
			id: `lead-${i}`,
			created_at: new Date(Date.now() - 60_000 + i).toISOString(),
		});
	}
	assert.equal(ids(await poll(KaiCallsLeadCreated, context)).length, 250);
});

test('testing the node in the editor shows recent records', async () => {
	const context = n8n([{ id: 'recent', created_at: minutesAgo(500) }], 'manual');
	assert.deepEqual(ids(await poll(KaiCallsLeadCreated, context)), ['recent']);
});

test('polling triggers are not exposed as callable AI tools', () => {
	assert.notEqual(new KaiCallsCallCompleted().description.usableAsTool, true);
	assert.notEqual(new KaiCallsLeadCreated().description.usableAsTool, true);
});
