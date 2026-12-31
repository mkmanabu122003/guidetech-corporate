import {paths,advice} from './guides.mjs';
import {sections} from './sections.mjs';
import fs from 'node:fs';
import path from 'node:path';
import {articles1} from './articles1.mjs';
import {articles2} from './articles2.mjs';
import {services,works} from './offers.mjs';
import {demos} from './demos.mjs';
import {roi,estimate,pricing,terms} from './calculators.mjs';
const read=f=>fs.readFileSync(f,'utf8');
const tpl=n=>read('scripts/templates/'+n+'.html');
const write=(f,t)=>{fs.mkdirSync(path.dirname(f),{recursive:true});fs.writeFileSync(f,t.trim()+'\n')};
const pages=[],base='https://guidetech.jp', art='/assets/gt/', defaultCover=art+'cover-24.jpg';
const nav=[['/solutions/','課題から探す'],['/service/','サービス'],['/works/','実践記録'],['/pricing/','料金'],['/column/','コラム'],['/profile/','運営者情報']];
const links=arr=>arr.map(([url,t])=>'<a href="'+url+'">'+t+'</a>').join('\n');
const header=tpl('header').replace('{{nav}}',links(nav));
const footer=`<footer class="end"><div class="container"><div><a href="/" class="word">GuideTech</a><p>集客・営業・業務改善を支えるAIとシステム開発</p></div><nav aria-label="サイトマップ">${links([...nav,['/industry/','業界別のご提案'],['/demo/','体験デモ'],['/tools/','無料ツール'],['/flow/','ご依頼の流れ'],['/faq/','よくある質問'],['/contact','お問い合わせ'],['/privacy/','個人情報の取り扱い'],['/japan-partner/','Japan Partner']])}</nav><small>© GuideTech</small></div></footer>`;
const attr=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const btn=(u,t)=>`<a class="go" href="${u}">${t} <span aria-hidden="true">↗</span></a>`;
const tag=t=>`<div class="cap">${t}</div>`;
const section=(id,label,title,body,style='')=>`<section id="${id}" class="band ${style}"><div class="container">${tag(label)}<h2 class="section-title">${title}</h2>${body}</div></section>`;
const img=(n,alt='')=>`<img src="${art}task-${n}.webp" width="414" height="414" loading="lazy" alt="${alt}">`;
const contact=(topic='')=>section('contact','CONTACT','今、事業で変えたいことは何ですか？','<p>集客を増やしたい、営業を続けたい、作業を減らしたい。いまの状況から開発者と一緒に整理できます。</p>'+btn('/contact'+(topic?'?topic='+topic:''),'事業の課題を相談する'),'night');
const schemaOwner={'@type':'Organization',name:'GuideTech',url:base+'/',description:'個人事業の屋号 GuideTech'};
function page(url,{title,desc,body},label,opts={}){
 const home=url==='/', canonical=base+url;
 const photo=base+(opts.pic||defaultCover);
 const dest=url.endsWith('/')?url.slice(1)+'index.html':url.slice(1)+'.html';
 const data={'@type':opts.type||'WebPage',url:canonical,name:title,description:desc,image:photo};
 if(opts.type==='Article')Object.assign(data,{headline:title,author:schemaOwner,publisher:schemaOwner});
 if(opts.type==='Service')data.provider=schemaOwner;
 const graph=[data];
 if(!home) graph.push({'@type':'BreadcrumbList',itemListElement:[['ホーム',base+'/'],...(opts.parent?[opts.parent]:[]),[title,canonical]].map(([name,item],i)=>({'@type':'ListItem',position:i+1,name,item}))});
 if(home)graph.push(schemaOwner);
 const head=`<!doctype html>
<html lang="ja"><head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} | GuideTech ガイドテック</title>
<meta name="description" content="${attr(desc)}">
${opts.hide?'<meta name="robots" content="noindex">':''}
<link rel="canonical" href="${canonical}">
<meta property="og:type" content="${opts.type==='Article'?'article':'website'}">
<meta property="og:title" content="${attr(title)} | GuideTech">
<meta property="og:description" content="${attr(desc)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${photo}">
<meta name="twitter:card" content="summary_large_image">
<script type="application/ld+json">${JSON.stringify({'@context':'https://schema.org','@graph':graph})}</script>
<link rel="stylesheet" href="${art}site.css">
<link rel="stylesheet" href="${art}studio.css">
<link rel="stylesheet" href="/assets/gt/desk.css">${home?'\n<link rel="stylesheet" href="/assets/gt/showroom.css">':''}
<script defer src="${art}app.js"></script>
<link rel="stylesheet" href="/assets/gt/strategy.css">
<link rel="stylesheet" href="/assets/gt/results.css">
</head>`;
 const intro=`<div class="intro"><div class="container"><nav aria-label="パンくず"><a href="/">ホーム</a> ／ ${opts.parent?'<a href="'+opts.parent[1].slice(base.length)+'">'+opts.parent[0]+'</a> ／ ':''}${label}</nav>
 <div class="intro-line"><div>${tag(label)}<h1>${title}</h1><p>${desc}</p></div>${opts.visual||''}</div></div></div>`;
 write(dest,head+'\n<body>'+header+'<main id="top">'+(home?body:intro+'<div class="detail">'+body+'</div>'+(opts.noCTA?'':contact(opts.topic)))+'</main>'+footer+'</body></html>');
 pages.push({url,title,hide:!!opts.hide});
}
const num=i=>String(i+1).padStart(2,'0');
const svc=s=>'/service/'+s+'/';
const post=a=>'/column/'+a.slug+'/';
const cases=w=>'/works/'+w.slug+'/';
const columns=[...articles1,...articles2,...JSON.parse(read('scripts/archive.json'))];
const group=a=>paths.find(([,ids])=>ids.includes(columns.indexOf(a)))[0];
const highlight=(url,title,desc,id='')=>`<a ${id?'id="'+id+'"':''} class="row" href="${url}"><div><strong>${title}</strong><p>${desc}</p></div><span aria-hidden="true">↗</span></a>`;

