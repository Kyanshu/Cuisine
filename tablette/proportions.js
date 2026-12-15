/* Cuisine Tablette - moteur autonome ES5 */
(function(root){
'use strict';
var glyphs={'½':1/2,'¼':1/4,'¾':3/4,'⅓':1/3,'⅔':2/3,'⅛':1/8,'⅜':3/8,'⅝':5/8,'⅞':7/8,'⅕':1/5,'⅖':2/5,'⅗':3/5,'⅘':4/5,'⅙':1/6,'⅚':5/6};
var token='(?:\\d+\\s+\\d+\\s*/\\s*\\d+|\\d+\\s*/\\s*\\d+|\\d*\\s*[½¼¾⅓⅔⅛⅜⅝⅞⅕⅖⅗⅘⅙⅚]|\\d+(?:[,.]\\d+)?)';
var pattern=new RegExp('^\\s*('+token+')(?:\\s*(à|[-–])\\s*('+token+'))?(?=\\s|$)\\s*(.*)$','i');
function number(s){var g=s.charAt(s.length-1), a;if(glyphs[g])return Number(s.slice(0,-1).trim()||0)+glyphs[g];a=s.match(/^(?:(\d+)\s+)?(\d+)\s*\/\s*(\d+)$/);return a?Number(a[1]||0)+Number(a[2])/Number(a[3]):Number(s.replace(',','.'));}
function parse(s){var a=pattern.exec(s),u,n,b;if(!a)return null;n=number(a[1]);b=a[3]?number(a[3]):null;if(!isFinite(n)||n<=0||(b!==null&&(!isFinite(b)||b<n)))return null;u=/^(kg|g|ml|cl|l|litres?)\b\s*/i.exec(a[4]);return {first:n,last:b,separator:a[2],unit:u?u[1].toLowerCase():null,tail:u?a[4].slice(u[0].length):a[4]};}
function decimal(n){return String(Number(n.toPrecision(12))).replace('.',',');}
function fraction(n){
 var w=Math.floor(n),r=n-w,choices=[[0,''],[1/4,'¼'],[1/3,'⅓'],[1/2,'½'],[2/3,'⅔'],[3/4,'¾'],[1,'']],best=null,d=Infinity,i,e;
 // Preserve small positive quantities rather than rounding to zero or inflating them.
 if(n<0.125)return decimal(Number(n.toPrecision(2)));
 for(i=0;i<choices.length;i++){e=Math.abs(r-choices[i][0]);if(e<d-1e-12){d=e;best=choices[i];}}
 if(best[0]===0)return w===0?'¼':String(w);
 if(best[0]===1)return String(w+1);
 return (w?w+' ':'')+best[1];
}
function rounded(n){if(n<10)return n<0.1?n:Math.round(n*10)/10;return Math.ceil(n/5-1e-10)*5;}
function scale(s,f){var p,a,b,u,k,large,tail;if(typeof f!=='number'||!isFinite(f)||f<=0)throw new Error('Multiplicateur invalide');if(f===1)return s;p=parse(s);if(!p)return s;a=p.first*f;b=p.last===null?null:p.last*f;if(!isFinite(a)||(b!==null&&!isFinite(b))||a===0||(b===0))throw new Error('Quantité hors limites');u=p.unit;tail=p.tail;if(u){k=u==='kg'||u==='l'||u.indexOf('litre')===0?1000:u==='cl'?10:1;a=rounded(a*k);if(b!==null)b=rounded(b*k);large=a>=1000;u=(u==='kg'||u==='g')?(large?'kg':'g'):(large?'L':'ml');if(large){a/=1000;if(b!==null)b/=1000;}return decimal(a)+(b===null?'':' '+p.separator+' '+decimal(b))+' '+u+(tail?' '+tail:'');}return fraction(a)+(b===null?'':' '+p.separator+' '+fraction(b))+(tail?' '+tail:'');}
var api={parse:parse,scale:scale};if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.CuisineProportions=api;
}(this));
