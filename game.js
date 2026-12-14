const $=id=>document.getElementById(id),key='spx.trainer.v1',names=['跌','震盪','升'],colors=['dn','flat','up'],ma=['#f5c772','#6cb7ff','#bf9bff'],pad=x=>String(x).padStart(2,'0'),time=i=>pad(Math.floor((570+i)/60))+':'+pad((570+i)%60),pct=x=>(x>0?'+':'')+x.toFixed(2)+'%',rate=a=>a.length?(100*a.filter(x=>x.ok).length/a.length).toFixed(1)+'%':'—'
function shuffled(){let q=questions.slice();for(let i=q.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[q[i],q[j]]=[q[j],q[i]]}return q}
let state
try{state=JSON.parse(localStorage.getItem(key))}catch{}
if(!state)state={deck:shuffled(),i:0,h:0,log:[],done:false,round:1}
let today,prev,view=1,span=0,start=0,hover=-1,lines=[true,true,true],busy=false
const ref=()=>today[29][3],count=()=>30+state.h*5,score=()=>100-2*state.h,priceChange=()=>100*(today[269][3]/ref()-1)
function classify(base,end){let a=Math.round(base*100),d=Math.round(end*100)-a;return Math.abs(d)*500<a?1:d>0?2:0}
function save(){try{localStorage.setItem(key,JSON.stringify(state))}catch{$('warn').textContent='瀏覽器未能儲存進度，離開前請匯出成績。'}}
async function unpack(i){const stream=new Blob([Uint8Array.from(atob(packed[i]),c=>c.charCodeAt(0))]).stream().pipeThrough(new DecompressionStream('gzip'));return new Response(stream).json()}
async function load(){
 busy=true;let i=state.deck[state.i];$('side').textContent='準備行情…';$('chart').style.visibility='hidden'
 try{[prev,today]=await Promise.all([unpack(i-1),unpack(i)]);busy=false;save();$('chart').style.visibility='visible';render()}catch(e){$('side').textContent='未能載入題目，請用最新版 Chrome、Edge 或 Safari 重新開啟。';console.error(e)}
}
function hint(){if(busy||state.done||state.h>=47)return;state.h++;save();render()}
function answer(choice){
 if(busy||state.done)return
 const actual=classify(ref(),today[269][3]),ok=actual===choice
 state.log.push({round:state.round,num:state.i+1,choice,actual,ok,points:ok?score():0,h:state.h,change:priceChange()})
 state.done=true;save();render()
}
function next(){if(busy||!state.done)return;if(++state.i===questions.length){state.i=0;state.deck=shuffled();state.round++}state.done=false;state.h=0;save();render()}
function metrics(log){
 let streak=0;for(let r of log)streak=r.ok?streak+1:0
 return '<div class="metrics">'+[[log.length,'已作答'],[rate(log),'命中率'],[streak,'連續答對']].map(([a,b])=>'<div><strong>'+a+'</strong><small>'+b+'</small></div>').join('')+'</div>'
}
function render(){
 let {i,h,done,log,round}=state,r=log.at(-1)
 $('points').innerHTML='累計 <em>'+log.reduce((a,b)=>a+b.points,0)+'</em> 分'
 $('side').innerHTML='<div class="row"><b class="accent">第 '+(i+1)+' / '+questions.length+' 題</b><small>第 '+round+' 輪</small></div><div id="progress"><div style="width:'+((i+Number(done))*100/questions.length)+'%"></div></div>'+
 (done?'<section id="review"><div class="row"><h2 class="'+(r.ok?'up':'dn')+'">'+(r.ok?'答對了！':'今次未中')+'</h2><strong class="accent">+'+r.points+' 分</strong></div><p>你選擇「'+names[r.choice]+'」 · 實際 <b class="'+colors[r.actual]+'">'+names[r.actual]+' '+pct(r.change)+'</b></p><button class="primary wide" onclick="next()">'+(i===questions.length-1?'開始新一輪':'下一題')+'</button>'+explain()+'</section>':
 '<h2>14:00 會升定跌？</h2><p>以 10:00 嘅 <b style="color:white">'+ref().toFixed(2)+'</b> 點為基準，預測 14:00 嘅升跌幅。</p><div class="score"><div class="ring" style="--arc:'+score()+'%"><div><strong>'+score()+'</strong><small>可得分</small></div></div><div><small>已看到</small><h2>'+time(count())+' ET</h2><small>已加開 '+h*5+' 根 K 棒</small></div></div><div class="choices">'+[2,1,0].map(j=>'<button class="'+colors[j]+'" onclick="answer('+j+')"><svg viewBox="0 0 32 22"><path d="'+['M1 3L11 13L18 8L31 20','M1 12L8 8L16 14L24 8L31 12','M1 19L11 9L18 14L31 2'][j]+'"/></svg>'+names[j]+'<small>'+['≤ −0.20%','±0.20% 內','≥ +0.20%'][j]+'</small></button>').join('')+'</div><button class="wide" onclick="hint()" '+(h>=47?'disabled':'')+'>'+(h>=47?'已達提示上限':'＋ 再看 5 根 K 棒　−2 分')+'</button><p style="text-align:center;font-size:14px">答錯得 0 分，選擇後即時揭曉</p>')+'<div class="line"></div>'+metrics(log)
 tab(done?2:1)
}
function explain(){
 const t=today.slice(0,270),x=t[count()-1],end=t[269],hi=Math.max(...t.slice(30).map(z=>z[1])),lo=Math.min(...t.slice(30).map(z=>z[2])),mor=t.slice(0,30),top=Math.max(...mor.map(z=>z[1])),low=Math.min(...mor.map(z=>z[2]))
 const seg=[29,89,149,209,269],moves=seg.slice(1).map((k,i)=>({i,d:t[k][3]-t[seg[i]][3]})),best=moves.sort((a,b)=>Math.abs(b.d)-Math.abs(a.d))[0],after=t.slice(count()),b=after.findIndex(z=>z[3]>top||z[3]<low)
 const level=b<0?'餘下時間未有一分鐘收市價突破早市區間。':time(count()+b+1)+' 收市價'+(after[b][3]>top?'升穿早市高位 '+top.toFixed(2)+(end[3]>top?'，到終點仍在其上。':'，但到終點已回落到高位以下。'):'跌穿早市低位 '+low.toFixed(2)+(end[3]<low?'，到終點仍在其下。':'，但到終點已重返低位或以上。'))
 let up=x[3]>x[6],trend=x[4]>x[5],diff=x[10]>x[11],strong=x[8]>x[9],s=[up,trend,diff,strong].filter(Boolean).length
 return '<h3>點解判為「'+names[classify(ref(),end[3])]+'」？</h3><p>'+ref().toFixed(2)+' 至 '+end[3].toFixed(2)+' 點，變動 '+pct(priceChange())+'。判斷只計終點，期間最高 '+hi.toFixed(2)+'，最低 '+lo.toFixed(2)+'。</p><h3>落判斷時 · '+time(count())+'</h3><p>指數'+(up?'高於':'不高於')+' MA200，MA10 '+(trend?'高於':'不高於')+' MA20。RSI '+x[7].toFixed(1)+'，紅線'+(strong?'高於':'不高於')+'綠線，MACDG '+(diff?'快線在上':'快線未在上')+'。'+(s===2?'趨勢與動能訊號有分歧。':s>2?'多數訊號偏強。':'多數訊號偏弱。')+'</p><h3>走勢覆盤</h3><p>'+level+'四段中變化最大係 '+time(30+60*best.i)+'–'+time(90+60*best.i)+'，'+(best.d>=0?'升':'跌')+Math.abs(best.d).toFixed(2)+' 點。</p><small>以上按價位與指標覆盤，無法單憑 K 棒確認消息或資金流向。</small>'
}
function dialog(t,html){$('title').textContent=t;$('content').innerHTML=html;$('modal').showModal()}
function help(){dialog('盲測玩法','<p>每題隨機抽取一個交易日，隱藏日期。先看前一交易日全段及當日 09:30–09:59 的 30 根一分鐘 K 棒。可以切換圖表、放大、移動滑桿，或點選圖中 K 棒查看數值。</p><p>以 09:59 收市價代表 10:00，以 13:59 收市價代表 14:00。升幅 ≥ 0.20% 判升，跌幅 ≥ 0.20% 判跌，其餘判震盪。加開提示不改變基準。</p><p>答對得 100 分，每次加開 5 根扣 2 分，最多 47 次，最後 5 根保留到揭曉。答錯 0 分。成績與進度儲存在這個瀏覽器。</p><p>紅跌綠升。MA10／20／200 為簡單移動平均線，RSI 為 21 期。SNLCSL 用 5.9 估算紅綠線，MACDG 顯示 DIF、DEA、柱狀差及生死訊號。指標連續計算，只顯示當刻已知部分。</p><p>全年 251 個交易日，扣除首日及兩個提早收市日，共 248 題。每輪不重複。</p>')}
function historyView(){let l=state.log;dialog('成績紀錄','<div class="line"></div>'+metrics(l)+'<p>總分 '+l.reduce((a,r)=>a+r.points,0)+'　·　無提示命中率 '+rate(l.filter(r=>!r.h))+'</p><p>'+names.map((n,i)=>'預測'+n+' '+rate(l.filter(r=>r.choice===i))).join('　')+'</p><button onclick="csv()" '+(!l.length?'disabled':'')+'>匯出 CSV</button><p>進度只保存在此瀏覽器。清除網站資料會移除紀錄。</p><table><tr><th>輪／題</th><th>提示</th><th>選擇</th><th>實際</th><th>分數</th></tr>'+l.slice().reverse().map(r=>'<tr><td>'+r.round+' / '+r.num+'</td><td>'+r.h*5+' 根</td><td>'+names[r.choice]+'</td><td class="'+colors[r.actual]+'">'+names[r.actual]+' '+pct(r.change)+'</td><td>'+r.points+'</td></tr>').join('')+'</table>'+(!l.length?'<p>完成第一題後，成績會在這裡顯示。</p>':''))}
function csv(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff輪,題,加開根數,選擇,實際,變幅,分數\n'+state.log.map(r=>[r.round,r.num,r.h*5,names[r.choice],names[r.actual],pct(r.change),r.points].join(',')).join('\n')],{type:'text/csv'}));a.download='SPX-training.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function tab(j){
 if(busy||j===2&&!state.done)return
 view=j;span=0;start=0;hover=-1
 $('tabs').innerHTML=['前一日','當日'+(state.done?'提示區':''),'完整走勢'].slice(0,state.done?3:2).map((s,k)=>'<button class="'+(j===k?'on':'')+'" onclick="tab('+k+')">'+s+'</button>').join('')
 $('tools').innerHTML=ma.map((c,k)=>'<button style="color:'+c+'" class="'+(lines[k]?'':'off')+'" onclick="lines['+k+']=!lines['+k+'];this.classList.toggle(\'off\');draw()">MA'+[10,20,200][k]+'</button>').join('')+'<span id="readout"></span>'
 draw()
}
const cv=$('chart'),ctx=cv.getContext('2d')
function bars(){return view===0?prev:today.slice(0,view===2?270:count())}
function zoom(n){const len=bars().length;span=n?Math.max(12,Math.min(len,Math.round((span||len)*(n>0?.58:1.72)))):len;start=len-span;hover=-1;draw()}
let hit
function draw(){
 if(busy||!today)return
 const all=bars(),n=span||all.length;bump()
 function bump(){start=Math.max(0,Math.min(start,all.length-n));$('pan').hidden=n===all.length;$('pan').max=all.length-n;$('pan').value=start}
 const b=all.slice(start,start+n),w=cv.clientWidth,h=cv.clientHeight,dpr=Math.min(devicePixelRatio||1,2),compact=w<610,l=12,r=w-67,width=r-l,x=i=>l+width*(i+.5)/n,now=hover>=0&&hover<n?hover:n-1,z=b[now],end=all.at(-1),col='#98a6bc',up='#42d7b0',dn='#ff718b',purple='#b8a2ff'
 cv.width=w*dpr;cv.height=h*dpr;ctx.scale(dpr,dpr)
 function stroke(a,b,c,d,color,weight=1){ctx.beginPath();ctx.moveTo(a,b);ctx.lineTo(c,d);ctx.strokeStyle=color;ctx.lineWidth=weight;ctx.stroke()}
 function label(t,X,Y,color=col,align='left',size=12){ctx.fillStyle=color;ctx.font='500 '+size+'px ui-monospace,Consolas,monospace';ctx.textAlign=align;ctx.fillText(t,X,Y)}
 function curve(k,y,c){ctx.beginPath();let pen=false;b.forEach((v,i)=>{if(v[k]==null){pen=false;return}if(pen)ctx.lineTo(x(i),y(v[k]));else ctx.moveTo(x(i),y(v[k]));pen=true});ctx.strokeStyle=c;ctx.lineWidth=1.45;ctx.stroke()}
 let base=view===0?all[0][0]:state.done&&view===2?ref():prev.at(-1)[3],delta=(end[3]/base-1)*100
 $('quote').innerHTML=end[3].toFixed(2)+' <small class="'+(delta>=0?'up':'dn')+'">'+pct(delta)+' '+(view===0?'較開市':view===2?'較 10:00':'較昨收')+'</small>'
 $('range').textContent=time(start)+' – '+time(start+n)+' ET · '+n+' 根'
 $('readout').textContent=time(start+now)+'  '+['開','高','低','收'].map((t,k)=>t+z[k].toFixed(2)).join(' ')
 const H=h-24,cuts=[0,H*.45,H*.62,H*.81,H],jumps=[1,2,5,10,15,30,60,90,120,180].find(k=>n/k<=width/55)||240
 for(let i=0;i<n;i++)if((start+i)%jumps===0){stroke(x(i),0,x(i),H,'#1c2432');label(time(i+start),x(i),h-6,col,i===0?'left':'center')}
 let max=Math.max(...b.map(v=>v[1])),min=Math.min(...b.map(v=>v[2]))
 lines.forEach((yes,k)=>{if(yes)b.forEach(v=>{if(v[4+k]!=null){max=Math.max(max,v[4+k]);min=Math.min(min,v[4+k])}})})
 const margin=Math.max(.5,(max-min)*.08),m=Math.max(.1,...b.flatMap(v=>v.slice(10,13).map(Math.abs)))*1.09
 function pane(idx,low,high,ticks){
 const t=cuts[idx]+25,bt=cuts[idx+1]-7,y=a=>bt-(bt-t)*(a-low)/(high-low)
 stroke(0,cuts[idx],w,cuts[idx],'#293140')
 ticks.forEach(a=>{stroke(l,y(a),r,y(a),'#252e3d');label(idx===0||idx===3?a.toFixed(2):a,r+6,y(a)+4)})
 return y}
 let py=pane(0,min-margin,max+margin,Array.from({length:5},(_,i)=>min+(max-min)*i/4))
 let ry=pane(1,0,100,[30,70]),sy=pane(2,0,100,[20,80]),my=pane(3,-m,m,[-m,0,m])
 label('MA',l,17);ma.forEach((c,k)=>{if(lines[k]){curve(4+k,py,c);label((compact?'':[10,20,200][k]+' ')+(z[4+k]?.toFixed(2)??'—'),l+30+k*(compact?71:106),17,c)}})
 label('RSI 21',l,cuts[1]+17);label(z[7].toFixed(2),l+62,cuts[1]+17,purple);curve(7,ry,purple)
 label('SNLCSL',l,cuts[2]+17);label('紅 '+z[8].toFixed(2),l+65,cuts[2]+17,dn);label('綠 '+z[9].toFixed(2),l+145,cuts[2]+17,up)
 curve(8,sy,dn);curve(9,sy,up)
 label('MACDG',l,cuts[3]+17);label('DIF '+z[10].toFixed(2),l+53,cuts[3]+17,'#6cb7ff');label('DEA '+z[11].toFixed(2),l+137,cuts[3]+17,ma[0]);label(z[13],l+220,cuts[3]+17,purple)
 let size=Math.max(1,Math.min(16,width/n*.67))
 b.forEach((v,i)=>{let c=v[3]>=v[0]?up:dn;stroke(x(i),py(v[1]),x(i),py(v[2]),c);ctx.fillStyle=c;ctx.fillRect(x(i)-size/2,py(Math.max(v[0],v[3])),size,Math.max(1,Math.abs(py(v[0])-py(v[3]))));ctx.fillStyle=v[12]>=0?'#238c78':'#a34359';ctx.fillRect(x(i)-size/2,my(0),size,my(v[12])-my(0))
 if(['生▲','生▲強','死▼','死▼危'].includes(v[13]))label(v[13][1],x(i),my(v[10])+(v[13][0]==='生'?10:-2),v[13][0]==='生'?up:dn,'center',10)})
 curve(10,my,'#6cb7ff');curve(11,my,ma[0])
 ctx.setLineDash([4,4])
 if(view===2||view===1&&state.h){let X=x(29.5-start);if(X>l&&X<r){stroke(X,23,X,H,purple);label('10:00',X+3,36,purple)}if(ref()>=min-margin&&ref()<=max+margin)stroke(l,py(ref()),r,py(ref()),purple)}
 if(hover>=0){stroke(x(now),22,x(now),H,'#afbad0');stroke(l,py(z[3]),r,py(z[3]),'#afbad0')}
 ctx.setLineDash([]);ctx.fillStyle=z[3]>=z[0]?up:dn;ctx.fillRect(r,py(z[3])-10,65,20);label(z[3].toFixed(2),r+32,py(z[3])+4,'#0a111b','center')
 hit={l,width,n}
}
cv.onpointermove=cv.onpointerdown=e=>{if(!hit)return;hover=Math.min(hit.n-1,Math.max(0,Math.floor((e.clientX-cv.getBoundingClientRect().left-hit.l)*hit.n/hit.width)));draw()}
cv.onpointerleave=()=>{hover=-1;draw()}
window.onresize=draw
load()

