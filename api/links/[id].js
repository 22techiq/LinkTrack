import {db} from "../_lib/store.js";
import {requireUser} from "../_lib/auth.js";
import {parseBody,requireMethod,str,safeUrl,json} from "../_lib/http.js";
import {wrap} from "../_lib/wrap.js";
export default wrap(async(req,res)=>{
 const a=requireUser(req),id=str(req.query.id,80);
 if(req.method==="DELETE"){requireMethod(req,["DELETE"]);await db("deleteLink",{id,userId:a.sub});return json(res,200,{ok:true});}
 requireMethod(req,["PATCH"]);const b=parseBody(req),patch={id,userId:a.sub};
 if(b.destination)patch.destination=safeUrl(b.destination);
 if(b.title!==undefined)patch.title=str(b.title,100);
 if(b.active!==undefined)patch.active=!!b.active;
 json(res,200,{ok:true,link:await db("updateLink",patch)});
});
