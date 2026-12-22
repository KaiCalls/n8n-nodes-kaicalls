import type {
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	IPollFunctions,
} from 'n8n-workflow';
import { NodeConnectionTypes } from 'n8n-workflow';
import { pollRecords } from '../shared/pollRecords';

export class KaiCallsLeadCreated implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'KaiCalls: New Lead Created',
		name: 'kaiCallsLeadCreated',
		icon: { light: 'file:kaicalls.svg', dark: 'file:kaicalls.dark.svg' },
		group: ['trigger'],
		version: 1,
		description: 'Polls KaiCalls for new leads and triggers when one is created.',
		subtitle: '={{$parameter["businessId"] || "All businesses"}}',
		defaults: { name: 'KaiCalls: New Lead Created' },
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
				description: 'Optionally filter leads by a specific KaiCalls business ID',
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
		return await pollRecords(this, 'https://www.kaicalls.com/api/v1/zapier/triggers/lead-created');
	}
}
