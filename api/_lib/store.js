import {env} from "./http.js";
export async function db(action,payload={}){
  const r=await fetch(env("APPS_SCRIPT_URL"),{
    method:"POST",headers:{"Content-Type":"application/json"},
    body:JSON.stringify({action,payload,secret:env("APPS_SCRIPT_SECRET")})
  });
  if(!r.ok)throw new Error("Database service unavailable.");
  const d=await r.json();
  if(!d.ok)throw new Error(d.error||"Database request failed.");
  return d.data;
}
