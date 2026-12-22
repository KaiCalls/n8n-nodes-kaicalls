import type {
	IDataObject,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	IPollFunctions,
} from 'n8n-workflow';
import { NodeConnectionTypes } from 'n8n-workflow';
import { pollRecords } from '../shared/pollRecords';

const ACTIVE_STATUSES = [
	'queued',
	'ringing',
	'in-progress',
	'in_progress',
	'started',
	'forwarding',
];
const SUMMARY_WAIT_MS = 10 * 60 * 1000;

// The summary lands a few seconds after the call ends. Wait for it, but not forever:
// a call nobody picked up has none.
function isFinished(call: IDataObject): boolean {
	if (ACTIVE_STATUSES.includes(String(call.status))) return false;
	const endedAt = Date.parse(String(call.created_at)) + Number(call.duration ?? 0) * 1000;
	return Boolean(call.summary) || Date.now() - endedAt > SUMMARY_WAIT_MS;
}

export class KaiCallsCallCompleted implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'KaiCalls: Call Completed',
		name: 'kaiCallsCallCompleted',
		icon: { light: 'file:kaicalls.svg', dark: 'file:kaicalls.dark.svg' },
		group: ['trigger'],
		version: 1,
		description: 'Polls KaiCalls for completed calls and triggers when one finishes.',
		subtitle: '={{$parameter["businessId"] || "All businesses"}}',
		defaults: { name: 'KaiCalls: Call Completed' },
		polling: true,
		inputs: [],
		outputs: [NodeConnectionTypes.Main],
		credentials: [
			{
				name: 'kaiCallsApi',
				required: true,
			},
		],
		properties: [
			{
				displayName: 'Business ID',
				name: 'businessId',
				type: 'string',
				default: '',
				description: 'Optionally filter calls by a specific KaiCalls business ID',
			},
			{
				displayName: 'Limit',
				name: 'limit',
				type: 'number',
				typeOptions: {
					minValue: 1,
				},
				default: 50,
				description: 'Max number of results to return',
			},
		],
		usableAsTool: true,
	};

	async poll(this: IPollFunctions): Promise<INodeExecutionData[][] | null> {
		return await pollRecords(
			this,
			'https://www.kaicalls.com/api/v1/zapier/triggers/call-completed',
			isFinished,
		);
	}
}
