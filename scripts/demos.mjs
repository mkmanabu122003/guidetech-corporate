function demo(id,title,desc,content){
  return {title,desc,body:`<link rel="stylesheet" href="/assets/gt/demos.css">
<div class="gt-demo" data-demo="${id}">
<small>入力内容はこのブラウザ内で処理します。実在する個人や取引先の情報は入力しないでください。</small>
${content}
</div>
<script src="/assets/gt/demos.js?v=3" type="module"></script>`};
}

export const demos = {
 invoice:demo('invoice','請求書の自動作成','品目や数量を変えると、金額と請求書のプレビューが更新されます。架空の取引を使い、帳票作成を試せます。',`
<div class="gd-grid">
<div class="gd-tools">
<label>取引先名<input maxlength="60" value="青空商店" required></label>
<label>品目<input maxlength="60" value="Webサイト保守" required></label>
<label>数量<input type="number" min="1" max="9999" value="3" required></label>
<label>税抜単価（円）<input type="number" min="0" max="99999999" value="20000" required></label>
<small>消費税は10％、1円未満は切り捨てます。数量と単価は整数で入力してください。</small>
<div class="gd-error" role="alert"></div>
</div>
<div class="gd-paper">
<small>GUIDETECH　／　SAMPLE</small>
<h2>請求書</h2>
<strong data-box="0"></strong> 御中
<div class="gd-amount" aria-live="polite" data-box="6"></div>
<div data-box="1"></div>
<div>数量 <span data-box="2"></span> × <span data-box="3"></span></div>
<hr>
<div>小計　<span data-box="4"></span></div>
<div>消費税（10%）　<span data-box="5"></span></div>
<small>体験用の見本です。実際の請求は発生しません。</small>
</div>
</div>
<div class="gd-actions"><button data-save>Excelで保存</button><button data-print>印刷・PDF保存</button></div>`),
 'data-converter':demo('csv','CSVデータの自動整形','先頭行を見出しとして残し、各項目の前後の空白と空行を取り除いてから、内容が同じ行を1件にまとめます。',`
<div class="gd-grid">
<label>整形前<textarea rows="7" spellcheck="false">品目, 地域, 数量
ファイル , 東京 , 3
クリップ, 大阪 , 2
ファイル,東京,3
 ノート,東京,5</textarea></label>
<label>整形後<textarea rows="7" readonly></textarea></label>
</div>
<label>CSVファイルを選択（UTF-8、1MBまで）<input type="file" accept=".csv,text/csv"></label>
<small>カンマ区切り、見出しを含め1万行まで。表計算ソフトで数式になる可能性のある値には、保存時に先頭に「'」を付けます。</small>
<div class="gd-status" role="status"></div>
<div class="gd-actions"><button data-save>整形したCSVを保存</button></div>`),
 workflow:demo('workflow','問い合わせ対応の自動化','問い合わせ文を書き換えると、担当者・優先度・返信案が変わります。複数の用件が混ざった場合も試せます。',`
<div class="gd-tools">
<label>問い合わせの例<select>
<option>請求書の転記を減らしたいです。</option>
<option>注文内容を変更できますか？</option>
<option>至急、ログインできません。</option>
<option>注文を変更したいのですが、ログインもできません。</option>
</select></label>
<label>問い合わせ本文（編集できます）<textarea rows="3" maxlength="500"></textarea></label>
<small>キーワードと定型文を使うデモです。AIの呼び出しや実際の登録・通知・メール送信は行いません。</small>
</div>
<div class="gd-actions"><button data-run>仕分けて返信案を作成</button><button data-reset>リセット</button></div>
<ol aria-live="polite">${['問い合わせ受付','内容の分類','顧客管理システムへの登録','返信文案の作成','担当者への通知'].map((name,i)=>`<li><b>0${i+1}　${name}</b><div>待機中</div></li>`).join('')}</ol>`)
};
