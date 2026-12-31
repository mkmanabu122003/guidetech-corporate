// Preview assumptions only. Review price, scope, tax and time before changing approved.
export const terms = {
  approved: false,
  markup: 1.5,
  urgentFactor: 1.2,
  urgentDays: 28,
  projects: [
    ['小規模な業務自動化', 20, 14, 28, '定型のファイル変換や集計を一つ'],
    ['GAS・API連携開発', 30, 14, 35, 'シートから別のツールへの転記'],
    ['AIチャットボット', 30, 21, 42, '限定した範囲の質問への回答'],
    ['AI業務自動化', 30, 21, 42, '問い合わせの分類と回答案の作成'],
    ['Webアプリ開発', 50, 30, 90, '社内で使う案件管理画面'],
    ['SEO・集客基盤の構築',30,21,56,'記事の制作手順と相談経路の計測'],
    ['AI営業支援の構築',30,21,42,'文案の作成支援と対応状況の管理']
  ],
  retainers: [
    ['IT顧問', 15, '定期相談や改善の優先順位づけ'],
    ['SEO・営業の継続改善',10,'記事や提案内容の見直しと分析'],
    ['保守・運用', 3, '動作確認や不具合の切り分け']
  ],
  tools: ['Excel', 'Google スプレッドシート', 'Notion', 'LINE・Slack', 'その他・未定'],
  features: [
    ['追加の外部サービス連携', 5, 7],
    ['承認・差し戻し', 8, 7],
    ['権限ごとの表示制御', 10, 10],
    ['集計グラフ', 5, 5]
  ],
  groups: [['1〜5人',0,0], ['6〜20人',3,3], ['21人以上',10,10]],
  times: ['納期は相談したい', '1か月以内', '2〜3か月以内']
};

const styles = '<link rel="stylesheet" href="/assets/gt/calc.css">';
const base = styles + '<script src="/assets/gt/calc.js" defer></script>';
const notice = terms.approved ? '' : '<aside class="gtc-note">プレビュー用の仮設定です。料金・期間は未確定です。</aside>';
const transfer = '<button class="gtc-action" type="button" data-transfer>試算を添えて相談する　→</button><small>この端末で相談文に試算を転記します。送信前に編集できます。</small><div role="status" data-warning></div>';
const numeric = [
  ['minutes','1人あたりの作業時間','分／日',60,1440],
  ['people','作業人数','人',3,10000],
  ['days','月間稼働日数','日',20,31],
  ['rate','時間単価','円',2500,1000000],
  ['percent','自動化できる割合','％',80,100],
  ['initial','初期開発費用','円',300000,1000000000],
  ['running','月額運用費用','円',10000,100000000]
];

export const roi = {
  title:'業務自動化の費用対効果シミュレーター',
  desc:'今の作業量と自動化にかかる費用から、削減できる時間と初年度の投資効果を試算します。各項目の初期値は架空の計算例です。',
  body:base+`<div class="gtc" id="gtc-roi">
    <div class="gtc-grid">
      <form class="gtc-fields">
        ${numeric.map(([id,title,unit,v,max]) => `<label>${title}<span><input name="${id}" type="number" inputmode="numeric" value="${v}" min="0" max="${max}" step="1" required>${unit}</span></label>`).join('')}
        <button type="reset" class="gtc-quiet">計算例に戻す</button>
      </form>
      <div class="gtc-result" aria-live="polite"></div>
    </div>
    <p>削減相当額は、空いた時間を時間単価で換算した価値です。人件費や支出がそのまま減ることを意味しません。</p>
    <div data-actions>${transfer}</div>
    <details><summary>計算方法と前提</summary>
      <p>月間作業時間は、1人の作業分数 × 人数 × 稼働日数 ÷ 60。自動化できる割合を掛けて削減時間を求め、時間単価を掛けて金額に換算します。</p>
      <p>回収期間は初期開発費用 ÷（月間削減相当額 − 月額運用費用）。初年度ROIは（年間削減相当額 − 初年度総費用）÷ 初年度総費用 × 100です。初年度総費用には開発費と12か月分の運用費を含めます。</p>
      <p>導入直後から毎月同じ効果を得ると仮定します。導入準備や人の確認にかかる費用は入力額に含めてください。表示時だけ金額を円単位に丸めます。</p>
    </details></div>`
};

