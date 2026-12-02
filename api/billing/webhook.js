import {db} from "../_lib/store.js";
import {parseBody,env,json} from "../_lib/http.js";
import {wrap} from "../_lib/wrap.js";
export default wrap(async(req,res)=>{
 if(req.method!=="POST")return json(res,405,{ok:false,error:"Method not allowed."});
 const b=parseBody(req);
 // Compare the configured webhook challenge. Also validate payment reference,
 // exact amount, currency, status and idempotency in the Apps Script handler.
 if(String(b.challenge||"")!==env("INTASEND_WEBHOOK_CHALLENGE"))return json(res,401,{ok:false,error:"Invalid webhook challenge."});
 await db("paymentWebhook",{apiRef:b.api_ref,invoiceId:b.invoice_id,state:String(b.state||"").toUpperCase(),amount:b.value,currency:b.currency,providerRef:b.provider_ref});
 json(res,200,{ok:true});
});
