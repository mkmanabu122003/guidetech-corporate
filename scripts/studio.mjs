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
const nav=[['/service/','サービス'],['/works/','開発事例'],['/pricing/','料金'],['/demo/','デモ'],['/column/','コラム'],['/profile/','運営者情報']];
const links=arr=>arr.map(([url,t])=>'<a href="'+url+'">'+t+'</a>').join('\n');
const header=tpl('header').replace('{{nav}}',links(nav));
const footer=`<footer class="end"><div class="container"><div><a href="/" class="word">GuideTech</a><p>AI導入と業務自動化の開発パートナー</p></div><nav aria-label="サイトマップ">${links([...nav,['/tools/','無料ツール'],['/flow/','ご依頼の流れ'],['/faq/','よくある質問'],['/contact','お問い合わせ'],['/privacy/','個人情報の取り扱い'],['/japan-partner/','Japan Partner']])}</nav><small>© GuideTech</small></div></footer>`;
const attr=s=>s.replaceAll('&','&amp;').replaceAll('"','&quot;').replaceAll('<','&lt;');
const btn=(u,t)=>`<a class="go" href="${u}">${t} <span aria-hidden="true">↗</span></a>`;
const tag=t=>`<div class="cap">${t}</div>`;
const section=(id,label,title,body,style='')=>`<section id="${id}" class="band ${style}"><div class="container">${tag(label)}<h2 class="section-title">${title}</h2>${body}</div></section>`;
const img=(n,alt='')=>`<img src="${art}task-${n}.webp" width="414" height="414" loading="lazy" alt="${alt}">`;
const contact=(topic='')=>section('contact','CONTACT','どの作業に、時間がかかっていますか？','<p>普段使っているツールと、手間に感じることを教えてください。開発者が直接お答えします。</p>'+btn('/contact'+(topic?'?topic='+topic:''),'業務自動化を相談する'),'night');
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
const topics=['AI導入','業務自動化','システム開発','IT顧問'];
const group=a=>topics[services.findIndex(s=>s.slug===a.service)];
const highlight=(url,title,desc,id='')=>`<a ${id?'id="'+id+'"':''} class="row" href="${url}"><div><strong>${title}</strong><p>${desc}</p></div><span aria-hidden="true">↗</span></a>`;
const svcList='<div class="offerings">'+services.map((s,i)=>`<a class="offer" href="${svc(s.slug)}">${img(i)}<div><small>0${i+1}　/　${['AI SOLUTIONS','AUTOMATION','DEVELOPMENT','CONSULTING'][i]}</small><h3>${s.title}</h3><p>${s.desc}</p><b>詳しく見る　→</b></div></a>`).join('')+'</div>';
const caseList=(count=6)=>works.slice(0,count).map((w,i)=>highlight(cases(w),w.title,w.desc,'case'+[3,0,5,4,1,2][i])).join('');
const steps=[['業務を聞く','今の手順と、どこで何分かかるかを確認します。実データを送らず、例を一つお知らせください。'],['範囲と見積もりを決める','自動化する部分、人が確認する部分、納品物、費用、検収条件を整理してから契約します。'],['試作を確かめる','架空の入力例で画面や動きを試し、例外処理やエラー時の手順を調整します。'],['納品と引き継ぎ','合意した条件で動作を確認し、操作方法とアカウント管理を引き継ぎます。保守は必要な範囲で別途ご相談ください。']];
const sequence=list=>'<ol class="sequence">'+list.map(([a,b],i)=>`<li><b>${num(i)}</b><h3>${a}</h3><p>${b}</p></li>`).join('')+'</ol>';
const faq=[['小さな作業一つでも相談できますか？','はい。たとえばExcelの集計や、フォームから帳票への転記など、一つの作業を起点にご相談ください。'],['生成AIを使う必要がありますか？','決まった計算や転記なら通常のプログラムが適しています。文章の分類や下書きなど、AIが役立つ工程だけに絞って検討します。'],['費用は何で決まりますか？','対象の業務数、連携先、権限設定、例外の種類、テスト範囲で変わります。開発費と月々の外部サービス利用料は分けて確認します。'],['顧客情報を渡さずに相談できますか？','はい。名前や金額を置き換えた入力例と、欲しい出力の形がわかれば検討できます。パスワードやAPIキーは送らないでください。'],['納品後に機能を追加できますか？','現在の仕様と変更したい点を確認し、追加作業の範囲と費用をお伝えします。']];
const answers=faq.map(([q,a])=>`<details><summary>${q}</summary><p>${a}</p></details>`).join('');
const profile='GuideTech（ガイドテック）は、AI導入と業務自動化を支援する個人事業の屋号です。ご相談を受けた開発者が、設計から実装、引き継ぎまで担当します。';
const personal='同じ数字を何度も入力する。更新の有無を確かめるために、毎朝いくつものページを開く。そんな小さな負担を減らして、判断や対話に使える時間を取り戻すことを大切にしています。';
const orderDemo=featureOrder();
function featureOrder(){
 return {title:'注文メールから受注台帳を作成',desc:'架空のメール5通を一括処理し、重複を除外。数量の抜けを確認し、完成した台帳をCSVで保存できます。',body:tpl('orders')+'<h2>どこまで自動化できる？</h2><p>このデモは、注文番号と商品名をルールで読み取り、単価表から金額を計算します。再送メールは注文番号で見分け、数量がない注文は保留します。架空のデータだけをブラウザ内で処理し、外部への送信やAIへの接続はありません。</p><p>実際の開発では、お使いの受注メールやExcelの書式に合わせます。文章が不規則な場合はAIで候補を抽出し、金額や例外を担当者が確認する仕組みも検討できます。</p>'+btn('/tools/roi-calculator/','削減できる時間を試算する')};
}
const allDemos={orders:orderDemo,...demos};
const demoArt={orders:4,invoice:5,'data-converter':6,workflow:0};
const demosList=Object.entries(allDemos).map(([slug,d])=>
  `<a class="row demo-row" href="/demo/${slug}/">${img(demoArt[slug])}<div><strong>${d.title}</strong><p>${d.desc}</p></div><span aria-hidden="true">↗</span></a>`
).join('');
const toolsList=highlight('/tools/roi-calculator/',roi.title,roi.desc)+highlight('/tools/estimate/',estimate.title,estimate.desc);
const feature=(t,desc,body)=>({title:t,desc,body});
page('/service/',feature('サービス','一つの作業から、複数のツールをまたぐ仕組みまで。改善したい業務に合わせてご相談ください。',svcList),'SERVICES');
page('/works/',feature('開発事例','営業、広報、事務で繰り返す作業をどう変えたか。これまでに開発したツールの構成と運用方法を紹介します。',caseList()),'WORKS');
page('/profile/',feature('運営者情報',profile,`<h2>開発者からのメッセージ</h2><p>${personal}</p><p>たとえば請求書を作るなら、転記と金額の計算はプログラムに任せ、契約条件や例外の判断は担当者が行う。そうした役割分担まで一緒に考えます。</p><h2>事業概要</h2><table><tbody><tr><th>屋号</th><td>GuideTech（ガイドテック）</td></tr><tr><th>事業形態</th><td>個人事業</td></tr><tr><th>主な業務</th><td>AI導入支援、業務自動化、システム開発</td></tr><tr><th>技術領域</th><td>JavaScript、ExcelJS、Notion API、生成AI、Webアプリ開発</td></tr></tbody></table><h2>情報の取り扱い</h2><p>初回は架空のデータで手順を確認します。業務データが必要になる場合は、利用目的、保管場所、アクセス権限、削除時期を相談して決めます。</p>${btn('/works/','開発事例を見る')}`),'PROFILE',{visual:img(2)});
page('/flow/',feature('ご依頼の流れ','最初のご相談には、普段使うツールと、負担を感じる作業を一つお知らせください。',sequence(steps)+btn('/pricing/','費用の目安')),'FLOW');
page('/faq/',feature('よくある質問','ご依頼の範囲、見積もり、情報管理についてお答えします。',answers),'FAQ');
page('/demo/',feature('自動化を体験する','架空のデータで試せる4つのデモです。入力した内容はブラウザの中だけで処理します。',demosList),'DEMO');
for(const [slug,d] of Object.entries(allDemos)) page('/demo/'+slug+'/',{...d,body:d.body+btn('/contact?topic=automation','自社の業務に合わせて開発を相談する')+btn('/demo/','ほかのデモ')},'DEMO',{pic:slug==='orders'?art+'cover-25.jpg':undefined,noCTA:true,parent:['体験デモ',base+'/demo/']});
page('/pricing/',pricing,'PRICING',{hide:!terms.approved});
page('/tools/',feature('無料ツール','作業時間の削減効果と開発費を、条件を変えながら試算できます。',toolsList),'TOOLS');
page('/tools/estimate/',estimate,'ESTIMATE',{hide:!terms.approved});
page('/tools/roi-calculator/',roi,'ROI');
page('/contact',feature('業務自動化を相談する','普段使っているツールと、手作業が多い工程をお聞かせください。機密情報の記載はお控えください。＊は必須項目です。',tpl('contact')+'<script defer src="/assets/gt/calc.js"></script>'),'CONTACT',{noCTA:true});
page('/thanks',feature('お問い合わせを受け付けました','内容を確認し、ご入力いただいたメールアドレスに返信します。',btn('/','ホームへ戻る')),'THANK YOU',{noCTA:true,hide:true});
page('/privacy/',feature('個人情報の取り扱い','GuideTechでのご相談内容とサイトの利用状況の取り扱いについてご案内します。',tpl('privacy')),'PRIVACY');
page('/404',feature('ページが見つかりません','URLが変わったか、ページが移動した可能性があります。',btn('/','ホームへ戻る')+btn('/service/','サービス一覧')),'404',{noCTA:true,hide:true});
const readMore=(a)=>highlight(post(a),a.title,a.desc);
for(const [i,s] of services.entries()){
 const related=columns.filter(a=>a.service===s.slug).slice(0,2);
 page(svc(s.slug),{...s,body:s.body+btn('/pricing/','費用と期間')+btn('/flow/','ご依頼の流れ')+'<h2>関連するコラム</h2>'+related.map(readMore).join('')},'SERVICE '+num(i),{visual:img(i),pic:art+'cover-'+(26+i)+'.jpg',type:'Service',topic:s.slug,parent:['サービス',base+'/service/']});
}
for(const [i,w] of works.entries()){
 const topic=['automation','ai','automation','automation','ai','development'][i];
 const example=[0,9,10,13,15,12][i];
 const diagram=[['フォーム入力','金額計算','Excel出力'],['条件指定','候補を整理','提案文案'],['構成を定義','API連携','管理表作成'],['定期確認','差分を抽出','通知'],['テーマ選定','文案生成','定期投稿'],['宛先の整理','文面の調整','履歴管理']][i];
 page(cases(w),{...w,body:'<div class="mapline">'+diagram.map(v=>'<b>'+v+'</b>').join('')+'</div>'+w.body+'<h2>あわせて読みたい</h2>'+readMore(columns[i===0?8:example])+btn('/works/','事例一覧に戻る')},'CASE '+num(i),{topic,parent:['開発事例',base+'/works/']});
}
const legacy=[['/service/seo/','検索流入と業務改善','検索からの問い合わせを記録し、集計や振り分けを効率化するためのご案内です。','seo-leads'],['/service/media/','情報発信の効率化','記事の編集手順を整理し、原稿準備や公開後の確認を効率化したい方へ。','editorial']];
for(const [url,title,desc,key] of legacy)page(url,feature(title,desc,readMore(columns.find(a=>a.slug===key))+btn(svc('automation'),'業務自動化を相談する')),'GUIDE');
const reviews=new Set([]); // Add owner-reviewed slugs here to enable indexing.
const cards=(list)=>'<div class="reading">'+list.map(a=>{
 const i=columns.indexOf(a);
 return `<a class="journal" href="${post(a)}"><img class="coverart" src="/assets/gt/cover-${i}.jpg" width="1200" height="630" alt="" loading="lazy"><small>${group(a)}</small><h3>${a.title}</h3></a>`;
}).join('')+'</div>';
page('/column/',feature('コラム','AIや業務自動化を検討するときの判断基準、費用の考え方、日々の業務に取り入れる手順をまとめました。',cards(columns)),'COLUMN');
for(const [i,a] of columns.entries()){
 const draft=i<20&&!reviews.has(a.slug);
 const related=columns.filter(b=>b!==a&&a.service===b.service).slice(0,2);
 const service=services.find(s=>s.slug===a.service);
 page(post(a),{...a,body:(draft?'<small class="draft">プレビュー用原稿・公開前確認中</small>':'')+'<article>'+a.body+'</article><p>執筆　GuideTech</p>'+btn(svc(a.service),service.title)+'<h2>関連する記事</h2>'+related.map(readMore).join('')},group(a),{type:'Article',pic:art+'cover-'+i+'.jpg',hide:draft,topic:a.service,parent:['コラム',base+'/column/']});
}
const problems=[['Excelの転記に毎日時間がかかる','/demo/data-converter/'],['メールの返信が追いつかない',post(columns[12])],['請求書を毎回手作りしている','/demo/invoice/'],['営業先の調査に手間がかかる','/works/sales/'],['同じ情報を何度も入力している','/service/automation/'],['AIをどこから導入するか迷う','/service/ai/']];
const split=(src,html)=>'<div class="duo">'+src+'<div>'+html+'</div></div>';
const home=tpl('hero')+'<script type="application/json" id="plans">'+JSON.stringify(terms.projects)+'</script>'+
section('about','PROBLEMS','こんなお悩みはありませんか？','<div class="questions">'+links(problems.map(([t,u])=>[u,t]))+'</div>')+
section('demo','LIVE DEMO','5通の注文メールを、一度に台帳へ。','<div class="trygrid"><div><b>BEFORE</b><h3>1通ずつ開いて、転記して、照合する。</h3><p>再送された注文を二重に数えたり、数量の書き忘れを見落としたりすることもあります。</p><b>AFTER</b><h3>人が見るのは、数量が抜けた1件だけ。</h3><p>重複は自動で除外。足りない数量を入力すると、金額を再計算してCSVで保存できます。</p><small>架空のメールを使ったルール処理のデモです。</small></div>'+tpl('orders')+'</div>'+demosList,'mist')+
section('diagnosis','AUTOMATION PLANNER','あなたの業務なら、どこを自動化できる？',tpl('diagnosis'))+
section('service','SERVICES','GuideTechにできること','<div id="services">'+svcList+'</div>')+
section('works','WORKS','開発事例',caseList(3)+btn('/works/','6つの開発事例を見る'),'mist')+
section('strengths','APPROACH','開発で大切にしていること',sequence([['開発者と直接話す','ご相談から実装まで同じ担当者が対応します。普段の作業をそのままお聞かせください。'],['一つの作業から試す','まず手間の多い一工程に絞り、試作品を使って改善点を確認します。'],['今の道具を活かす','使い慣れたExcelやNotionを残し、繰り返す入力や集計だけを自動化する方法を考えます。']]))+
section('pricing','PRICING','費用と、減らせる時間を比べる',toolsList+btn('/pricing/','料金と期間の目安を見る'),'mist')+
section('process','FLOW','相談から納品まで',sequence(steps)+btn('/flow/','流れを確認する'))+
section('profile','PROFILE','GuideTechについて',split(img(3),'<p>'+profile+'</p><p>'+personal+'</p>'+btn('/profile/','運営者情報を見る')),'mist')+
section('insights','COLUMN','業務改善のヒント',cards([columns[0],columns[8],columns[15]])+btn('/column/','コラム一覧へ'))+
section('faq','FAQ','よくある質問',answers,'mist')+contact();
page('/',feature('AI導入・業務自動化の開発支援','Excelの転記や請求書作成、メール対応の手間をAIとシステム連携で減らします。小さなツール開発から、開発者に直接ご相談ください。',home),'');
write('scripts/pages.json',JSON.stringify(pages,null,2));
console.log(pages.length+' Japanese pages');