const caseList=(count=6)=>works.slice(0,count).map((w,i)=>highlight(cases(w),w.title,w.desc,'case'+[3,0,5,4,1,2][i])).join('');
const steps=[['業務を聞く','今の手順と、どこで何分かかるかを確認します。実データを送らず、例を一つお知らせください。'],['範囲と見積もりを決める','自動化する部分、人が確認する部分、納品物、費用、検収条件を整理してから契約します。'],['試作を確かめる','架空の入力例で画面や動きを試し、例外処理やエラー時の手順を調整します。'],['納品と引き継ぎ','合意した条件で動作を確認し、操作方法とアカウント管理を引き継ぎます。保守は必要な範囲で別途ご相談ください。']];
const sequence=list=>'<ol class="sequence">'+list.map(([a,b],i)=>`<li><b>${num(i)}</b><h3>${a}</h3><p>${b}</p></li>`).join('')+'</ol>';
const faq=[['掲載している数字はどの事業のものですか？','実践記録は運営者自身の事業での結果です。検索実績は月次集計、制作時間や自動化率は運営者による目安です。海外取引は外部手配費用を含む案件総額で、開発料金や利益とは異なります。'],['集客や営業の相談もできますか？','はい。検索記事から相談に進むまでの経路や、提案を作成して返信を管理する手順を整理します。既存の営業資料や顧客リストを初回に送る必要はありません。'],['小さな作業一つでも相談できますか？','はい。たとえばExcelの集計や、フォームから帳票への転記など、一つの作業を起点にご相談ください。'],['生成AIを使う必要がありますか？','決まった計算や転記なら通常のプログラムが適しています。文章の分類や下書きなど、AIが役立つ工程だけに絞って検討します。'],['費用は何で決まりますか？','対象の業務数、連携先、権限設定、例外の種類、テスト範囲で変わります。開発費と月々の外部サービス利用料は分けて確認します。'],['顧客情報を渡さずに相談できますか？','はい。名前や金額を置き換えた入力例と、欲しい出力の形がわかれば検討できます。パスワードやAPIキーは送らないでください。'],['納品後に機能を追加できますか？','現在の仕様と変更したい点を確認し、追加作業の範囲と費用をお伝えします。']];
const answers=faq.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('');
const profile='GuideTechは、AIとシステム開発で集客・営業・業務改善を支援する個人事業の屋号です。ご相談を受けたエンジニアが、設計から実装まで担当します。';
const personal='自分で事業を立ち上げ、検索からの集客や新規営業に取り組んできました。作ったものが問い合わせや受注にどうつながるのか。導入後、担当者の手間がどれだけ減るのか。開発に入る前に、まずその確かめ方を一緒に決めます。';
const orderDemo=featureOrder();
function featureOrder(){
 return {title:'注文メール120通から受注台帳を作成',desc:'注文を一括で照合し、重複や単価の違いを検出。要確認の注文を修正して、商品別の集計表と処理履歴をExcelに保存できます。',body:tpl('orders')+'<h2>実際の業務では</h2><p>このデモは決まった書式を読み取る仕組みです。実際の開発では、取引先ごとの注文書や価格表に合わせて、メール受信から台帳への登録までをつなぎます。自由記述が多い場合はAIで候補を抽出し、不明点だけ担当者が確認できるようにします。</p>'+btn('/tools/roi-calculator/','削減できる時間を試算する')};
}
const allDemos={orders:orderDemo,...demos};
const demoArt={orders:4,invoice:5,'data-converter':6,workflow:0};
const demosList=Object.entries(allDemos).map(([slug,d])=>
  `<a class="row demo-row" href="/demo/${slug}/">${img(demoArt[slug])}<div><strong>${d.title}</strong><p>${d.desc}</p></div><span aria-hidden="true">↗</span></a>`
).join('');
const toolsList=highlight('/tools/roi-calculator/',roi.title,roi.desc)+highlight('/tools/estimate/',estimate.title,estimate.desc);
const feature=(t,desc,body)=>({title:t,desc,body});
const blocks=sections({page,btn,highlight,section,sequence,img,base,feature,readMore:a=>highlight(post(a),a.title,a.desc),columns,caseList});

