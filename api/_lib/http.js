export function json(res,status,data){
  res.status(status).setHeader("Content-Type","application/json; charset=utf-8");
  res.setHeader("Cache-Control","no-store");
  res.end(JSON.stringify(data));
}
export function parseBody(req){
  if(req.body && typeof req.body==="object") return req.body;
  try{return JSON.parse(req.body||"{}")}catch{return {}}
}
export function requireMethod(req,methods){
  if(!methods.includes(req.method)){const e=new Error("Method not allowed");e.status=405;throw e;}
}
export function env(k){if(!process.env[k]){const e=new Error("Missing server configuration: "+k);e.status=500;throw e;}return process.env[k];}
export function str(v,n=500){return String(v??"").trim().slice(0,n);}
export function safeUrl(v){
  let u; try{u=new URL(String(v));}catch{throw new Error("Enter a valid destination URL.");}
  if(!["http:","https:"].includes(u.protocol))throw new Error("Only HTTP and HTTPS links are allowed.");
  if(u.username||u.password)throw new Error("URLs containing credentials are not allowed.");
  const h=u.hostname.toLowerCase();
  if(["localhost","127.0.0.1","0.0.0.0","::1"].includes(h)||h.endsWith(".local"))throw new Error("Private destinations are not allowed.");
  return u.toString();
}