function choice(items, name, multiple=false, empty='') {
  return items.map((item,i) => `<label><input type="${multiple?'checkbox':'radio'}" name="${name}" value="${i}">${Array.isArray(item)?item[0]:item}</label>`).join('')+
    (empty?`<label><input type="checkbox" name="${name}" value="none">${empty}</label>`:'');
}
export const estimate = {
  title:'開発費用と期間の簡易見積もり',
  desc:'4つの質問から開発規模を試算します。連絡先の入力は不要です。結果は正式なお見積もりではありません。',
  body:base+`<div class="gtc" id="gtc-estimate" data-terms='${JSON.stringify(terms).replaceAll('&','&amp;').replaceAll("'",'&#39;')}'>${notice}
    <div class="gtc-meter" aria-hidden="true"><span></span></div>
    <div class="gtc-step" tabindex="-1"></div>
    <fieldset><legend>何を開発したいですか？</legend>${choice(terms.projects,'project')}</fieldset>
    <fieldset hidden><legend>今お使いのツールは？（複数選択可）</legend>${choice(terms.tools,'tools',true)}</fieldset>
    <fieldset hidden><legend>基本機能に何を追加しますか？</legend>${choice(terms.features,'features',true,'追加なし・未定')}</fieldset>
    <div class="gtc-requirements" hidden>
      <fieldset><legend>利用する人数は？</legend>${choice(terms.groups,'team')}</fieldset>
      <fieldset><legend>希望する納期は？</legend>${choice(terms.times,'time')}</fieldset>
    </div>
    <div hidden class="gtc-output"><div class="gtc-result"></div>
      <p>外部サービス利用料・保守料金は別途です。実際の金額・納期は資料の状態や連携先の仕様、着手可能日を確認してからご案内します。</p>
      ${transfer}
    </div>
    <div role="alert"></div>
    <div class="gtc-nav"><button type="button" class="gtc-quiet" hidden>← 戻る</button><button type="button" class="gtc-action">次へ　→</button></div>
    <noscript>計算にはJavaScriptが必要です。<a href="/pricing/">料金の目安を見る</a></noscript>
  </div>`
};
export const pricing = {
  title:'料金と開発期間の目安',
  desc:'集客・営業・業務改善の支援例から、予算と期間の目安をご覧ください。ご相談後に作業範囲と納品物を整理し、個別にお見積もりします。',
  body:base+`<div class="gtc" id="gtc-pricing">${notice}
    <h2>目的別の予算例</h2>
    <p>対象業務や連携先の数によって費用は変わります。下記は支援範囲ごとの想定例で、実践記録の取引金額とは別です。</p>
    ${[['sales','AI営業・新規顧客獲得支援','30〜80万円'],['seo','AIコンテンツ制作・SEO集客支援','30〜100万円'],['automation','AI導入・業務自動化','30〜100万円'],['development','Web・業務システム開発','50〜150万円'],['consulting','継続的な事業改善・AI活用支援','月額10〜30万円']].map(([slug,name,range])=>'<div class="gtc-item"><a href="/service/'+slug+'/">'+name+' ↗</a><b>'+range+'</b></div>').join('')}
    <h2>個別の開発費と期間</h2>
    ${terms.projects.map(([name,price,min,max,note])=>`<div class="gtc-item"><div><strong>${name}</strong><small>${note}</small></div><b>${price}万円〜</b><span>${min}〜${max}日</span></div>`).join('')}
    <h2>継続的に相談する</h2>
    ${terms.retainers.map(([name,price,note])=>`<div class="gtc-item"><div><strong>${name}</strong><small>${note}</small></div><b>月額${price}万円〜</b></div>`).join('')}
    <h2>見積もりが変わる条件</h2>
    <p>例えば請求書を作る場合、書式が一つなら入力と出力だけで済みます。取引先別に書式が変わる場合や、社内承認後に会計ソフトへ登録する場合は、追加の設計とテストが必要です。</p>
    <p>表示額は概算です。外部サービスの利用料は含みません。消費税の扱いを含む支払総額や運用費は、正式な見積もりでご確認ください。</p>
    <a class="gtc-action" href="/tools/estimate/">開発費を試算する　→</a>
    <a class="gtc-quiet" href="/tools/roi-calculator/">費用対効果を調べる　→</a>
  </div>`
};
