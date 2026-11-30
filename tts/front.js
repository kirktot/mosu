/* 語音前端：把文字轉成語音模型的輸入編號（完全在本機運算） */
(function(G){
const TONE={1:[78],2:[80,78],3:[80],4:[81,82],5:[82,80],6:[81]}, TONEIDS=new Set([78,79,80,81,82]);
const ZHNUM=['零','一','二','三','四','五','六','七','八','九'];
function numToZh(s){ // 簡單：整數讀法（0–9999），其餘逐個數字讀
 if(!/^\d+$/.test(s)||s.length>4) return [...s].map(d=>ZHNUM[d]||d).join('');
 const n=+s; if(n===0) return '零'; const u=['','十','百','千']; let out='',zero=false;
 const ds=String(n).split('').map(Number), L=ds.length;
 ds.forEach((d,i)=>{const p=L-1-i; if(d===0){zero=true;return} if(zero&&out){out+='零'} zero=false; out+=(d===1&&p===1&&i===0?'':ZHNUM[d])+u[p]});
 return out;
}
function yueIds(text,map){
 const SP=map.tok[' '], PUN={'，':',','、':',','；':',','：':',','。':'.','？':'?','！':'!',',':',','.':'.','?':'?','!':'!','…':'…',';':',',':':','};
 text=String(text).replace(/\d+/g,numToZh);
 const list=G.ToJyutping.getJyutpingList(text); const out=[];
 const sylIds=j=>{ if(map.syl[j]) return map.syl[j];
  const m=/^([a-z]+)([1-6])$/.exec(j); if(!m) return null;
  for(let t=1;t<=6;t++){const b=map.syl[m[1]+t]; if(b) return b.filter(x=>!TONEIDS.has(x)).concat(TONE[m[2]])}
  return null };
 for(const [ch,j] of list){
  if(PUN[ch]){ if(out.length&&out[out.length-1]===SP) out.pop(); if(out.length) out.push(map.tok[PUN[ch]],SP); continue }
  let ids=null;
  if(j) ids=sylIds(j.split(' ')[0]);
  else if(/[a-z]/i.test(ch)) ids=map.abc[ch.toLowerCase()];
  if(ids&&ids.length) out.push(...ids,SP);
 }
 while(out.length&&out[out.length-1]===SP) out.pop();
 const b=[0]; for(const x of out) b.push(x,0); return b;
}
function enIds(phs,tok){ // phs：已轉成國際音標的字串
 const ids=[tok['^'],tok['_']];
 for(const c of phs.normalize('NFD')){ if(tok[c]!==undefined) ids.push(tok[c],tok['_']) }
 ids.push(tok['$']); return ids;
}
G.TTSFront={yueIds,enIds,numToZh};
})(typeof window!=='undefined'?window:globalThis);
