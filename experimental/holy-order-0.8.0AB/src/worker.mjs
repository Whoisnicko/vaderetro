import {routeVoice,contentType} from "./voice-routes.mjs";
function error(status,message){return new Response(message,{status,headers:{"Content-Type":"text/plain; charset=utf-8","Cache-Control":"no-store"}})}
export default {async fetch(request,env){
 const url=new URL(request.url);
 if(!url.pathname.startsWith("/__voice/"))return env.ASSETS.fetch(request);
 if(request.method!=="GET"&&request.method!=="HEAD")return error(405,"Only GET/HEAD for public model assets");
 const target=routeVoice(url.pathname);
 if(!target)return error(404,"Unknown voice asset");
 // Fixed allowlist; never forward cookies, authorization, arbitrary URLs or audio.
 const headers=new Headers();
 const range=request.headers.get("Range");if(range&&/^bytes=\d*-\d*$/.test(range))headers.set("Range",range);
 let upstream;
 try{
  upstream=await fetch(target.url,{method:request.method,headers,redirect:"follow"});
  if(!upstream.ok&&target.runtime&&[403,404,429,500,502,503,504].includes(upstream.status)){
   await upstream.body?.cancel().catch(()=>{});
   upstream=await fetch("https://unpkg.com/@huggingface/transformers@3.7.6/dist/"+target.file,{method:request.method,headers,redirect:"follow"});
  }
 }catch(e){return error(502,"Upstream fetch failed for "+target.file+": "+String(e?.message||e))}
 if(!upstream.ok){await upstream.body?.cancel().catch(()=>{});return error(upstream.status,"Upstream HTTP "+upstream.status+" for "+target.file)}
 const out=new Headers({"Content-Type":contentType(target.file),"Cache-Control":"public, max-age=86400","X-Content-Type-Options":"nosniff","X-Voice-Asset":target.file});
 // Fetch can decompress content: only preserve length when no encoding is reported.
 if(!upstream.headers.get("Content-Encoding")&&upstream.headers.has("Content-Length"))out.set("Content-Length",upstream.headers.get("Content-Length"));
 for(const key of ["Content-Range","Accept-Ranges","ETag","Last-Modified"]){if(upstream.headers.has(key))out.set(key,upstream.headers.get(key))}
 return new Response(request.method==="HEAD"?null:upstream.body,{status:upstream.status,headers:out});
}};
