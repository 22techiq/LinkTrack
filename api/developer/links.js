import {nanoid} from "nanoid";
import {db} from "./_lib/store.js";
import {parseBody,str,safeUrl,json} from "./_lib/http.js";
import {wrap} from "./_lib/wrap.js";
export default wrap(async(req,res)=>{
 if(req.method!=="POST")return json(res,405,{ok:false,error:"Method not allowed."});
 const key=(req.headers.authorization||"").replace(/^Bearer\s+/i,"");
 if(!key)return json(res,401,{ok:false,error:"API key required."});
 const owner=await db("verifyApiKey",{key});
 if(!owner)return json(res,401,{ok:false,error:"Invalid or inactive API key."});
 const b=parseBody(req),destination=safeUrl(b.url),slug=str(b.slug,40)||nanoid(7);
 const link=await db("createLink",{id:nanoid(16),userId:owner.userId,slug,destination,title:str(b.title,100),apiCreated:true});
 json(res,201,{ok:true,shortUrl:envUrl()+"/r/"+slug,link});
});
function envUrl(){return process.env.APP_URL||"";}
