export interface ApplicationScriptContext {
  projectRoot: string;
  applicationRoot: string;
  name: string;
  scriptName: string;
  args: string[];
}
export interface ApplicationScript {
  run: (context: ApplicationScriptContext) => void | Promise<void>;
}
