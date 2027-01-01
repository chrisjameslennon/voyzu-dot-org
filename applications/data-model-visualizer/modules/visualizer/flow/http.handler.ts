import {saveFlowLayout} from './layout.service.ts';
export default async function flowLayout(request:Request){
 try{return Response.json(await saveFlowLayout(await request.json()),{headers:{'Cache-Control':'no-store'}});}
 catch(error){return Response.json({success:false,error:error instanceof Error?error.message:'Unable to save layout.'},{status:422});}
}
