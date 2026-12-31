/* node tests/run.cjs   (no installation needed, Node 16 or newer) */
let bad=0; for (const t of ['words','parity','stream','person','thumb','teach','mouth']) { console.log('\n== '+t); const r=require('./'+t+'.cjs'); if (r) { bad++; console.log('   PROBLEM in '+t); } }
console.log(bad ? '\nNOT READY: look at the lines above' : '\nALL GOOD'); process.exit(bad?1:0);
