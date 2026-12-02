import {db} from "../_lib/store.js";
import {requireAdmin} from "../_lib/auth.js";
import {requireMethod,json} from "../_lib/http.js";
import {wrap} from "../_lib/wrap.js";
export default wrap(async(req,res)=>{requireMethod(req,["GET"]);requireAdmin(req);json(res,200,{ok:true,users:await db("adminListUsers",{})});});
