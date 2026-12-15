(() => {
  'use strict'
  const el = document.getElementById('demo')
  if (!el) return
  const mode = Number(el.dataset.id)
  const lang = document.documentElement.lang.split('-')[0]
  const t = text => text.split('|')[['ja','en','es'].indexOf(lang)] || text.split('|')[0]
  const money = (n, code = 'GBP') => new Intl.NumberFormat(lang === 'es' ? 'es-ES' : 'en-GB', {
    style: 'currency', currency:code, maximumFractionDigits:n % 1 ? 2 : 0, minimumFractionDigits:n % 1 ? 2 : 0
  }).format(n)
  const l = (...xs) => xs.map(t)
  const badge = (text, warn=false) => '<span class="dt '+(warn?'warn':'')+'">'+text+'</span>'
  const hold = t('確認待ち|On hold|Pendiente')
  const ok = t('確認済み|Checked|Revisado')
  const confirm = t('承認する|Approve|Aprobar')
  const done = t('承認済み|Approved|Aprobado')
  const next = t('次へ|Next|Siguiente')
  const action = (id, name, disabled=false) => '<button class="da" type="button" data-act="'+id+'" '+(disabled?'disabled':'')+'>'+name+'</button>'
  const row = (a,b) => '<div class="dr"><span>'+a+'</span><b>'+b+'</b></div>'
  const choices = (items, key, val) => '<div class="dtabs">'+items.map((x,i)=>'<button type="button" data-'+key+'="'+i+'" aria-pressed="'+(i===val)+'">'+x+'</button>').join('')+'</div>'
  const pane = (heading, body) => '<div class="dp"><h3>'+heading+'</h3>'+body+'</div>'
  const layout = (a,b) => '<div class="dcols">'+a+b+'</div>'
  const notice = x => '<p class="dnote">'+x+'</p>'
  const invoice = t('請求書|Invoice|Factura')
  const order = t('注文書|Order|Pedido')
  const price = t('単価|Unit price|Precio unitario')
  const units = t('数量|Quantity|Unidades')
  const total = t('合計|Total|Total')
  const draft = t('下書き|Draft|Borrador')
  const review = t('人による確認|Manual review|Revisión manual')
  const numberInput = (name, value, min=1, max=9999, key='n') =>
    '<input aria-label="'+name+'" data-'+key+' type="number" required inputmode="numeric" min="'+min+'" max="'+max+'" value="'+value+'">'
  let started, s
  function init(){
    s = {index:0,step:0,approved:false,fixed:[],qty:[3,2,1,1,160,90,35,4]}
    started=false
  }

  const sourceNames = l('請求書|Invoice|Factura','見積 PDF|Quote PDF|Presupuesto PDF','注文書|Order|Pedido','メール|Email|Correo','Excel')
  const labels = [t('参照番号|Reference|Referencia'),units,price+' (GBP)',total+' (GBP)']
  const samples = [[104,4,30,120],[106,2,95,190],[105,3,15,45],[108,2,45,90],[109,5,22,110]]
  function docs(){
    const i=s.index
    const src=samples[i]
    const extracted=src.map((v,k)=>i===3 && k===1?'':i===0 && k===3?102:v)
    const type=['PDF','PDF','XML','EML','XLSX'][i]
    return choices(sourceNames,'pick',i)+layout(
      pane(t('原本|Source|Original'),'<div class="dsheet"><small>GT &nbsp; / &nbsp; '+type+'</small><strong>'+sourceNames[i]+'</strong>'+
        src.map((v,j)=>'<div data-pair="'+j+'" tabindex="0">'+row(labels[j],v)+'</div>').join('')+'</div>'+
        notice(t('原本と抽出結果を照合し、誤りを修正してください。|Check each field against the source and correct any errors.|Compara cada campo con el original y corrige los errores.'))+
        notice(t('登録済み番号|Registered references|Referencias registradas')+' · 105, 107')),
      pane(t('抽出結果の検証|Validate extraction|Validar extracción'),extracted.map((v,j)=>
        '<label class="dr" data-pair="'+j+'"><span>'+labels[j]+'</span>'+numberInput(labels[j],v,1,999999,'field')+'</label>').join('')+'<div data-output aria-live="polite"></div>'))
  }
  function docsOutput(){
    const inputs=[...el.querySelectorAll('[data-field]')]
    const [id,q,p,a]=inputs.map(x=>x.valueAsNumber)
    const duplicate=[105,107].includes(id)
    const missing=inputs.some(x=>!x.validity.valid)
    const mismatch=!missing && q*p!==a
    const diff=inputs.some((x,i)=>x.valueAsNumber!==samples[s.index][i])
    const error=missing?t('全項目に正の整数を入力|Enter a positive integer in every field|Indica números enteros positivos'):
      mismatch?t('金額不一致|Total mismatch|Importe incorrecto')+' · '+q+' × '+p+' = '+money(q*p):
      diff?t('原本と異なります|Differs from source|No coincide con el original'):
      duplicate?t('重複候補。新規登録は保留し、既存記録と照合してください。|Possible duplicate. Hold the entry and check the existing record.|Posible duplicado. Comprueba el registro antes de continuar.'):''
    return notice(badge(error||ok,!!error))+
      (s.approved?badge(done)+' '+action('csv',t('CSVを保存|Save CSV|Guardar CSV')):action('approve',confirm,!!error))+
      (duplicate?notice(t('別の原本に切り替えると、重複のない例を試せます。|Choose another source to try a unique reference.|Selecciona otro documento para probar una referencia única.')):'')
  }
  function workflow(){
    const names=l('通常|Routine|Normal','情報不足|Missing details|Faltan datos','重要|Priority|Prioritario','判断が必要|Decision|Decisión','エラー|Error|Error')
    const requests=l('商品の納期を教えてください。注文 203。|When will order 203 arrive?|¿Cuándo llegará el pedido 203?','配送先を変更したいです。|Can I change the delivery address?|Quiero cambiar la dirección de entrega.','注文 203 が届いていません。至急ご確認ください。|Order 203 is overdue. Please check urgently.|No ha llegado el pedido 203. Urge revisarlo.','開封済みの商品を返品したいです。注文 203。|Can I return an opened item from order 203?|¿Puedo devolver un artículo abierto del pedido 203?','注文 203 の状況を確認してください。|Please check order 203.|¿Podéis consultar el estado del pedido 203?')
    const routes=l('配送担当|Shipping|Envíos','受付担当|Intake|Recepción','優先対応窓口|Priority desk|Atención prioritaria','返品責任者|Returns manager|Responsable de devoluciones','システム担当|Technical support|Soporte técnico')
    const replies=l('発送予定は5月12日です。到着日は配送状況により変わります。|Dispatch is scheduled for 12 May. Arrival depends on the carrier.|El envío está previsto para el 12 de mayo. La entrega depende del transportista.','ご注文番号をお知らせいただけますか。|Could you confirm your order number?|¿Puedes indicarnos el número de pedido?','担当者が配送状況を優先して確認します。|Our team will prioritise your delivery check.|Revisaremos el estado del envío con prioridad.','返品条件を確認し、担当者がご連絡します。|A specialist will check the return terms and get back to you.|Revisaremos las condiciones de devolución y te contactaremos.','確認にお時間をいただいております。|We need more time to check your order.|Necesitamos más tiempo para consultar tu pedido.')
    const i=s.index
    const checks=l('注文 203 と一致|Order 203 matched|Pedido 203 localizado','番号なし。照合を保留|No order ID. Lookup paused.|Sin número. Consulta en espera.','注文 203 と一致。遅延|Order 203 matched. Late.|Pedido 203 localizado. Retraso.','返品条件を要審査|Check return policy|Revisar las condiciones','接続失敗。手動に切替|Connection failed. Switch to manual.|Error de conexión. Revisión manual.')[i]
    const path=[t('受付|Received|Recibido'),names[i],checks,routes[i],draft,review,t('記録のみ・未送信|Logged, never sent|Registrado sin envío')]
    return choices(names,'pick',i)+layout(
      pane(t('受信内容|Incoming enquiry|Consulta recibida'),'<blockquote>'+requests[i]+'</blockquote>'+
      (s.step>=4?'<h3>'+draft+'</h3><blockquote>'+replies[i]+'</blockquote>':'')+
      (s.step<6?action('advance',s.step===5?confirm:next+' →'):badge(done))),
      pane(t('処理経路|Selected route|Ruta elegida'),'<ol class="dflow">'+path.map((x,j)=>'<li class="'+(j<s.step?'past':j===s.step?'current':'')+'">'+x+'</li>').join('')+'</ol>'))
  }

  function recon(){
    const payment=t('入金|Payment|Cobro'), stock=t('在庫|Stock|Existencias')
    const types=l('重複注文|Duplicate order|Pedido duplicado','請求漏れ|Missing invoice|Falta factura','入金差額|Payment mismatch|Diferencia en el cobro','在庫不足|Stock shortage|Falta de existencias','商品コード欠損|Missing SKU|Falta referencia','未処理|Unprocessed|Sin procesar')
    const fixes=l('重複行を除外|Exclude second row|Excluir segunda fila','請求書案を作成|Draft invoice|Crear borrador de factura','差額の確認記録を作成|Flag balance for review|Registrar saldo pendiente','次回入荷分を仮割当|Reserve incoming stock|Asignar próxima entrada','商品台帳から復元|Restore from catalogue|Recuperar del catálogo','担当者を割り当てる|Assign for review|Asignar para revisión')
    const count=s.fixed.filter(Boolean).length,i=s.index,f=s.fixed[i]
    const idx=[210,211,212,213,214,215][i]
    const result=l('注文は1件のみ|Single order retained|Un único pedido','請求書案 £120|Draft invoice £120|Borrador de 120 £','残額 £20 は未入金|£20 still due|20 £ pendientes','次回入荷待ち 2点|2 units pending delivery|2 unidades pendientes','SKU A4|SKU A4|SKU A4','確認担当に引継ぎ|Assigned to reviewer|Asignado para revisión')[i]
    return layout(pane(t('照合結果|Reconciliation|Conciliación')+' · '+count+' / 6',types.map((x,j)=>'<button class="drecord" type="button" data-record="'+j+'" aria-pressed="'+(i===j)+'">#'+(210+j)+' &nbsp; '+x+'<b>'+(s.fixed[j]?'✓':'→')+'</b></button>').join('')),
      pane('#'+idx+' · '+types[i], row(order,'£120'+(i===0&&!f?' × 2':''))+
        row(invoice,i===1?(f?draft+' £120':'—'):'£120')+
        row(payment,i===2?'£100':'£120')+
        row(t('商品台帳|Product catalogue|Catálogo'),'A4 · 4 × £30')+
        row('SKU',i===4&&!f?'—':'A4')+
        row(stock,i===3?'2 / 4':'4 / 4')+
        notice(f?badge(result):badge(hold,true))+
        (f?action('undo',t('元に戻す|Undo|Deshacer')):action('fix',fixes[i]))))
  }
  const quoteLabels=l('宿泊数|Nights|Noches','人数|Guests|Personas','客室数|Rooms|Habitaciones','送迎回数|Transfers|Traslados','1室1泊|Room per night|Habitación por noche','送迎1回|Per transfer|Por traslado','体験1名|Activity per person|Actividad por persona','有効な泊数|Nights covered|Noches cubiertas')
  function quote(){
    return layout(pane(t('旅行条件|Trip details|Condiciones'),'<div class="dgrid">'+quoteLabels.map((x,j)=>{
      const label=x+(j>=4&&j<=6?' (£)':'')
      return '<label>'+label+numberInput(label,s.qty[j],j===3||j===7?0:1,j<4||j===7?365:99999)+'</label>'
    }).join('')+notice(t('有効な泊数を減らして、料金期限切れを試せます。|Reduce nights covered to test an expired rate.|Reduce las noches cubiertas para probar una tarifa caducada.'))),
      pane(t('見積もり案|Quote draft|Borrador de presupuesto'),'<div data-output aria-live="polite"></div>'))
  }
  function quoteOutput(){
    const inputs=[...el.querySelectorAll('[data-n]')]
    if(inputs.some(x=>!x.validity.valid))return badge(t('入力範囲を確認してください|Check the input limits|Revisa los límites de los campos'),true)
    const [n,g,r,v,a,b,c,k]=inputs.map(x=>x.valueAsNumber)
    const sum=n*r*a+v*b+g*c
    const diff=sum-640
    return row('H01 · '+n+' × '+r+' × '+money(a),n>k?hold:money(n*r*a))+row('T01 · '+v+' × '+money(b),money(v*b))+row('A01 · '+g+' × '+money(c),money(g*c))+
      (n>k?notice(badge(t('追加の宿泊料金を要確認|Rate missing for extra nights|Falta tarifa para las noches adicionales'),true)):
        '<div class="dsum">'+row(total,money(sum))+'</div>'+row(t('当初の £640 との差額|Change from £640|Diferencia frente a 640 £'),(diff>0?'+':'')+money(diff))+
        notice(t('現地費用・空室は別途確認|Check availability and local charges separately.|Verifica disponibilidad y gastos locales por separado.'))+(s.approved?badge(done):action('approve',confirm)))
  }
  function suppliers(){
    const units=l('1室|Room|Habitación','1名|Person|Persona')
    const labels=l('空室あり|Available|Disponible','回答待ち|Awaiting reply|Sin respuesta','満室|Full|Completo')
    const expiry=l('有効|Valid|Vigente','期限切れ|Expired|Caducada')
    const refund=l('返金可|Refundable|Reembolsable','返金不可|Non-refundable|No reembolsable')
    const field=(name,items,val=0)=>'<label class="dr"><span>'+name+'</span><select>'+items.map((x,i)=>'<option value="'+i+'" '+(i===val?'selected':'')+'>'+x+'</option>').join('')+'</select></label>'
    return layout(pane(t('ホテル A|Hotel A|Hotel A'),row(price,'£160 / '+units[0])+
      row(t('空室|Availability|Disponibilidad'),labels[0])+row(t('期限|Validity|Vigencia'),expiry[0])+row(t('取消|Cancellation|Cancelación'),refund[0])+
      notice(t('1室2名・1泊で比較。税条件は同一と仮定。|Compare one night for two in one room. Same taxes assumed.|Una noche para dos personas en una habitación. Se asumen los mismos impuestos.'))+
      '<div data-output aria-live="polite"></div>'),
      pane(t('ホテル B|Hotel B|Hotel B'),row(price,numberInput(price,95))+
      field(t('通貨|Currency|Moneda'),['GBP','EUR','USD'])+
      field(t('単位|Unit|Unidad'),units,1)+field(t('空室|Availability|Disponibilidad'),labels,1)+
      field(t('期限|Validity|Vigencia'),expiry)+field(t('取消|Cancellation|Cancelación'),refund)))
  }
  function supplierOutput(){
    const [currency,perPerson,pending,expired,strict]=[...el.querySelectorAll('select')].map(x=>Number(x.value))
    const input=el.querySelector('[data-n]')
    const amount=input.valueAsNumber*(perPerson?2:1)
    if(!input.validity.valid)return badge(t('単価を確認|Check rate|Revisa la tarifa'),true)
    const reasons=[currency&&t('通貨不一致|Currency differs|Distinta moneda'),pending&&t('空室未確定|Availability not confirmed|Sin disponibilidad confirmada'),expired&&t('期限切れ|Expired rate|Tarifa caducada'),strict&&t('取消条件が異なります|Terms differ|Condiciones diferentes')].filter(Boolean)
    return row('B · '+input.value+' × '+(perPerson?2:1), money(amount,['GBP','EUR','USD'][currency]))+
      (reasons.length?notice(badge(hold,true)+' '+reasons.join(' / ')):row('B − A',money(amount-160))+(s.approved?badge(done):action('approve',confirm)))
  }
  function output(){
    const dest=el.querySelector('[data-output]')
    if(dest)dest.innerHTML=({1:docsOutput,4:quoteOutput,5:supplierOutput})[mode]()
  }
  function draw(){
    el.innerHTML='<div class="dbar"><span>0'+mode+' &nbsp; / &nbsp; '+t('架空データによる操作例|Simulation with fictional data|Simulación con datos ficticios')+'</span>'+action('reset',t('リセット|Reset|Reiniciar'))+'</div>'+
      [null,docs,workflow,recon,quote,suppliers][mode]()
    output()
  }
  function start(){if(!started){started=true;window.track?.('demo_start')}}
  const finish=()=>window.track?.('demo_complete')
  el.addEventListener('input',()=>{start();s.approved=false;output()})
  el.addEventListener('click',event=>{
    const btn=event.target.closest('button')
    if(!btn)return
    const {act,pick,record}=btn.dataset
    if(act==='reset'){init();draw();el.querySelector('button').focus();return}
    start()
    if(act==='approve'){s.approved=true;output();finish();return}
    if(act==='csv'){
      const csv=[['Ref','Qty','Price_GBP','Total_GBP'],samples[s.index]].map(r=>r.join(',')).join('\r\n')
      const a=document.createElement('a')
      a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}))
      a.download='sample.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000);return
    }
    if(pick!==undefined){s.index=Number(pick);s.step=0;s.approved=false}
    if(record!==undefined)s.index=Number(record)
    if(act==='advance'&&++s.step===6)finish()
    if(act==='fix'||act==='undo'){s.fixed[s.index]=act==='fix';if(act==='fix')finish()}
    draw()
    const ref=pick!==undefined?'[data-pick][aria-pressed=true]':mode===3?'[data-record][aria-pressed=true]':'[data-act=advance]'
    el.querySelector(ref)?.focus({preventScroll:true})
  })
  function pair(event){
    const key=event.target.closest('[data-pair]')?.dataset.pair
    el.querySelectorAll('[data-pair]').forEach(x=>x.classList.toggle('dmatch',key===x.dataset.pair))
  }
  if(mode===1){el.addEventListener('mouseover',pair);el.addEventListener('focusin',pair)}
  init();draw()
})()
