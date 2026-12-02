import {nanoid} from "nanoid";
import {db} from "../_lib/store.js";
import {requireUser} from "../_lib/auth.js";
import {parseBody,requireMethod,str,safeUrl,json} from "../_lib/http.js";
import {wrap} from "../_lib/wrap.js";
export default wrap(async(req,res)=>{
 const a=requireUser(req);
 if(req.method==="GET"){requireMethod(req,["GET"]);return json(res,200,{ok:true,links:await db("listLinks",{userId:a.sub})||[]});}
 requireMethod(req,["POST"]);const b=parseBody(req),destination=safeUrl(b.destination),slug=str(b.slug,40)||nanoid(7);
 if(!/^[A-Za-z0-9_-]{3,40}$/.test(slug))return json(res,400,{ok:false,error:"Alias must be 3–40 letters, numbers, _ or -."});
 const link=await db("createLink",{id:nanoid(16),userId:a.sub,slug,destination,title:str(b.title,100),expiresAt:str(b.expiresAt,40)});
 json(res,201,{ok:true,link,shortUrl:process.env.APP_URL+"/r/"+slug});
});
