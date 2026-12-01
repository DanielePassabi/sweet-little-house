import {execFileSync} from 'node:child_process';
import {readFileSync,writeFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';

const root=fileURLToPath(new URL('../',import.meta.url));
const git=(...args)=>execFileSync('git',args,{cwd:root,encoding:'utf8'}).trim();
if(git('rev-parse','--is-shallow-repository')==='true'){
 throw new Error('La versione richiede la cronologia Git completa.');
}
const count=git('rev-list','--count','HEAD');
const date=new Date(git('log','-1','--format=%cI'));
const format=options=>new Intl.DateTimeFormat('it-IT',{timeZone:'Europe/Rome',...options}).format(date);
const dateParts=new Intl.DateTimeFormat('en-CA',{timeZone:'Europe/Rome',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(date);
const part=type=>dateParts.find(p=>p.type===type).value;
const isoDate=[part('year'),part('month'),part('day')].join('-');
const file=new URL('../dist/index.html',import.meta.url);
const html=readFileSync(file,'utf8');
const marker=/<!-- project-version -->[\s\S]*?<!-- \/project-version -->/;
if(!marker.test(html))throw new Error('Intestazione della versione assente.');
const metadata=`<time datetime="${isoDate}">Ultima modifica · ${format({day:'numeric',month:'long',year:'numeric'})}</time><span class="version" title="${count} commit nella cronologia del progetto" aria-label="Versione ${count}, ${count} revisioni">v${count}</span>`;
writeFileSync(file,html.replace(marker,'<!-- project-version -->'+metadata+'<!-- /project-version -->'));
console.log(`v${count} · ${isoDate}`);
