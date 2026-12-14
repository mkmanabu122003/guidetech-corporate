// The public series contains only indices, relative to the first month.
// No source domains, calendar dates, correspondence or transaction identifiers.
const clicks=[100,143,245,333,402,324,152];
const impressions=[100,108,132,150,157,103,59];
const trace=(data,max)=>data.map((v,k)=>[6+k*88/6,91-v/max*78]);
function series(values,max,color,area=false){
 const pts=trace(values,max);
 return (area?'<polygon fill="'+color+'" opacity=".08" points="6,91 '+pts.join(' ')+' 94,91"/>':'')+
 '<polyline fill="none" stroke="'+color+'" stroke-linejoin="round" stroke-width="3" vector-effect="non-scaling-stroke" points="'+pts.join(' ')+'"/>';
}
const chart=(values,name,label,max,color)=>`<div class="trend ${name}">
<div class="plot" aria-hidden="true">
<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M6 13H94M6 32.5H94M6 52H94M6 71.5H94M6 91H94" stroke="#ccdaee" stroke-width="1" vector-effect="non-scaling-stroke" stroke-dasharray="4 4"/>${series(values,max,color,true)}</svg>
${trace(values,max).map(([x,y],k)=>`<span style="left:${x}%;top:${y}%;color:${color}"><b>${values[k]}</b></span><small style="left:${x}%">${k+1}</small>`).join('')}
</div><div class="trendlabel">経過月（1〜7か月目）</div>
<p>${label}</p></div>`;
const graph=`<figure class="report trendbox" id="search-trend"><figcaption>月間の検索実績 <small>初月 ＝ 100</small></figcaption>
<fieldset><legend>表示する指標</legend>
<input type="radio" name="metric" id="mc" checked><label for="mc">クリック数</label>
<input type="radio" name="metric" id="mi"><label for="mi">表示回数</label>
${chart(clicks,'clicks','月間クリック数は5か月目に初月の約4倍。7か月目は初月の約1.5倍でした。',420,'#174fee')}
${chart(impressions,'impressions','検索結果での表示回数は5か月目に初月の約1.6倍。7か月目には初月を下回りました。',170,'#007662')}
</fieldset>
<details><summary>指数と集計方法を見る</summary><div class="seriesgrid">${[['経過月',1,2,3,4,5,6,7],['クリック',...clicks],['表示',...impressions]].flatMap(r=>r.map(v=>'<span>'+v+'</span>')).join('')}</div><p>各月の値を初月の値で割り、100を掛けて四捨五入。各グラフの縦軸はゼロから始まり、上限は指標ごとに異なります。</p></details>
<small>出典　自社サイトのGoogle Search Console月次レポート（ウェブ検索・連続7か月）。丸め表示を含む概算値です。</small></figure>`;
function flow(title,steps,source){
 return `<figure class="report flowfig"><figcaption>${title}</figcaption>${steps.map(([tag,head,detail],k)=>`<div class="stage"><span>${k+1}</span><div><small>${tag}</small><strong>${head}</strong><div>${detail}</div></div></div>`).join('')}<small>${source}</small></figure>`;
}
const timeline=flow('初回の連絡から、入金確認まで',[
 ['初日','個別に提案、その日のうちに返信','相手の取り扱い内容に触れ、すでにある計画を無料で確認できると案内。最初の返信は、今後のために連絡先を控えておくという内容でした。'],
 ['翌日','相談できる範囲を伝える','現地で確認できること、手配できることを短く整理して返信。'],
 ['2日後','具体的な見積もり依頼','希望条件を記した資料が届きました。内容を読み、見積もりに必要な未確定の項目を確認しました。'],
 ['その後','条件変更を反映し、再提案','日程や提供内容の変更に合わせて見積もりを調整。決済通貨や為替が変動した場合の扱いも文書で整理しました。'],
 ['約3か月後','前受金の着金を確認','初回分の支払いを確認し、手配を進めました。残金の支払いとは区別しています。']
],'営業メール、見積もり資料、送金記録から、同じ案件の経緯を再構成。期間は概算です。');
const editorial=flow('記事が公開されるまで',[
 ['データ取得　／　Python','直近28日間の検索・閲覧データを取得','Search ConsoleとGA4のデータを集め、検索結果に出ているのに読まれにくいページなどを見つける材料にします。'],
 ['企画　／　Claude','記事の切り口と構成案を作成','検索する人の疑問と、既存の記事で答え切れていない点を整理。企画をGitHub上でレビューできる状態にします。'],
 ['承認　／　運営者','採用するか、切り口を変えるかを判断','スマートフォンからも企画案を確認。狙う読者やテーマがずれていれば、修正の指示を出して作り直せます。'],
 ['制作　／　Claude Code','承認した企画を2言語の記事に展開','本文と画像候補を用意し、確認用の出典を記録。記事一覧とサイトマップの変更もまとめてレビューできる形にします。'],
 ['公開判断　／　運営者','変更を確認して公開','判断を人に残し、公開後の検索データを次の企画に使います。']
],'自社の開発履歴と運用内容をもとに作図。個別の検索語やサイト名は省略しています。');
const editorialBody=`<h2>記事を書く前に、何を調べるか</h2>
<p>自分で事業を運営していると、記事を企画する時間と、届いた相談に対応する時間が重なります。広告を使わず、複数の言語で情報を発信するために、毎回手作業で調べていた工程を一つずつつなぎました。</p>
<p>100本以上の記事を掲載するサイトで、企画と制作にはClaudeを使い、採用と公開の判断は自分で行います。制作工程の約90%を自動化したというのは運営者としての見積もりです。1記事の制作時間はおおむね10〜15分。自動化前との時間差を計測した値ではありません。</p>
${graph}
<h2>検索で見つかっても、次の記事へ進めない問題</h2>
<p>公開した記事の一部がサイトマップには載っていても、通常の記事一覧からたどれない状態でした。検索エンジンがページを読めるようにしても、読者が関連記事を見つけられない問題は残ります。</p>
<p>そこで、一覧から各記事へのリンクを補い、翻訳版からも元の記事へ戻れるように修正しました。記事を新しく作るときも、本文、一覧、サイトマップをまとめて確認できるようにしています。</p>
${editorial}
<h2>検索数と受注は分けて確かめる</h2>
<p>広告費は0円です。制作に使うツールの費用や作業時間は別にかかります。期間中にはサイトのフォームから問い合わせがあり、受注にも至りました。お客様から「AIに紹介された」と伺ったこともあります。</p>
<p>一方、フォームの履歴だけでは、どの検索や記事が契約につながったかを判断できません。クリック数が減少した理由も、月別の集計だけでは特定できません。次に調べるなら、言語別・ページ別に表示回数とクリック率を分け、相談時に聞いたきっかけと照らし合わせます。</p>`;
const salesBody=`<h2>約20社に、何を提案したのか</h2>
<p>新しい事業で海外の法人を開拓するため、まずWeb上の企業情報をスクレイピングで収集しました。候補の選定とリスト作成、外国語の営業文の作成にはClaudeを活用しました。連絡したのは運営者の記録と記憶で約20社です。</p>
<p>初回のメールには、相手が扱うサービスに触れた一文と、こちらで引き受けられることを入れました。具体的な提案は「今お持ちの計画を、現地の視点で無料で確認します」。相手がすでに持っている資料から相談を始められる形です。</p>
${timeline}
<h2>AIによる文案作成の後、商談で必要になったこと</h2>
<p>見積もり依頼が届いた後の仕事は、希望条件の読み合わせでした。どこまでを基本料金に含めるか、変更が生じたときに何を再計算するか。特に、仕入れと支払いの通貨が異なるため、支払い済みの部分と未払いの部分を分けて説明しました。</p>
<p>連絡時のメールと見積もり資料で、基本取引額と初回の支払い条件を確認しました。前受金については送金資料と着金確認を照合しています。</p>
<figure id="deal" class="report"><figcaption>基本取引額と前受金の内訳<small>外部手配費込み</small></figcaption>
<strong>約4.75万ユーロ</strong>
<div style="display:flex;gap:3px;margin:14px 0;font:bold 14px/42px sans-serif;text-align:center;color:white"><span style="flex:1;background:#007969;border-radius:8px 0 0 8px">20%</span><span style="flex:4;background:#244c98;border-radius:0 8px 8px 0">80%</span></div>
<p><b>初回前受金　約9,500ユーロ（20%）</b><br>残額　約3.8万ユーロ（80%）</p>
<small>前受金は取引額の一部です。着金を確認したのは初回分で、残額の入金状況は示していません。取引先保護のため金額は丸めています。</small></figure>
<p>基本取引額には外部への手配費用も含まれます。自社の報酬や利益とは異なります。</p>
<h2>同じ方法を試すときに残す記録</h2>
<p>候補企業数、実際に連絡した企業数、返信、見積もり依頼、入金を別々に記録します。今回たどれたのは、そのうちの1案件です。約20社という概数から営業全体の成約率は算出していません。</p>
<p>公開情報の収集や営業連絡を行う際には、対象サイトの利用条件、相手先の国や地域の法令、送信の可否や受信拒否の意思を確認する必要があります。</p>`;
const socialBody=`<h2>発信の規模と、発注の判断</h2>
<p>自分で運用するSNSのフォロワーが100人に満たない時期に、法人案件を2件受注しました。ここでいう2件は仕事の件数です。閲覧数、問い合わせ件数、取引企業数とは区別しています。</p>
<p>この実績だけで、どの投稿が決め手だったかまでは分かりません。少人数で営業する事業者にとって、フォロワー数が増えるまで待たずに取り組めるのは、仕事を依頼するときに必要な情報を整えることです。</p>
${flow('発注担当者の疑問に合わせた発信の設計例',[
 ['投稿','自社の業務にも使える？','「毎朝、重複注文を探している」など、担当者が自分の仕事と照らせる場面から始めます。'],
 ['見本','どんな状態で受け取れる？','架空の注文を使った処理画面と、完成した台帳の見本を並べます。'],
 ['相談','何を伝えれば見積もれる？','月の件数、使っているファイル、確認担当者を聞き、顧客データは求めません。']
 ],'他の事業に応用するための設計例です。実際の投稿や顧客の行動履歴は掲載していません。')}
<h2>反応を仕事につなげるための検証方法</h2><p>たとえば、記事の末尾に業務の入力例を添えた月と、その前の月で、初回の相談に必要な項目がどれだけそろっていたかを比べます。投稿への反応が少なくても、見積もりに進める相談が増えていれば、次に改善する箇所が見えてきます。</p>`;
const proposalBody=`<h2>発注する側が、提案文だけで判断できること</h2>
<p>仕事を募集する場で、AIを使って営業文を作成し、内容を分析しました。その提案を通じて受注した1案件の金額が30万円です。継続契約の月額や、経費を差し引いた利益ではありません。</p>
<p>この経験を他の提案に活かすなら、文章の読みやすさに加えて「依頼者が納品時に何を確かめられるか」を見ます。提案文をAIに読ませるときの観点を、下の図にまとめました。</p>
${flow('提案を読み直すための3つの視点',[
 ['依頼者の要望','何に困っているのか','明示された必須条件と、こちらが推測した要望を分ける。'],
 ['AIで点検','何が抜けているのか','提案に納品物・期限・確認方法が書かれているか、該当する文と一緒に抜き出す。'],
 ['提案者の判断','どこまで約束できるのか','AIが補った実績や機能は削除。金額と納期、対応範囲は自分で決める。']
 ],'実践をもとに組み立てた確認手順の例。募集内容や提案文の原文は使用していません。')}
<h2>提案の点検に使える指示文</h2><blockquote>発注担当者の視点で、提案文から「受け取れるもの」「検収の方法」「追加費用になる条件」を引用してください。書かれていない項目は未記載とし、提案者に確認したい質問を一つ返してください。</blockquote>
<p>これは説明用に作った指示文です。AIを利用する際は機密情報を除き、利用条件を確認します。受注には価格や経験なども関係するため、AIによる改善効果だけを測定したものではありません。</p>`;
export const bodies=[editorialBody,salesBody,socialBody,proposalBody];
export const facts=[
 [['約90%','制作工程の自動化'],['10〜15分','記事1本の制作'],['0円','広告出稿費']],
 [['約20社','営業先の概数'],['2日後','見積もり依頼'],['約€47,500','外部費用込みの基本額']],
 [['100人未満','当時のフォロワー'],['2件','法人案件の受注']],
 [['30万円','1案件の受注額'],['作成・分析','AIを使った工程']]
];
export const proof=i=>`<div class="evidence e${i}">${facts[i].map(([v,k])=>'<div><b>'+v+'</b><span>'+k+'</span></div>').join('')}</div>`;
const stamp=[
 '<path d="M5 49H119M5 27H119" stroke="currentColor" stroke-opacity=".25" stroke-dasharray="3 4"/><path d="M5 42L24 37L43 26L62 17L81 9L100 18L119 36V52H5Z" fill="currentColor" opacity=".12"/><path d="M5 42L24 37L43 26L62 17L81 9L100 18L119 36" stroke="currentColor" stroke-width="3" fill="none"/><circle cx="81" cy="9" r="5" fill="currentColor"/>',
 '<path d="M6 38H35Q42 38 42 31V22Q42 15 49 15H81Q88 15 88 22V31Q88 38 95 38H115" stroke="currentColor" stroke-width="2.5" fill="none" stroke-dasharray="4 3"/><rect x="1" y="26" width="31" height="23" rx="4" fill="currentColor"/><path d="M4 29L16 39L29 29" stroke="white" stroke-width="2" fill="none"/><circle cx="65" cy="15" r="6" fill="currentColor"/><circle cx="108" cy="38" r="13" fill="currentColor"/><path d="M101 38L106 43L115 33" stroke="white" stroke-width="2.5" fill="none"/>',
 '<path d="M4 5H68Q74 5 74 11V30Q74 36 68 36H33L17 48V36H9Q3 36 3 30V11Z" fill="currentColor" opacity=".26"/><path d="M50 18H112Q119 18 119 25V40Q119 47 112 47H107V56L91 47H50Q43 47 43 40V25Q43 18 50 18" fill="currentColor"/><path d="M58 28H103M58 37H87" stroke="white" stroke-width="3"/>',
 '<g fill="currentColor"><rect x="20" y="4" width="47" height="50" rx="6" opacity=".25"/><rect x="33" y="9" width="47" height="50" rx="6"/><circle cx="95" cy="35" r="15"/></g><path d="M42 21H70M42 30H70M42 39H60M87 35L93 41L104 29" stroke="white" stroke-width="3" fill="none"/>'
];
export function logCard(j,i){
 const headings=[['約4倍','月間クリック数のピーク／初月比'],['約€47,500','海外法人との基本取引額・外部費用込み'],['2件','SNS経由の法人案件'],['30万円','提案から受注した1案件の金額']];
 return `<a class="story study s${i}" href="/works/${j.slug}/"><div class="studyhead"><small>0${i+1}　 /　 ${j.label}</small><div><strong>${headings[i][0]}</strong><svg viewBox="0 0 124 60" aria-hidden="true">${stamp[i]}</svg></div><span>${headings[i][1]}</span></div><div class="studynote"><h3>${j.title}</h3><p>${j.desc}</p><b>実践記録を読む　↗</b></div></a>`;
}
export const results=`<section class="proofstrip" aria-label="自社事業での実践"><div class="container"><div class="indexlabel">OUR RESULTS<strong>自社事業の実績</strong></div>
<a href="/works/sales-writing/">約€47,500<span>海外法人案件の基本取引額¹</span></a><a href="/works/organic-search/#search-trend">約4倍<span>検索クリック数のピーク²</span></a><a href="/works/organic-search/">約90%<span>記事制作の自動化率³</span></a><a href="/works/organic-search/">0円<span>記事集客の広告費</span></a>
<small>¹ 外部手配費を含む取引額　 ² 連続7か月の初月と5か月目を比較　 ³ 運営者による概算</small></div></section>`;
