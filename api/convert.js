const {createHash,createHmac,timingSafeEqual}=require('node:crypto');
const MAX=2*1024*1024;
const equal=(a,b)=>typeof a==='string'&&timingSafeEqual(createHash('sha256').update(a).digest(),createHash('sha256').update(b).digest());
const signature=(id,key)=>createHmac('sha256',key).update('fileflow:'+id).digest('hex');
module.exports=async(req,res)=>{
  res.setHeader('Cache-Control','no-store');
  const send=(code,data)=>res.status(code).json(data);
  if(req.method!=='POST'){res.setHeader('Allow','POST');return send(405,{error:'Use the FileFlow Office converter.'});}
  const key=process.env.CLOUDCONVERT_API_KEY,pass=process.env.FILEFLOW_DEMO_PASSWORD;
  if(!key||!pass||pass.length<20)return send(503,{error:'Office converter not configured. Add the two environment variables in Vercel.'});
  let body;try{body=req.body;}catch{return send(400,{error:'Invalid request.'});}
  if(!body||typeof body!=='object'||!equal(body.password,pass))return send(401,{error:'Incorrect demo password.'});
  async function call(path,options={}){
    const response=await fetch('https://api.cloudconvert.com/v2'+path,{...options,headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},signal:AbortSignal.timeout(15000)});
    const obj=await response.json().catch(()=>({}));
    if(!response.ok){const msg={401:'CloudConvert rejected the API key.',403:'CloudConvert permission denied or conversion allowance exhausted.',402:'CloudConvert credits are exhausted.',422:'CloudConvert rejected the conversion request.',429:'CloudConvert rate limit reached. Try again later.'}[response.status]||'CloudConvert service returned an error.';throw Object.assign(new Error(msg),{public:true,status:response.status===429?429:502});}
    if(!obj.data)throw Error('Invalid provider response');return obj.data;
  }
  try{
    if(body.action==='start'){
      const {filename,file}=body;
      if(typeof filename!=='string'||filename.length>200||! /\.(docx|pptx)$/i.test(filename)||typeof file!=='string'||file.length>Math.ceil(MAX/3)*4||file.length%4!==0||! /^[A-Za-z0-9+/]+={0,2}$/.test(file))return send(400,{error:'Select a valid DOCX or PPTX file up to 2 MiB.'});
      const buf=Buffer.from(file,'base64');if(!buf.length||buf.length>MAX||buf[0]!==0x50||buf[1]!==0x4b||buf[2]!==3||buf[3]!==4)return send(400,{error:'File is not a supported Office document.'});
      const ext=filename.split('.').pop().toLowerCase();
      const job=await call('/jobs',{method:'POST',body:JSON.stringify({tag:'fileflow-lesson3',tasks:{upload:{operation:'import/base64',file,filename:'document.'+ext},convert:{operation:'convert',input:'upload',input_format:ext,output_format:'pdf'},export:{operation:'export/url',input:'convert'}}})});
      if(typeof job.id!=='string')throw Error('Missing job id');
      return send(200,{jobId:job.id,token:signature(job.id,key)});
    }
    if(body.action==='status'){
      const {jobId,token}=body;
      if(typeof jobId!=='string'||! /^[a-zA-Z0-9-]{1,100}$/.test(jobId)||!equal(token,signature(jobId,key)))return send(400,{error:'Invalid conversion reference.'});
      const job=await call('/jobs/'+encodeURIComponent(jobId));
      if(job.status==='error')return send(200,{status:'error',message:'CloudConvert could not convert this document. Check the file and available credits.'});
      if(job.status==='finished'){
        const file=job.tasks?.find(t=>t.name==='export')?.result?.files?.[0];
        if(!file?.url||!file.url.startsWith('https://'))return send(502,{error:'No download returned by CloudConvert.'});
        return send(200,{status:'finished',url:file.url,filename:file.filename});
      }
      return send(200,{status:'processing'});
    }
    return send(400,{error:'Unknown action.'});
  }catch(e){return send(e.public?e.status:502,{error:e.public?e.message:'Could not reach CloudConvert. Check configuration and try again.'});}
};
