/* Swahili: words to signs, and signs to a sentence. A native speaker should add more examples here. */
const C=require('../core.js');
const show=t=>C.toSigns(t).map(x=>(x.neg?'NOT:':'')+(x.little?'('+x.w+')':x.none?'?'+x.w:x.no?'NO':x.signs.join('+')+(x.part?'*':''))).join(' ');
const T=[
['Ninakunywa maji','mimi+kunywa maji'],['Mama anakula chakula','mama kula chakula'],['Mimi ninasoma','mimi kusoma'],['Unapenda kusoma?','wewe+kupenda kusoma'],
['Nitakusaidia','mimi+kusaidia+wewe'],['Tafadhali nisaidie','tafadhali_au_samahani kusaidia+mimi'],['Sipendi chakula','NOT:mimi+kupenda chakula'],['Hatukula jana','NOT:sisi+kula ?jana'],
['Yeye si daktari','yeye NOT:NO NOT:daktari'],['Yeye ni daktari','yeye (ni) daktari'],['Watoto wanacheza','mtoto kucheza'],['Baba yuko wapi','baba yeye wapi'],['Habari yako','habari ?yako'],
['Kwa nini unakimbia','kwanini wewe+kukimbia'],['Jina langu ni Nassir','jina_langu (ni) ?Nassir'],['Ninafanya kazi','mimi+kufanya_kazi'],['Anafanya kazi hospitali','yeye+kufanya_kazi ?hospitali'],
['Tunajifunza Kiswahili','sisi+kujifunza ?Kiswahili'],['Mwalimu anaandika','mwalimu kuandika'],['Nimekuona','mimi+kuona+wewe'],['Ulimwona mgeni?','wewe+kuona+yeye mgeni'],
['Wanafunzi hawajalala','mwanafunzi NOT:kulala'],['Asante sana rafiki yangu','asante (sana) rafiki ?yangu'],['Nakupenda','mimi+kupenda+wewe'],['Hapana, sitaki','NOT:NO ?sitaki'],
['Usikimbie','NOT:wewe+kukimbia'],['Wageni wanakunywa maji mazuri','mgeni kunywa maji nzuri'],['Dada yangu anauza chakula','dada ?yangu kuuza chakula'],['Tunakula','sisi+kula'],['nakula','mimi+kula'],
['Polisi amesaidia bibi','polisi kusaidia bibi'],['Sina maji','NOT:mimi* maji'],['Nina rafiki','mimi* rafiki'],['Lini utanunua chakula?','lini wewe+kununua chakula'],['Hujambo','?Hujambo'],['','']
];
let bad=0; for(const [t,e] of T){const g=show(t); if(g!==e){bad++;console.log('CHECK',JSON.stringify(t),'\n   got ',g,'\n   want',e)}}
console.log(T.length-bad+' of '+T.length+' as expected; word forms known:',C.FORMS.size);
const S=[[['mimi','kunywa','maji'],'Ninakunywa maji.'],[['wewe','kula','nini'],'Unakula nini?'],[['mimi','kupenda','wewe'],'Ninakupenda.'],[['wewe','kusaidia','mimi'],'Unanisaidia.'],[['mama','kula','chakula'],'Mama anakula chakula.'],[['mama','wapi'],'Mama yuko wapi?'],[['wewe','wapi'],'Uko wapi?'],[['maji','wapi'],'Maji yako wapi?'],[['mimi','mwanafunzi'],'Mimi ni mwanafunzi.'],[['sisi','mwanafunzi'],'Sisi ni wanafunzi.'],[['habari'],'Habari?'],[['habari','nzuri'],'Habari nzuri.'],[['mimi','kupenda','kusoma'],'Ninapenda kusoma.'],[['mimi','kupenda','mama'],'Ninampenda mama.'],[['yeye','kufanya_kazi'],'Anafanya kazi.'],[['mtoto','kulala'],'Mtoto analala.'],[['tafadhali_au_samahani','wewe','kusaidia','mimi'],'Tafadhali, unanisaidia.'],[['jina_langu'],'Jina langu'],[['wewe','kuona','mwalimu'],'Unamwona mwalimu.'],[['asante','daktari'],'Asante daktari.'],[['wao','kujifunza','kuandika'],'Wanajifunza kuandika.'],[['nyinyi','kucheza','wapi'],'Mnacheza wapi?'],[['familia','kula','chakula'],'Familia inakula chakula.'],[[],'']];
let b2=0; for(const [i,e] of S){const g=C.sentence(i); if(g!==e){b2++;console.log('SENTENCE',i.join(' '),'| got',g,'| want',e)}} console.log(S.length-b2+' of '+S.length+' sentences as expected');
module.exports=bad+b2;
