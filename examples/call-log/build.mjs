import fs from 'node:fs';
import {randomUUID} from 'node:crypto';
const nodes=[],connections={};
function node(name,type,typeVersion,parameters,notes){
 const i=nodes.length,previous=nodes.at(-1);
 if(previous) connections[previous.name]={main:[[{node:name,type:'main',index:0}]]};
 nodes.push({id:randomUUID(),name,type:'n8n-nodes-base.'+type,typeVersion,position:[i*260,260],parameters,notes,notesInFlow:true});
}
const http={method:'GET',authentication:'genericCredentialType',genericAuthType:'httpHeaderAuth',options:{redirect:{redirect:{followRedirects:false}},timeout:20000}};
node('Every hour','scheduleTrigger',1.2,{rule:{interval:[{field:'hours',hoursInterval:1}]}},'Inactive until published');
node('List recent calls','httpRequest',4.2,{...http,url:'https://www.kaicalls.com/api/v1/calls',sendQuery:true,queryParameters:{parameters:[{name:'business_id',value:'REPLACE_BUSINESS_ID'},{name:'limit',value:'100'},{name:'created_after',value:"={{ $now.minus({ hours: 2 }).toUTC().toISO() }}"}]}},'Set business ID and calls:read credential');
node('Check coverage','code',2,{mode:'runOnceForAllItems',jsCode:`const page = $input.first().json;
if (!Array.isArray(page.calls) || typeof page.has_more !== 'boolean') throw Error('Unexpected KaiCalls list response');
if (page.has_more || page.calls.length >= 100) throw Error('Window reached 100 calls. Use pagination before relying on this report.');
const ids = new Set();
for (const call of page.calls) {
  if (typeof call.id !== 'string' || !/^[a-zA-Z0-9_-]+$/.test(call.id)) throw Error('Invalid call ID');
  ids.add(call.id);
}
return [...ids].map(id => ({ json:{id}, pairedItem:{item:0} }));`},'Stop on a saturated window');
node('Get each outcome','httpRequest',4.2,{...http,url:'https://www.kaicalls.com/api/v1/calls',sendQuery:true,queryParameters:{parameters:[{name:'id',value:'={{ $json.id }}'}]},options:{...http.options,batching:{batch:{batchSize:1,batchInterval:1100}}}},'Use the same calls:read credential');
node('Select columns','code',2,{mode:'runOnceForAllItems',jsCode:`function safe(value) {
 const s = String(value ?? '').slice(0,2000);
 return /^[\\s\\u0000-\\u001f]*[=+@-]/.test(s) ? "'" + s : s;
}
return $input.all().map(({json:c},i)=>{
 if (typeof c.id !== 'string' || !/^[a-zA-Z0-9_-]+$/.test(c.id) || !['inbound','outbound'].includes(c.direction) || typeof c.status !== 'string' || !Number.isFinite(Date.parse(c.created_at))) throw Error('Unexpected KaiCalls detail response');
 return {json:{CallID:c.id,CreatedUTC:new Date(c.created_at).toISOString(),Direction:c.direction,Status:safe(c.status),Duration:c.duration == null ? '' : Number.isFinite(Number(c.duration)) ? Number(c.duration) : '',Agent:safe(c.agent_name),Summary:safe(c.summary)},pairedItem:{item:i}};
});`},'No recording links or transcript fields');
node('Update call log','googleSheets',4.6,{resource:'sheet',operation:'appendOrUpdate',documentId:{__rl:true,mode:'id',value:'REPLACE_SHEET_ID'},sheetName:{__rl:true,mode:'name',value:'Calls'},columns:{mappingMode:'autoMapInputData',value:{},schema:[],matchingColumns:['CallID']},options:{cellFormat:'RAW'}},'Private sheet with CallID as unique key');
fs.writeFileSync('KaiCalls-Sheets.json',JSON.stringify({name:'KaiCalls • Call outcomes to a private Google Sheet',active:false,nodes,connections,settings:{executionOrder:'v1',saveDataSuccessExecution:'none',saveDataErrorExecution:'none',saveManualExecutions:false,saveExecutionProgress:false}},null,2));
