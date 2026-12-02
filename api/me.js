import {db} from "./_lib/store.js";
import {requireUser} from "./_lib/auth.js";
import {requireMethod,json} from "./_lib/http.js";
import {wrap} from "./_lib/wrap.js";
export default wrap(async(req,res)=>{requireMethod(req,["GET"]);const a=requireUser(req),u=await db("getUser",{id:a.sub});if(!u)return json(res,404,{ok:false,error:"Account not found."});json(res,200,{ok:true,user:{id:u.id,name:u.name,email:u.email,role:u.role,plan:u.plan,status:u.status}});});
