import {opsPath,opsTitle,opsDesc,opsBody} from './operations.mjs';
import {bodies,logCard,proof,results} from './evidence.mjs';
import {journals,markets,growth} from './strategy.mjs';
export function sections({page,btn,highlight,section,sequence,img,base,feature,readMore,columns,caseList}){
 const story=j=>'/works/'+j.slug+'/';
 const cover=i=>'/assets/gt/cover-'+i+'.jpg';
 const operations=highlight(opsPath,opsTitle,opsDesc);
 const logs=operations+'<div class="stories">'+journals.map(logCard).join('')+'</div>';
 const industry=markets.map(([slug,title,desc])=>highlight('/industry/'+slug+'/',title,desc)).join('');
 const tasks=[
 ['/service/seo/','検索からの問い合わせを増やしたい','SEO記事の企画・制作と、相談までの導線を整える'],
 ['/service/sales/','新規開拓に時間がかかる','提案文の準備や返信後のフォローを効率化する'],
 ['/service/automation/','二重入力や転記をなくしたい','Excel、メール、顧客管理システムをつなぐ'],
 ['/service/ai/','AIを実際の業務に取り入れたい','問い合わせの分類や社内資料の検索から試す'],
 ['/service/development/','専用の管理画面が欲しい','予約や受注の進捗を一つの画面で共有する'],
 ['/service/consulting/','ITの相談相手がいない','効果と費用を比べ、取り組む順番を決める']
 ];
 const issues='<div class="needs">'+tasks.map(([url,title,desc],i)=>`<a href="${url}"><small>0${i+1}</small><strong>${title}</strong><span>${desc}</span></a>`).join('')+'</div>';
 const offers=[
 ['sales',growth[1][1],growth[1][2],4],
 ['seo',growth[0][1],growth[0][2],2],
 ['automation','AI導入・業務自動化','メールや帳票を読み取り、再入力を減らします。判断に迷うものは人に回します。',1],
 ['development','Web・業務システム開発','予約や在庫、商談の進み具合を共有する、専用の管理画面をつくります。',6]
 ];
 const services='<div class="offerings">'+offers.map(([slug,t,d,p],i)=>`<a class="offer" href="/service/${slug}/">${img(p)}<div><small>SERVICE　0${i+1}</small><h3>${t}</h3><p>${d}</p><b>支援内容を見る　↗</b></div></a>`).join('')+'</div>';
 const related=(url,name)=>[name,base+url];
 page('/solutions/',feature('課題から探す','いま一番変えたいことから、支援の内容と進め方を確認できます。',issues+'<h2>業界に合わせたご提案</h2>'+industry),'SOLUTIONS');
 page('/industry/',feature('業界別のご提案','集客から受注後の業務まで、どこを仕組みにできるか。業界ごとの設計例をご紹介します。',industry),'INDUSTRIES');
 page('/service/',feature('サービス','集客から受注、納品後の運用まで。いま使っているツールや業務の流れを起点に設計します。',services+'<h2>自社での集客と顧客対応</h2>'+operations+highlight(story(journals[1]),journals[1].title,journals[1].desc)+highlight(story(journals[0]),journals[0].title,journals[0].desc)+'<h2>AIの導入と継続的な改善</h2>'+highlight('/service/ai/','AI導入とエージェント開発','適した業務の選定、試作、判断の精度の確認まで。')+highlight('/service/consulting/','外部ITパートナー','運用中のシステムや次の改善について継続して相談できます。')+btn('/pricing/','料金の目安')),'SERVICES');
 page('/works/',feature('実践記録と開発事例','事業運営で取り組んだ集客・営業・顧客対応の記録と、開発したツールの仕組みを紹介します。',logs+'<h2>開発事例</h2><p>各ツールの構成と設計上の工夫をまとめました。顧客企業の導入成果を示すものではありません。</p>'+caseList()+btn('/demo/','デモを試す')),'PROJECTS');
 page(opsPath,feature(opsTitle,opsDesc,opsBody+btn('/contact?topic=automation&amp;example=ai-operations','返信・見積もり業務を相談する')+'<h2>集客の実践記録</h2>'+[1,0].map(i=>highlight(story(journals[i]),journals[i].title,journals[i].desc)).join('')),'PROJECT LOG　05',{type:'Article',parent:related('/works/','実践記録と開発事例'),noCTA:true});
 for(const [i,j] of journals.entries()){
  const body=`<article class="record"><span class="record-label">自社事業の実践記録　／　匿名掲載</span>${proof(i)}${bodies[i]}${i<2?'<h2>問い合わせが届いた後の実務</h2>'+operations:''}
   <h2>別の事業に応用するなら</h2><p>${j.sample}</p><small>以下は説明用に新しく作った例です。実際の原稿やメールの引用はありません。</small>
   <div class="compare"><div><b>変更前の例</b><p>${j.before}</p></div><div><b>書き換え例</b><p>${j.after}</p></div></div>
   <h2>同じ課題に取り組むための3ステップ</h2>${j.guide.map(([t,d],k)=>'<h3>0'+(k+1)+'　'+t+'</h3><p>'+d+'</p>').join('')}
   <p class="disclosure">関係者のプライバシー保護のため、事業名・個人名や取引資料の原本は掲載していません。</p>
   ${btn('/contact?topic='+j.topic+'&amp;example='+j.slug,j.link)}<h2>あわせて読む</h2><p><a href="/service/${j.topic}/">この分野の支援内容を見る　→</a></p>${highlight(story(journals[i^1]),journals[i^1].title,journals[i^1].desc)}${readMore(columns[[23,9,15,12][i]])}</article>`;
  page(story(j),{...j,body},'PROJECT LOG　0'+(i+1),{pic:cover(j.art),type:'Article',parent:related('/works/','実践記録と開発事例'),noCTA:true});
 }
 for(const [i,[slug,title,desc,deliverable,proposal,scope]] of growth.entries()){
  const j=journals[i];
  const more=journals[i?3:2];
  page('/service/'+slug+'/',feature(title,desc,'<h2>最初に取り組むこと</h2><p>'+proposal+'</p><h2>ご提供するものの例</h2><p>'+deliverable+'</p>'+sequence(j.guide)+'<h2>見積もりで確認すること</h2><p>'+scope+'を確認します。検索順位や受注件数の保証は行いません。</p>'+btn('/pricing/','料金と期間')+'<h2>自社での実践記録</h2>'+highlight(story(j),j.title,j.desc)+highlight(story(more),more.title,more.desc)+readMore(columns[i?9:23])),'SERVICE　0'+(2-i),{topic:slug,visual:img(i?4:2),type:'Service',parent:related('/service/','サービス')});
 }
 for(const [i,[slug,title,lead,desc,a,b,c,measurement,topic]] of markets.entries()){
  const focus=[12,3,9][i];
  const offer=offers[[1,2,0][i]];
  const body='<article><h2>'+lead+'</h2><aside class="takeaway">以下は業界ごとのご提案例です。実際の取引先の事例ではありません。</aside>'+[a,b,c].map(([t,d],k)=>'<h3>0'+(k+1)+'　'+t+'</h3><p>'+d+'</p>').join('')+'<h2>効果をどう確認するか</h2><p>'+measurement+'を、導入前と試行期間で比較します。業務量の違いが分かるように、対象件数も一緒に記録します。</p>'+btn('/contact?topic='+topic,title+'の課題を相談する')+'<h2>次に見る</h2>'+highlight('/service/'+offer[0]+'/',offer[1],offer[2])+readMore(columns[focus])+btn(i===1?'/demo/orders/':'/demo/workflow/',i===1?'受注処理を試す':'問い合わせ対応を試す')+'</article>';
  page('/industry/'+slug+'/',feature(title+'の業務改善',desc,body),'INDUSTRY　0'+(i+1),{parent:related('/industry/','業界別のご提案'),noCTA:true,visual:img([4,1,7][i])});
 }
 const featured=ids=>ids.map(i=>highlight(story(journals[i]),journals[i].title,journals[i].desc)).join('');
 return {operations,logs,services,issues,industry,results,featured};
}