page('/profile/',feature('運営者情報',profile,`<h2>開発者からのメッセージ</h2><p>${personal}</p><p>自社では、検索データを使った多言語の記事制作や、海外企業への提案、問い合わせへの自動返信、見積もり作成にAIを活用してきました。企画の承認や取引条件の調整を自分で担った経験から、どこを人が判断するかを設計の段階で決めています。</p><h2>事業運営の実践記録</h2>${blocks.operations}${blocks.featured([1,0])}<h2>事業概要</h2><table><tbody><tr><th>屋号</th><td>GuideTech（ガイドテック）</td></tr><tr><th>事業形態</th><td>個人事業</td></tr><tr><th>主な業務</th><td>SEO・集客支援、営業支援、AI導入・業務自動化、Webシステム開発</td></tr><tr><th>技術領域</th><td>JavaScript、ExcelJS、Notion API、生成AI、Webアプリ開発</td></tr></tbody></table><h2>情報の取り扱い</h2><p>初回は架空のデータで手順を確認します。業務データが必要になる場合は、利用目的、保管場所、アクセス権限、削除時期を相談して決めます。</p>${btn('/works/','実践記録と開発事例を見る')}`),'PROFILE',{visual:img(2)});
page('/flow/',feature('ご依頼の流れ','集客目標や業務の悩みを聞き、試す範囲と成果の確かめ方を決めます。',sequence(steps)+btn('/pricing/','費用の目安')),'FLOW');
page('/faq/',feature('よくある質問','ご依頼の範囲、見積もり、情報管理についてお答えします。',answers),'FAQ');
page('/demo/',feature('自動化を体験する','架空のデータで試せる4つのデモです。入力した内容はブラウザの中だけで処理します。',demosList),'DEMO');
for(const [slug,d] of Object.entries(allDemos)) page('/demo/'+slug+'/',{...d,body:d.body+btn('/contact?topic=automation','自社の業務に合わせて開発を相談する')+btn('/demo/','ほかのデモ')},'DEMO',{pic:slug==='orders'?art+'cover-25.jpg':undefined,noCTA:true,parent:['体験デモ',base+'/demo/']});
page('/pricing/',pricing,'PRICING',{hide:!terms.approved});
page('/tools/',feature('無料ツール','作業時間の削減効果と開発費を、条件を変えながら試算できます。',toolsList),'TOOLS');
page('/tools/estimate/',estimate,'ESTIMATE',{hide:!terms.approved});
page('/tools/roi-calculator/',roi,'ROI');
page('/contact',feature('事業の課題を相談する','集客・営業・業務改善でお困りのことをお聞かせください。機密情報の記載はお控えください。＊は必須項目です。',tpl('contact')+'<script defer src="/assets/gt/example.js"></script><script defer src="/assets/gt/calc.js"></script>'),'CONTACT',{noCTA:true});
page('/thanks',feature('お問い合わせを受け付けました','内容を確認し、ご入力いただいたメールアドレスに返信します。',btn('/','ホームへ戻る')),'THANK YOU',{noCTA:true,hide:true});
page('/privacy/',feature('個人情報の取り扱い','GuideTechでのご相談内容とサイトの利用状況の取り扱いについてご案内します。',tpl('privacy')),'PRIVACY');
page('/404',feature('ページが見つかりません','URLが変わったか、ページが移動した可能性があります。',btn('/','ホームへ戻る')+btn('/service/','サービス一覧')),'404',{noCTA:true,hide:true});
const readMore=(a)=>highlight(post(a),a.title,a.desc);
for(const [i,s] of services.entries()){
 const related=columns.filter(a=>a.service===s.slug).slice(0,2);
 page(svc(s.slug),{...s,body:s.body+btn('/pricing/','費用と期間')+btn('/flow/','ご依頼の流れ')+'<h2>自社での実践記録</h2>'+(i<2?blocks.operations:'')+blocks.featured([[3],[0],[1],[2]][i])+'<h2>関連するコラム</h2>'+related.map(readMore).join('')},['AI','SERVICE 03','SERVICE 04','ADVISORY'][i],{visual:img(i),pic:art+'cover-'+(26+i)+'.jpg',type:'Service',topic:s.slug,parent:['サービス',base+'/service/']});
}
for(const [i,w] of works.entries()){
 const topic=['automation','ai','automation','automation','ai','development'][i];
 const example=[0,9,10,13,15,12][i];
 const diagram=[['フォーム入力','金額計算','Excel出力'],['条件指定','候補を整理','提案文案'],['構成を定義','API連携','管理表作成'],['定期確認','差分を抽出','通知'],['テーマ選定','文案生成','定期投稿'],['宛先の整理','文面の調整','履歴管理']][i];
 page(cases(w),{...w,body:'<div class="mapline">'+diagram.map(v=>'<b>'+v+'</b>').join('')+'</div>'+w.body+'<h2>あわせて読みたい</h2>'+readMore(columns[i===0?8:example])+btn('/works/','事例一覧に戻る')},'CASE '+num(i),{topic,parent:['実践記録と開発事例',base+'/works/']});
}
const legacy=[['/service/media/','情報発信の効率化','記事の編集手順を整理し、原稿準備や公開後の確認を効率化したい方へ。','editorial']];
for(const [url,title,desc,key] of legacy)page(url,feature(title,desc,readMore(columns.find(a=>a.slug===key))+btn(svc('seo'),'SEO支援について見る')),'GUIDE');
const reviews=new Set([]); // Add owner-reviewed slugs here to enable indexing.
const cards=(list)=>'<div class="reading">'+list.map(a=>{
 const i=columns.indexOf(a);
 return `<a class="journal" href="${post(a)}"><img class="coverart" src="/assets/gt/cover-${i}.jpg" width="1200" height="630" alt="" loading="lazy"><small>${group(a)}</small><h3>${a.title}</h3></a>`;
}).join('')+'</div>';
const indexLinks='<nav class="readnav">'+paths.map(([title],i)=>'<a href="#reading'+i+'">'+title+'</a>').join('')+'</nav>';
page('/column/',feature('コラム','集客を増やすための準備から、AIと人の役割分担、外注費の見極め方まで。いま知りたいテーマから探せます。',indexLinks+'<h2>自社の取り組みを数字で読む</h2>'+blocks.featured([1,0])+paths.map(([title,ids],i)=>'<h2 id="reading'+i+'">'+title+'</h2>'+cards(ids.map(id=>columns[id]))).join('')+btn('/works/','実践記録も読む')),'COLUMN');
for(const [i,a] of columns.entries()){
 const draft=i<20&&!reviews.has(a.slug);
 const related=columns.filter(b=>b!==a&&group(a)===group(b)).slice(0,2);
 const [title,detail,target,caption]=advice[i];
 const topic=[21,22,23].includes(i)?'seo':i===9?'sales':a.service;
 const toc=[];
 const body=a.body.replace(/<h2>(.*?)<\/h2>/g,(_,t)=>{
    const id='part'+toc.length;
    toc.push('<a href="#'+id+'">'+t+'</a>');
    return '<h2 id="'+id+'">'+t+'</h2>';
 });
 const article='<article>'+(draft?'<small class="draft">プレビュー用原稿・公開前確認中</small>':'')+'<nav class="contents"><b>この記事の内容</b>'+toc.join('')+'</nav>'+body+'<aside class="takeaway"><small>開発者の視点</small><strong>'+title+'</strong><p>'+detail+'</p><a href="'+target+'">'+caption+'　→</a></aside><p>執筆　GuideTech</p>'+btn(svc(topic),'関連サービスを見る')+'</article>';
 page(post(a),{...a,body:article+'<h2>同じテーマの記事</h2>'+related.map(readMore).join('')},group(a),{type:'Article',pic:art+'cover-'+i+'.jpg',hide:draft,topic,parent:['コラム',base+'/column/']});
}
const home=tpl('hero')+'<script type="application/json" id="plans">'+JSON.stringify(terms.projects)+'</script>'+
blocks.results+
section('logs','PROJECT LOG','集客から顧客対応まで、AIの活用記録',blocks.logs+btn('/works/','開発事例も見る'))+
section('issues','SOLUTIONS','何を変えたいですか？',blocks.issues,'mist')+
section('service','SERVICES','集客から、受注後の業務まで',blocks.services+btn('/service/','サービス一覧'))+
section('industry','INDUSTRIES','業界ごとの改善例',blocks.industry,'mist')+
section('diagnosis','AUTOMATION PLANNER','日々の業務を、どこまで自動化できる？',tpl('diagnosis'))+
section('demo','INTERACTIVE DEMOS','業務に合わせてデモを試す',demosList+btn('/demo/orders/','120通の受注処理を試す'))+
section('pricing','PRICING','予算と効果を考える','<p>営業・集客の仕組みづくりは30万円から、Webアプリ開発は50万円からを想定しています。プレビュー用の仮料金です。</p>'+toolsList+btn('/pricing/','料金と期間の目安を見る'),'mist')+
section('insights','COLUMN','事業に活かす実践ガイド',cards([columns[23],columns[9],columns[3]])+btn('/column/','コラム一覧へ'))+
section('profile','ABOUT','事業を運営するエンジニアが担当します','<p>'+personal+'</p>'+btn('/profile/','GuideTechについて')+btn('/flow/','相談から納品まで'),'mist')+
section('faq','FAQ','よくある質問',answers)+contact();
page('/',feature('集客・営業・業務改善を支えるAI導入とシステム開発','観光・EC・中小企業の集客と営業、日々の業務効率化をサポート。事業運営を経験したエンジニアが、相談から開発まで担当します。',home),'');
write('scripts/pages.json',JSON.stringify(pages,null,2));
console.log(pages.length+' Japanese pages');
