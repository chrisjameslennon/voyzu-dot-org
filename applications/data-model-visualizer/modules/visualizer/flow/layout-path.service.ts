import { resolveProjectRoot } from '@voyzu/runtime/project/root';
import 'server-only';
import {lstat,mkdir,realpath} from 'node:fs/promises';
import path from 'node:path';
import {projectModelFolder, type ModelConnection} from '../connection.service';

/** Visual state belongs to the host, keyed by the owning application's package name. */
export async function flowLayoutPath(connection:ModelConnection):Promise<string>{
 const project=await realpath(resolveProjectRoot());
 const applications=path.join(project,'applications');
 const relative=path.relative(applications,connection.directory);
 const projectModel=connection.folder===projectModelFolder && connection.directory===path.join(project,projectModelFolder);
 if(!projectModel && (relative===''||relative==='..'||relative.startsWith('..'+path.sep)||path.isAbsolute(relative)))throw new Error('Connect to a project or application data model to save its layout.');
 const packageName=connection.packageName;
 if(!/^(?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/.test(packageName))throw new Error('Invalid application package name for this model.');
 let output=project;
 for(const segment of ['app-data','data-model-visualizer',packageName.replace('/','-')]){
  output=path.join(output,segment);
  try{await mkdir(output);}
  catch(error){if((error as NodeJS.ErrnoException).code!=='EEXIST')throw error;}
  const stat=await lstat(output);
  if(!stat.isDirectory()||stat.isSymbolicLink())throw new Error('Layout storage must use real directories inside the project.');
 }
 return path.join(output,'flow.json');
}
