/**
 * LinkTrack by McOwino database API.
 * Google Sheet > Extensions > Apps Script.
 * Script Properties: LT_SECRET = same secret as Vercel APPS_SCRIPT_SECRET.
 * Run setup() once. Deploy as Web App, Execute as Me, access Anyone.
 */
const TABLES={
 Users:["id","name","email","passwordHash","role","status","plan","createdAt"],
 Links:["id","userId","slug","destination","title","active","expiresAt","createdAt"],
 Clicks:["id","linkId","slug","createdAt","referer","userAgent","country"],
 Payments:["id","userId","plan","amount","currency","apiRef","checkoutId","invoiceId","status","createdAt"],
 ApiKeys:["id","userId","keyHash","status","createdAt","lastUsedAt"],
 Domains:["id","userId","domain","status","createdAt"],
 AuditLogs:["id","actorId","action","targetId","createdAt"]
};
function setup(){
 const ss=SpreadsheetApp.getActiveSpreadsheet();
 Object.keys(TABLES).forEach(n=>{const s=ss.getSheetByName(n)||ss.insertSheet(n);if(s.getLastRow()===0)s.appendRow(TABLES[n]);});
}
function doPost(e){
 try{
  const req=JSON.parse(e.postData.contents||"{}");
  const secret=PropertiesService.getScriptProperties().getProperty("LT_SECRET");
  if(!secret||req.secret!==secret)return output({ok:false,error:"Unauthorized"});
  return output({ok:true,data:dispatch(req.action,req.payload||{})});
 }catch(err){return output({ok:false,error:String(err.message||err)});}
}
function output(o){return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);}
function sh(n){const s=SpreadsheetApp.getActive().getSheetByName(n);if(!s)throw Error("Missing sheet "+n+"; run setup()");return s;}
function all(n){
 const v=sh(n).getDataRange().getValues();if(v.length<2)return[];
 const h=v[0];return v.slice(1).filter(r=>r.some(x=>x!=="")).map(r=>Object.fromEntries(h.map((k,i)=>[k,r[i]])));
}
function add(n,o){sh(n).appendRow(TABLES[n].map(k=>o[k]===undefined?"":o[k]));}
function setRow(n,key,val,patch){
 const s=sh(n),v=s.getDataRange().getValues(),h=v[0],idx=h.indexOf(key);
 for(let i=1;i<v.length;i++)if(String(v[i][idx])===String(val)){
  Object.keys(patch).forEach(k=>{const j=h.indexOf(k);if(j>=0)s.getRange(i+1,j+1).setValue(patch[k]);});
  return Object.assign({},Object.fromEntries(h.map((k,j)=>[k,v[i][j]])),patch);
 }return null;
}
function safeUser(u){if(!u)return null;const x={...u};delete x.passwordHash;return x;}
function safeLink(l){return l?{id:l.id,userId:l.userId,slug:l.slug,destination:l.destination,title:l.title,active:l.active===true||String(l.active)==="true",expiresAt:l.expiresAt||"",createdAt:l.createdAt}:null;}
function dispatch(action,p){
 const users=()=>all("Users"),links=()=>all("Links");
 switch(action){
 case "register":{
  if(users().some(u=>String(u.email).toLowerCase()===p.email))throw Error("An account with this email already exists.");
  const u={id:p.id,name:p.name,email:p.email,passwordHash:p.passwordHash,role:"user",status:"active",plan:"free",createdAt:new Date().toISOString()};
  add("Users",u);return u;
 }
 case "login":return users().find(u=>String(u.email).toLowerCase()===p.email)||null;
 case "getUser":return users().find(u=>u.id===p.id)||null;
 case "listLinks":return links().filter(l=>l.userId===p.userId).map(safeLink);
 case "createLink":{
  if(links().some(l=>l.slug===p.slug))throw Error("This alias is already in use.");
  const u=users().find(x=>x.id===p.userId);if(!u)throw Error("Account not found.");
  const limits={free:20,starter:500,pro:10000,business:50000};
  if(links().filter(l=>l.userId===p.userId).length>=(limits[u.plan]||20))throw Error("Plan limit reached. Upgrade to create more links.");
  const l={id:p.id,userId:p.userId,slug:p.slug,destination:p.destination,title:p.title||"",active:true,expiresAt:p.expiresAt||"",createdAt:new Date().toISOString()};
  add("Links",l);return safeLink(l);
 }
 case "resolveLink":return safeLink(links().find(l=>l.slug===p.slug)||null);
 case "deleteLink":{
  const s=sh("Links"),v=s.getDataRange().getValues(),h=v[0];
  for(let i=v.length-1;i>=1;i--)if(v[i][h.indexOf("id")]===p.id&&v[i][h.indexOf("userId")]===p.userId){s.deleteRow(i+1);return true;}
  return false;
 }
 case "updateLink":{
  const s=sh("Links"),v=s.getDataRange().getValues(),h=v[0];
  for(let i=1;i<v.length;i++)if(v[i][h.indexOf("id")]===p.id&&v[i][h.indexOf("userId")]===p.userId){
   ["destination","title","active"].forEach(k=>{if(p[k]!==undefined)s.getRange(i+1,h.indexOf(k)+1).setValue(p[k]);});
   return safeLink(Object.assign({},Object.fromEntries(h.map((k,j)=>[k,v[i][j]])),p));
  }throw Error("Link not found.");
 }
 case "recordClick":add("Clicks",{id:Utilities.getUuid(),linkId:p.linkId,slug:p.slug,createdAt:new Date().toISOString(),referer:p.referer,userAgent:p.userAgent,country:p.country});return true;
 case "analyticsSummary":{
  const own=links().filter(l=>l.userId===p.userId),ids=own.map(l=>l.id),clicks=all("Clicks").filter(c=>ids.indexOf(c.linkId)>=0);
  return {totalLinks:own.length,activeLinks:own.filter(l=>l.active===true||String(l.active)==="true").length,totalClicks:clicks.length};
 }
 case "createPayment":add("Payments",Object.assign({createdAt:new Date().toISOString()},p));return true;
 case "paymentWebhook":{
  const pay=all("Payments").find(x=>x.apiRef===p.apiRef);if(!pay)return {matched:false};
  if(pay.status==="PAID")return {matched:true,duplicate:true};
  if(String(pay.currency)!==String(p.currency)||Number(pay.amount)!==Number(p.amount))throw Error("Payment amount/currency mismatch.");
  if(p.state==="COMPLETE"){
   setRow("Payments","apiRef",p.apiRef,{status:"PAID",invoiceId:p.invoiceId});
   setRow("Users","id",pay.userId,{plan:pay.plan});
  }else if(["FAILED","CANCELLED","CANCELED"].indexOf(p.state)>=0)setRow("Payments","apiRef",p.apiRef,{status:"FAILED"});
  return {matched:true};
 }
 case "verifyApiKey":{
  // API keys are stored as SHA-256 hashes. Issue keys only after implementing
  // an authenticated owner-only key-creation screen and showing plaintext once.
  const digest=Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,String(p.key),Utilities.Charset.UTF_8);
  const hash=digest.map(b=>("0"+((b+256)%256).toString(16)).slice(-2)).join("");
  const k=all("ApiKeys").find(x=>x.keyHash===hash&&x.status==="active");
  if(!k)return null;setRow("ApiKeys","id",k.id,{lastUsedAt:new Date().toISOString()});return {userId:k.userId,status:k.status};
 }
 case "adminListUsers":return users().map(safeUser);
 default:throw Error("Unknown action: "+action);
 }
}
