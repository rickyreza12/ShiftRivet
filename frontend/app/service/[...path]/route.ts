import {NextRequest} from 'next/server';
const backend=(process.env.BACKEND_URL||process.env.NEXT_PUBLIC_API_URL||'http://localhost:8000').replace(/\/$/,'');
const allowed=/^(auth\/(signup|signin|signout|me)|examples(\/[a-z-]+\/verification)?|reviews(\/[a-z-]+)?)$/;
async function forward(request:NextRequest,{params}:{params:Promise<{path:string[]}>}){
 const path=(await params).path.join('/');
 if(!allowed.test(path))return new Response('Not found',{status:404});
 if(request.method==='POST' && (request.headers.get('origin')!==request.nextUrl.origin || !request.headers.get('content-type')?.startsWith('application/json')))return Response.json({detail:'Invalid request origin or content type'},{status:403});
 const headers=new Headers();
 for(const key of ['cookie','content-type']){const value=request.headers.get(key);if(value)headers.set(key,value)}
 try{
  const response=await fetch(backend+'/'+path,{method:request.method,headers,body:request.method==='POST'?await request.text():undefined,cache:'no-store',redirect:'manual'});
  const resultHeaders=new Headers({'Content-Type':response.headers.get('content-type')||'application/json','Cache-Control':'no-store'});
  for(const cookie of response.headers.getSetCookie())resultHeaders.append('Set-Cookie',cookie);
  return new Response(response.body,{status:response.status,headers:resultHeaders});
 }catch{return Response.json({detail:'Backend unavailable'},{status:502})}
}
export const GET=forward;
export const POST=forward;
