import bcrypt from "bcryptjs";
import {db} from "../_lib/store.js";
import {issueToken} from "../_lib/auth.js";
import {parseBody,requireMethod,str,json} from "../_lib/http.js";
import {wrap} from "../_lib/wrap.js";
export default wrap(async(req,res)=>{
 requireMethod(req,["POST"]);const b=parseBody(req),email=str(b.email,180).toLowerCase(),password=String(b.password||"");
 const u=await db("login",{email});
 if(!u||u.status!=="active"||!(await bcrypt.compare(password,u.passwordHash||"")))return json(res,401,{ok:false,error:"Invalid email or password."});
 json(res,200,{ok:true,token:issueToken(u),user:{id:u.id,name:u.name,email:u.email,role:u.role,plan:u.plan}});
});
