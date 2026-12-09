import fs from 'node:fs';import path from 'node:path';import type {Page} from '@playwright/test';
type Entry={primary:string;fallbacks?:string[];type?:string;fingerprint?:unknown};
export class LocatorLoader{
 private entries:Record<string,Entry>;
 constructor(file:string,private page?:Page){this.entries=JSON.parse(fs.readFileSync(path.join(__dirname,'../locators',file),'utf8'));}
 get(key:string):string{const entry=this.entries[key];if(!entry?.primary)throw Error('Unknown locator: '+key);const s=entry.primary;if(s.startsWith('testid='))return 'internal:testid=[data-testid='+JSON.stringify(s.slice(7))+'s]';if(s.startsWith('label='))return 'internal:label='+JSON.stringify(s.slice(6).replace(/^['"]|['"]$/g,''))+'i';return s;}
 getLocator(key:string):string{return this.get(key);}
}
