import {nanoid} from "nanoid";
import {db} from "../_lib/store.js";
import {requireUser} from "../_lib/auth.js";
import {parseBody,requireMethod,env,json} from "../_lib/http.js";
import {wrap} from "../_lib/wrap.js";
const plans={starter:299,pro:799,business:1999};
export default wrap(async(req,res)=>{
 requireMethod(req,["POST"]);const a=requireUser(req),b=parseBody(req),plan=String(b.plan||"");
 if(!plans[plan])return json(res,400,{ok:false,error:"Choose a valid subscription plan."});
 const u=await db("getUser",{id:a.sub});if(!u)return json(res,404,{ok:false,error:"Account not found."});
 const apiRef="lt-"+a.sub+"-"+plan+"-"+nanoid(8);
 const response=await fetch("https://api.intasend.com/api/v1/checkout/",{
  method:"POST",headers:{"Authorization":"Bearer "+env("INTASEND_SECRET_KEY"),"Content-Type":"application/json"},
  body:JSON.stringify({amount:plans[plan],currency:"KES",email:u.email,first_name:u.name.split(" ")[0],last_name:u.name.split(" ").slice(1).join(" ")||"Customer",api_ref:apiRef,unique_api_ref:true,redirect_url:env("APP_URL")+"/billing/success.html?ref="+encodeURIComponent(apiRef)})
 });
 const data=await response.json();if(!response.ok||!data.url)throw new Error(data.message||"IntaSend checkout could not be created.");
 await db("createPayment",{id:nanoid(16),userId:a.sub,plan,amount:plans[plan],currency:"KES",apiRef,checkoutId:data.id,status:"PENDING"});
 json(res,200,{ok:true,url:data.url,reference:apiRef});
});
