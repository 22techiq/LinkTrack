import {json} from "./http.js";
export const wrap=fn=>async(req,res)=>{try{await fn(req,res)}catch(e){json(res,e.status||400,{ok:false,error:e.message||"Request failed."})}};
