import {build} from 'esbuild';
import {readFileSync as read, writeFileSync} from 'node:fs';
const {outputFiles:[bundle]}=await build({
  entryPoints:['src/main.js'],bundle:true,minify:true,write:false,target:'es2020',legalComments:'none'
});
const font=(family,w)=>read('node_modules/@fontsource/'+family+'/files/'+family+'-latin-'+w+'-normal.woff2').toString('base64');
const credits=['three','@fontsource/lilita-one','@fontsource/nunito'].map(pkg=>read('node_modules/'+pkg+'/LICENSE','utf8')).join('\n\n');
const html=read('src/game.html','utf8')
 .replace('/*CSS*/',()=>read('src/style.css','utf8'))
 .replace('%TITLE_FONT%',font('lilita-one',400)).replace('%BODY_FONT%',font('nunito',900))
 .replace('/*JS*/',()=>bundle.text.replaceAll('</script','<\\/script'))
 .replace('<!--CREDITS-->',()=>'<script type="text/plain" id="licenses">'+credits+'</script>');
writeFileSync('index.html',html);
