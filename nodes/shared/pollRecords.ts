import type {
	IDataObject,
	IHttpRequestOptions,
	INodeExecutionData,
	IPollFunctions,
} from 'n8n-workflow';

const PAGE_SIZE = 100;
const MAX_PAGES = 10;
// Each poll looks back this far past the last one, because a call is listed when
// it starts and its result arrives later.
const LOOKBACK_MS = 3 * 60 * 60 * 1000;

/**
 * Return each KaiCalls record once, as soon as `isReady` says it is.
 *
 * The first poll of an active workflow only takes note of what already exists,
 * so turning a workflow on never replays old records.
 */
export async function pollRecords(
	context: IPollFunctions,
	url: string,
	isReady: (record: IDataObject) => boolean = () => true,
): Promise<INodeExecutionData[][] | null> {
	const businessId = context.getNodeParameter('businessId', '') as string;
	const fetchPage = async (qs: IDataObject) => {
		const options: IHttpRequestOptions = {
			method: 'GET',
			url,
			qs: businessId ? { ...qs, business_id: businessId } : qs,
			json: true,
		};
		return (await context.helpers.httpRequestWithAuthentication.call(
			context,
			'kaiCallsApi',
			options,
		)) as IDataObject[];
	};

	if (context.getMode() === 'manual') {
		const limit = context.getNodeParameter('limit', 50) as number;
		const latest = (await fetchPage({ limit })).filter(isReady);
		return latest.length ? [latest.map((json) => ({ json }))] : null;
	}

	const state = context.getWorkflowStaticData('node') as {
		since?: string;
		seen?: Record<string, string>;
	};
	const firstPoll = !state.seen;
	const seen = state.seen ?? {};
	const pollStarted = new Date().toISOString();
	const from = new Date(Date.parse(state.since ?? pollStarted) - LOOKBACK_MS).toISOString();

	const fresh: IDataObject[] = [];
	let after = from;
	for (let page = 0; page < MAX_PAGES; page++) {
		const records = await fetchPage({ after, limit: PAGE_SIZE });
		for (const record of records) {
			const id = String(record.id);
			if (seen[id] || !isReady(record)) continue;
			seen[id] = String(record.created_at);
			if (!firstPoll) fresh.push(record);
		}
		if (records.length < PAGE_SIZE) break;
		after = String(records[records.length - 1].created_at);
	}

	const keepFrom = Date.parse(from);
	state.seen = Object.fromEntries(
		Object.entries(seen).filter(([, createdAt]) => Date.parse(createdAt) >= keepFrom),
	);
	state.since = pollStarted;
	return fresh.length ? [fresh.map((json) => ({ json }))] : null;
}
