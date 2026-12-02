import jwt from "jsonwebtoken";
import {env} from "./http.js";
export function issueToken(u){return jwt.sign({sub:u.id,role:u.role||"user"},env("JWT_SECRET"),{expiresIn:"12h",issuer:"linktrack"});}
export function requireUser(req){
 const h=req.headers.authorization||"",t=h.startsWith("Bearer ")?h.slice(7):"";
 if(!t){const e=new Error("Please sign in.");e.status=401;throw e;}
 try{return jwt.verify(t,env("JWT_SECRET"),{issuer:"linktrack"});}
 catch{const e=new Error("Your session has expired. Sign in again.");e.status=401;throw e;}
}
export function requireAdmin(req){const u=requireUser(req);if(u.role!=="admin"){const e=new Error("Administrator access required.");e.status=403;throw e;}return u;}
