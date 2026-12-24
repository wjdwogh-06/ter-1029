// 아무도 부르지 않는 맨 바깥 함수·상수를 찾아요(이름이 다른 어디에도 안 나오는 것). 지우려면 --write
// 쓰는 법: NODE_PATH=(acorn이 있는 node_modules) node tools/unused.js [--write]
const fs=require('fs'),path=require('path'),acorn=require('acorn'),J=path.join(__dirname,'..','js'),write=process.argv.includes('--write');
const html=fs.readFileSync(path.join(J,'..','index.html'),'utf8'),files=[...html.matchAll(/src="js\/([\w.]+\.js)"/g)].map(m=>m[1]).filter(f=>!/three|GLTF|Skeleton/.test(f));
const keepSrc=html+fs.readdirSync(path.join(J,'..','server')).filter(f=>f.endsWith('.js')).map(f=>fs.readFileSync(path.join(J,'..','server',f),'utf8')).join('\n');
let src={};for(const f of files)src[f]=fs.readFileSync(path.join(J,f),'utf8');let total=0,all=[];
for(let pass=0;pass<12;pass++){const cnt=new Map(),decl=[];
 for(const f of files){for(const t of acorn.tokenizer(src[f],{ecmaVersion:2022,sourceType:'script'})){if(t.type.label==='name')cnt.set(t.value,(cnt.get(t.value)||0)+1);else if(t.type.label==='string'&&/^[\w$]+$/.test(t.value))cnt.set(t.value,(cnt.get(t.value)||0)+1)}
  const ast=acorn.parse(src[f],{ecmaVersion:2022,sourceType:'script'});for(const n of ast.body){if(n.type==='FunctionDeclaration')decl.push({f,name:n.id.name,s:n.start,e:n.end});
   else if(n.type==='VariableDeclaration'&&n.declarations.length===1&&n.declarations[0].id.type==='Identifier'){const i=n.declarations[0].init;if(!i||/^(ArrowFunctionExpression|FunctionExpression|Literal|ArrayExpression|ObjectExpression|TemplateLiteral)$/.test(i.type))decl.push({f,name:n.declarations[0].id.name,s:n.start,e:n.end})}}}
 const dead=decl.filter(d=>{const own=(src[d.f].slice(d.s,d.e).match(new RegExp('(?<![\\w$.])'+d.name.replace(/\$/g,'\\$')+'(?![\\w$])','g'))||[]).length;return (cnt.get(d.name)||0)<=own&&!new RegExp('(?<![\\w$])'+d.name.replace(/\$/g,'\\$')+'(?![\\w$])').test(keepSrc)});
 if(!dead.length)break;for(const f of files){const L=dead.filter(d=>d.f===f).sort((a,b)=>b.s-a.s);for(const d of L){total+=d.e-d.s;all.push(f+':'+d.name);let e=d.e;while(/[;\t ]/.test(src[f][e]||''))e++;if(src[f][e]==='\n'&&(d.s===0||src[f][d.s-1]==='\n'))e++;src[f]=src[f].slice(0,d.s)+src[f].slice(e)}}}
console.log(all.length+'개, '+(total/1024|0)+'KB');console.log(all.join(' ').slice(0,3500));if(write)for(const f of files)fs.writeFileSync(path.join(J,f),src[f]);
