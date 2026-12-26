(() => {
  const lab=document.querySelector('.orderlab');
  const find=s=>lab.querySelector(s);
  const inbox=[
    ['青葉商店','注文 A101　ノートを20冊お願いします。'],
    ['湊文具','ペンを50本発注します。注文 A102'],
    ['日の出企画','注文 A103　封筒をお願いします。'],
    ['青葉商店','再送　注文 A101　ノートを20冊お願いします。'],
    ['白波書店','注文 A104　ファイルを12冊追加します。']
  ];
  const prices={ノート:300,ペン:120,封筒:40,ファイル:450};
  const normal=window.matchMedia('(prefers-reduced-motion: no-preference)');
  const money=n=>'¥'+n.toLocaleString('ja-JP');
  const actions=['process','review','download','again'];
  const show=(step,...visible)=>{
    lab.querySelectorAll('.labsteps b').forEach((b,i)=>b.classList.toggle('now',i===step));
    actions.forEach(name=>find('.'+name).hidden=!visible.includes(name));
  };
  const note=text=>find('.labnote').textContent=text;
  const rows=items=>find('.labrows').innerHTML=items.map(([name,msg,tag,cls])=>
    `<div class="mailrow"><b>${name}</b><span>${msg}</span><small class="${cls}">${tag}</small></div>`).join('');
  let orders=[];
  function reset(){
    show(0,'process');
    rows(inbox.map(([n,m],i)=>[n,m,'09:0'+(i+1),'time']));
    note('重複や数量の抜けをチェックして、台帳にまとめます。');
  }
  function render(){
    show(2,'download','again',...(orders.some(o=>!o.count)?['review']:[]));
    rows(orders.map(o=>[o.name,o.id+'　'+o.item+(o.count?' × '+o.count:''),o.count?money(o.count*o.price):'数量不明',o.count?'sum':'warn']));
    const done=orders.filter(o=>o.count);
    note('重複1通を除外　／　確定 '+done.length+'件　'+money(done.reduce((s,o)=>s+o.count*o.price,0))+'（税別）'+(done.length<4?'　残り1件は要確認':''));
  }
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,normal.matches?ms:0));
  find('.process').onclick=async()=>{
    show(1);note('注文番号・商品・数量を読み取り、単価表と照合中…');
    orders=[];
    const results=[];
    for(const [name,msg] of inbox){
      const id=msg.match(/A\d+/)[0], item=Object.keys(prices).find(key=>msg.includes(key));
      const count=Number(msg.match(/(\d+)[冊本枚]/)?.[1]||0);
      const dup=orders.some(o=>o.id===id);
      if(!dup) orders.push({id,item,name,count,price:prices[item]});
      results.push([name,id+'　'+item+(count?' × '+count:''),dup?'重複':count?'照合済':'要確認',dup||!count?'warn':'ok']);
      rows([...results,...inbox.slice(results.length).map(([n,m])=>[n,m,'待機','time'])]);
      await wait(280);
    }
    await wait(500);render();
    (find('.review')).focus({preventScroll:true});
  };
  find('.review').onclick=()=>{
    show(2,'again');
    find('.labrows').innerHTML=`<form class="countform"><b>A103　日の出企画 ／ 封筒</b><p>「封筒をお願いします。」</p><p>数量の記載がないため、発注元に確認した枚数を入力してください。</p><label>確認した数量（枚）<input type="number" min="1" max="9999" step="1" required value="100"></label><button>台帳に反映する</button></form>`;
    note('単価は1枚40円。実際の問い合わせは送信しません。');
    find('input').focus({preventScroll:true});
    find('form').onsubmit=e=>{
      e.preventDefault();
      orders.find(o=>!o.count).count=find('input').valueAsNumber;
      render();find('.download').focus({preventScroll:true});
    };
  };
  find('.download').onclick=()=>{
    const lines=[['注文番号','取引先','品名','数量','単価','税別金額','状態'],...orders.map(o=>[o.id,o.name,o.item,o.count||'',o.price,o.count?o.count*o.price:'',o.count?'確定':'要確認'])];
    const a=document.createElement('a');
    a.href=URL.createObjectURL(new Blob(['\uFEFF'+lines.map(row=>row.join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
    a.download='GuideTech-orders.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),3000);
  };
  find('.again').onclick=()=>{reset();find('.process').focus({preventScroll:true})};
  reset();
})();
