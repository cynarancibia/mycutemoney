
/* Provider boundary for a future authenticated backend/native bridge.
 * Inactive by design: no OAuth, native listener, webhook or bank credentials here.
 */
const capabilities=Object.freeze({
 email:{enabled:false,requires:['OAuth consent','server token storage','sender verification','retention policy']},
 android:{enabled:false,requires:['native Kotlin app','explicit notification access','authenticated bridge']},
 openBanking:{enabled:false,requires:['provider contract','consent','signed webhooks','server secrets']}
});
function assertEnabled(provider){if(!capabilities[provider]?.enabled)throw Error('Integration not configured: '+provider);}
function normalizeCandidate(event){
 if(!event||!['email','android','openBanking'].includes(event.provider)||!event.externalId||!event.accountId||!/^\d{4}-\d{2}-\d{2}$/.test(event.date)||!Number.isSafeInteger(event.amount)||event.amount<1||event.currency!=='CLP'||!['expense','income'].includes(event.type)||typeof event.description!=='string')throw Error('Invalid provider event');
 return {externalId:event.externalId,source:event.provider,accountId:event.accountId,date:event.date,type:event.type,amount:event.amount,name:event.description,category:'',sku:''};
}
if(typeof module!=='undefined')module.exports={capabilities,assertEnabled,normalizeCandidate};
