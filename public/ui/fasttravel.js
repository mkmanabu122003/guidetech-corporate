window.fasttravel=function(host,lab,lang){
 const t=x=>x.split('|')[['ja','en','es'].indexOf(lang)],m=x=>x===null?'—':'£'+x.toLocaleString('en-GB',{maximumFractionDigits:2})
 const itinerary=(n,g)=>[n+'泊'+(n+1)+'日・'+g+'名',n+' nights · '+g+' adults',n+' noches · '+g+' adultos'][['ja','en','es'].indexOf(lang)]
 const base=lab.quick()
 const seed=()=>({n:6,g:2,h:0,markup:25})
 let values=seed()
 const route=t('リスボン → ポルト|Lisbon → Porto|Lisboa → Oporto')
 const duration=x=>[x+'泊',x+' nights',x+' noches'][['ja','en','es'].indexOf(lang)]
 const supplier=name=>name+' ('+(name==='Cais 04'?t('送迎|transfer|traslado'):name==='Ponte 06'?t('鉄道|rail|tren'):name.startsWith('EXP')?t('体験|tour|visita'):t('空室|rooms|plazas'))+')'
 const city=[t('リスボン|Lisbon|Lisboa'),t('ポルト|Porto|Oporto')]
 const dates=s=>s.calendar[0].date+' – '+s.calendar.at(-1).date
 const labels=[t('宿泊原価|Hotel cost|Coste hotelero'),t('合計原価|Total cost|Coste total'),t('粗利益|Gross profit|Beneficio bruto'),t('粗利率|Margin|Margen'),t('帰りの送迎|Return transfer|Traslado de vuelta')]
 const vals=s=>[m(s.roomNet),m(s.buy),m(s.gross),s.ratio===null?'—':s.ratio+'%',s.calendar.at(-1).date]
 const before=vals(base)
 host.classList.add('fasttravel')
 host.innerHTML='<div class="ft-main"><div class="ft-left"><div class="ft-scene">'+base.scene+'<div><small>PT-007 · 2027</small><strong>'+route+'</strong><span></span></div></div><div class="ft-dates"></div><button class="doit" type="button"></button></div><div class="ft-right" aria-live="polite" aria-atomic="true"></div></div><div class="ft-foot"><div class="ft-options"></div><div class="ft-links"><button type="button" data-ft="reset">↺ '+t('初期化|Reset|Reiniciar')+'</button><a href="#free" data-ft="details">'+t('見積もりを詳しく見る|Open full quote|Abrir presupuesto')+' →</a><a href="#free" data-ft="pdf">'+t('PDFの承認手順へ|Review for PDF|Revisar para PDF')+' →</a></div></div>'
 const el=k=>host.querySelector(k)
 const select=(key,label,list)=>'<label>'+label+'<select data-ft="'+key+'">'+list.map(([v,label])=>'<option value="'+v+'">'+label+'</option>').join('')+'</select></label>'
 el('.ft-options').innerHTML=[
 select('n',t('泊数|Nights|Noches'),[6,7,8,9].map(v=>[v,v===9?t('9（料金期限外）|9 (rate expired)|9 (sin tarifa)'):v])),
 select('g',t('大人|Adults|Adultos'),[[2,2],[3,3],[4,4]]),
 select('h',t('ホテル|Hotel|Hotel'),[[0,'Alba 01'],[1,'Vista 02']]),
 select('markup',t('上乗せ率|Markup|Recargo'),[10,15,20,25,30].map(x=>[x,x+'%']))].join('')
 const paint=initial=>{
  const {n,g}=values
  const s=initial?base:lab.quick(values,4)
  const amount=s.total, delta=amount===null?null:Math.round((amount-base.total)*100)/100
  host.querySelectorAll('select').forEach(node=>node.value=values[node.dataset.ft])
  el('.ft-scene span').textContent=dates(s)
  el('.ft-dates').innerHTML='<div class="ft-line">'+s.calendar.map((d,i)=>'<span title="'+d.date+'" class="'+(i===n?'end':i>=6?'extra':i>=3?'porto':'')+'">'+d.num+'</span>').join('')+'</div><div class="ft-tags"><span>'+city[0]+' '+duration(3)+'</span><span>'+city[1]+' '+duration(n-3)+'</span><span>'+t('出発|Out|Fin')+'</span></div><div class="ft-hotel">'+s.hotel+' · '+s.rooms+' '+t('室| '+(s.rooms===1?'room':'rooms')+'|'+(s.rooms===1?'habitación':'habitaciones'))+' · '+itinerary(n,g)+'</div>'
  el('.doit').textContent=n===6?t('＋ 1泊する|+ Add one night|+ Añadir una noche'):t('6泊に戻す|Back to 6 nights|Volver a 6 noches')
  const flags=s.issues.length?t('料金の有効期限外。見積金額は保留中です。|Outside the rate period. Total on hold.|Tarifa caducada. Importe pendiente.'):amount>4500?t('予算超過|Over budget|Fuera de presupuesto'):s.ratio<15?t('粗利率が15％未満です|Margin under 15%|Margen inferior al 15 %'):''
  el('.ft-right').innerHTML='<div class="ft-money"><div><small>'+t('当初の見積もり|Original quote|Presupuesto inicial')+'</small><b>'+m(base.total)+'</b><span>'+itinerary(6,2)+'</span></div><div class="ft-now"><small>'+t('現在の見積もり|New quote|Presupuesto actual')+'</small><b>'+m(amount)+'</b><span>'+(delta===null?t('保留|On hold|Pendiente'):delta===0?t('差額なし|No change|Sin cambios'):(delta>0?'+':'−')+m(Math.abs(delta)))+'</span></div></div><div class="ft-stats">'+vals(s).map((v,i)=>'<div><span>'+labels[i]+'</span><strong>'+(before[i]===v?v:'<s>'+before[i]+'</s> <em>'+v+'</em>')+'</strong></div>').join('')+'</div><div class="ft-status '+(s.pending.length||flags?'check':'')+'">'+(flags?flags+'<br>':'')+(s.pending.length?t('要再確認|Recheck|Revisar')+' ('+s.pending.length+') · '+s.pending.map(supplier).join(' / '):t('仕入先への再確認なし|No supplier changes|Sin cambios de proveedor'))+'</div>'
 }
 el('.doit').onclick=()=>{values.n=values.n===6?7:6;paint();window.track?.('demo_start');window.track?.('demo_complete')}
 el('.ft-options').onchange=e=>{values[e.target.dataset.ft]=+e.target.value;paint()}
 el('[data-ft=reset]').onclick=()=>{values=seed();paint()}
 el('[data-ft=details]').onclick=()=>lab.quick(values,4)
 el('[data-ft=pdf]').onclick=()=>lab.quick(values,lab.quick(values).pending.length?5:7)
 paint(true)
}
