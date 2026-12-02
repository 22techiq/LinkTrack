import {db} from "../_lib/store.js";
import {requireUser} from "../_lib/auth.js";
import {requireMethod,json} from "../_lib/http.js";
import {wrap} from "../_lib/wrap.js";
export default wrap(async(req,res)=>{requireMethod(req,["GET"]);const a=requireUser(req);json(res,200,{ok:true,summary:await db("analyticsSummary",{userId:a.sub})});});
