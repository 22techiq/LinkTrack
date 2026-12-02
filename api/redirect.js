import {db} from "./_lib/store.js";
import {safeUrl,json,str} from "./_lib/http.js";
import {wrap} from "./_lib/wrap.js";
export default wrap(async(req,res)=>{
 if(req.method!=="GET")return json(res,405,{ok:false,error:"Method not allowed."});
 const slug=str(req.query.slug,80);
 if(!/^[A-Za-z0-9_-]{3,80}$/.test(slug))return json(res,404,{ok:false,error:"Link not found."});
 const link=await db("resolveLink",{slug,host:req.headers.host||""});
 if(!link||!link.active)return json(res,404,{ok:false,error:"This link is unavailable."});
 if(link.expiresAt&&Date.parse(link.expiresAt)<Date.now())return json(res,410,{ok:false,error:"This link has expired."});
 const target=safeUrl(link.destination);
 db("recordClick",{linkId:link.id,slug,referer:str(req.headers.referer,500),userAgent:str(req.headers["user-agent"],500),country:str(req.headers["x-vercel-ip-country"],10)}).catch(()=>{});
 res.setHeader("Cache-Control","no-store");res.writeHead(302,{Location:target});res.end();
});
