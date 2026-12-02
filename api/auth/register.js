import bcrypt from "bcryptjs";
import {nanoid} from "nanoid";
import {db} from "../_lib/store.js";
import {issueToken} from "../_lib/auth.js";
import {parseBody,requireMethod,str,json} from "../_lib/http.js";
import {wrap} from "../_lib/wrap.js";
export default wrap(async(req,res)=>{
 requireMethod(req,["POST"]);const b=parseBody(req),name=str(b.name,80),email=str(b.email,180).toLowerCase(),password=String(b.password||"");
 if(!name||!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)||password.length<10)return json(res,400,{ok:false,error:"Enter your name, a valid email and a password of at least 10 characters."});
 const passwordHash=await bcrypt.hash(password,12);
 const u=await db("register",{id:nanoid(16),name,email,passwordHash});
 json(res,201,{ok:true,token:issueToken(u),user:{id:u.id,name:u.name,email:u.email,role:u.role,plan:u.plan}});
});
