/* 인식한 글자에서 값 찾기: 영수증, 검사 결과지 */
const CX=(()=>{
const num=s=>{const m=String(s).replace(/[oO](?=[\d,])/g,'0').match(/\d{1,3}(?:[,.]\d{3})+|\d+/g)||[];return m.map(x=>+x.replace(/[,.]/g,''))},iso=(y,m,d)=>m>=1&&m<=12&&d>=1&&d<=31?`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`:'';
const dates=t=>[...t.matchAll(/(20\d\d)\s*[.\-\/년]\s*(\d{1,2})\s*[.\-\/월]\s*(\d{1,2})/g)].map(m=>({i:m.index,d:iso(+m[1],+m[2],+m[3])})).filter(x=>x.d);
const pick=(t,re)=>{const m=t.match(re),D=dates(t);if(!D.length)return'';if(m){const n=D.filter(x=>x.i>=m.index).sort((a,b)=>a.i-b.i)[0];if(n&&n.i-m.index<120)return n.d}return D[0].d};
function after(L,re,k=3){for(let i=0;i<L.length;i++){const m=L[i].match(re);if(!m)continue;let r=num(L[i].slice(m.index+m[0].length).replace(/[①-⑳()]/g,' '));for(let j=1;j<=k&&!r.length&&L[i+j]!=null;j++)r=num(L[i+j]);if(r.length)return r}return[]}
function receipt(t){const L=t.split(/\r?\n/).map(s=>s.replace(/\s+/g,' ').trim()).filter(Boolean),q=t.replace(/[ \t]+/g,''),o={};
 const d=pick(t,/진료\s*기간|진료\s*일|내원\s*일|처방\s*일|교부/);if(d)o.d=d;
 const T=after(L,/환자\s*부담\s*총액/)[0],G=after(L,/진료비\s*총액/)[0],Pp=after(L,/공단\s*부담\s*총액/)[0];
 const total=T!=null?T:G!=null&&Pp!=null?G-Pp:null;if(total!=null&&total>=0)o.t=total;
 /* 합계 줄: 본인부담금, 공단부담금, 전액본인부담, 비급여(1~2칸) */
 const rows=[];L.forEach((l,i)=>{if(/^합\s*계|소\s*계/.test(l)){let r=num(l);for(let j=1;j<8&&r.length<5&&L[i+j]&&/^[\d,.\s원]+$/.test(L[i+j]);j++)r=r.concat(num(L[i+j]));rows.push(r)}});
 if(o.t!=null)for(const r of rows){for(const n of[5,4,3]){if(r.length<n)continue;const c=r.slice(0,n),a1=c[0],a2=n>=4?c[2]:0,b=n===5?c[3]+c[4]:n===4?c[3]:c[2];if(Math.abs(a1+a2+b-o.t)<=100&&(G==null||Math.abs(a1+c[1]+a2+b-G)<=100)){o.a1=a1;o.a2=a2;o.b=b;break}}if(o.a1!=null)break}
 if(o.a1==null&&o.t!=null){const b=after(L,/비급여\s*(?:합계|총액|소계)/,1)[0];if(b!=null&&b<=o.t){o.a1=o.t-b;o.b=b}}
 const nm=L.map(l=>l.replace(/.*(?:요양기관명|의료기관명?|상호|명칭)\s*[:：]?\s*/,'')).find(l=>/[가-힣]{2,}(?:병원|의원|의료원)/.test(l)&&l.length<=40&&!/종합병원\s*[□■☑]|상급종합|병원급|의원급|[□■☑]/.test(l));if(nm){const m=nm.match(/[가-힣A-Za-z0-9 ]*[가-힣]{2,}(?:병원|의원|의료원)/);if(m)o.h=m[0].trim();if(/의원$/.test(o.h))o.g='c'}
 const dp=q.match(/(호흡기내과|순환기내과|소화기내과|내분비내과|신장내과|가정의학과|이비인후과|정형외과|신경외과|신경과|안과|외과|내과|피부과|비뇨의학과|영상의학과|응급의학과|치과|재활의학과)/);if(dp)o.dept=dp[1];
 const dx=/질병분류|상병|진단명|질병코드|분류기호/.test(q),cs=[...t.matchAll(/(?<![A-Za-z\d])([A-TV-Z]\d{2})(?:\s?\.\s?(\d{1,2})|(\d))?(?![\dA-Za-z])/g)].filter(m=>m[2]||dx).map(m=>m[1]+(m[2]||m[3]?'.'+(m[2]||m[3]):''));o.codes=[...new Set(cs)].slice(0,6);
 const op=[...new Set((t.match(/[가-힣]*(?:절제술|용종절제|봉합술|적출술|스텐트삽입술)/g)||[]))];if(op.length)o.op=op;return o}
const LAB={LDL:/LDL|저밀도/i,HDL:/HDL|고밀도/i,'중성지방':/중성\s*지방|triglyceride|(?<![A-Z])TG(?![A-Z])/i,'총콜레스테롤':/총\s*콜레스테롤|total\s*chol/i,'공복혈당':/공복\s*혈당|식전\s*혈당|fasting\s*glucose/i,'당화혈색소':/당화\s*혈색소|HbA1c/i,ALT:/ALT|SGPT/i,AST:/AST|SGOT/i,'요산':/요산|uric/i,'소변 알부민':/알부민\s*\/?\s*크레아티닌|ACR|미세\s*알부민/i,'페리틴':/페리틴|ferritin/i,'γ-GTP':/[γrR]\s*-?\s*G?-?GTP|감마\s*지?티피|GGT/i,eGFR:/e-?GFR|사구체\s*여과율/i,'크레아티닌':/(?<!알부민\s?\/?\s?)크레아티닌|(?<!\/)creatinine/i,'혈소판':/혈소판|platelet|PLT/i,'공복 인슐린':/인슐린|insulin/i,'혈청철':/혈청\s*철|serum\s*iron|(?<![A-Za-z])Fe(?![A-Za-z])/,'철포화율':/철\s*포화|transferrin\s*sat|TSAT/i};
const LIM={LDL:[10,500],HDL:[5,200],'중성지방':[10,3000],'총콜레스테롤':[50,700],'공복혈당':[30,600],'당화혈색소':[3,18],ALT:[1,3000],AST:[1,3000],'요산':[1,20],'소변 알부민':[0,10000],'페리틴':[1,10000],'γ-GTP':[1,3000],eGFR:[3,200],'크레아티닌':[.2,15],'혈소판':[5,1500],'공복 인슐린':[.1,300],'혈청철':[5,600],'철포화율':[1,100]};
const fl=s=>(s.replace(/(\d),(\d{3})/g,'$1$2').match(/\d+(?:\.\d+)?/g)||[]).map(Number);
const val=(L,re,lo,hi)=>{for(let i=0;i<L.length;i++){const m=L[i].match(re);if(!m)continue;const c=s=>fl(s.replace(/\d+(?:\.\d+)?\s*[~∼\-–]\s*\d+(?:\.\d+)?/g,' ').replace(/[<>≤≥]\s*\d+(?:\.\d+)?|\d+(?:\.\d+)?\s*(?:미만|이하|이상|초과)/g,' ').replace(/1\.73|10[³^]\s*3?|10\^3/g,' ')).filter(x=>x>=lo&&x<=hi);let r=c(L[i].slice(m.index+m[0].length));for(let j=1;j<=2&&!r.length&&L[i+j]&&!Object.values(LAB).some(x=>x.test(L[i+j]));j++)r=c(L[i+j]);if(r.length)return r[0]}return null};
function labs(t){const L=t.split(/\r?\n/).map(s=>s.replace(/\s+/g,' ').trim()).filter(Boolean),o={v:{},b:{}},d=pick(t,/검진\s*일|검사\s*일|채혈|접수\s*일|측정/);if(d)o.d=d;for(const k in LAB){const x=val(L,LAB[k],...LIM[k]);if(x!=null)o.v[k]=x}
 for(const[k,re,lo,hi]of[['mm',/골격\s*근량/,10,70],['bf',/체지방률/,3,60],['fm',/체지방량/,2,90],['w',/체중/,40,200]]){const x=val(L,re,lo,hi);if(x!=null)o.b[k]=x}if(!o.b.mm&&!o.b.fm)o.b={};return o}
return{receipt,labs}})();
