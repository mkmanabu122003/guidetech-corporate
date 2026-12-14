# GuideTech 日本語サイトの公開前確認

PR #5 の全画面イラストと動きを含む統合版。本番への反映は保留。個人事業の屋号として記載し、未確認の氏名、開業年、番地、顧客名は追加していません。

## 公開判断

- 運営者情報の公開範囲、IT顧問・保守の提供条件、紹介可能な開発範囲を確認。事例とイメージ図を区別。デモは架空データのみ。
- scripts/calculators.mjs の terms は料金・期間・倍率・加算額・月額の仮案。税込区分と見積範囲も確認してから approved を切り替える。
- scripts/articles1.mjs と articles2.mjs の新規20本は公開前原稿。出典・例示価格・技術仕様を再確認し scripts/studio.mjs の reviews に承認した slug を追加。未承認のまま公開したくない場合はマージしない。noindex とサイトマップ除外は非公開を保証しない。
- Netlify Formsの認識、通知先と受信、GA4のイベント、Search Consoleのインデックス状況を公開時に検証。プレビューでは日本語フォームの送信を停止。Google接続から検索データを取得できなかったため、既存4記事はURLを維持。新規記事は外注費用・請求書・業務別活用を優先。公開後は検索語別のクリック数と service_contact、contact_complete を確認。
- 本番では旧 /company と /service/web-development/ の301、/works の末尾スラッシュ、旧アンカー、スマートフォン実測のLCP・INP・CLSを確認。

## 生成と検証

リポジトリ直下で以下を順に実行。ページ一覧は scripts/pages.json。hide は検索対象から除外したページ。

```sh
node scripts/studio.mjs
node scripts/generate-sourcing-articles.mjs
node scripts/apply-analytics.mjs
node scripts/check-site.mjs
```

日本語のテンプレートと原稿は scripts 内で編集。HTMLとサイトマップを再生成してコミット。既存の日本語ヘッダーとフッターを共通化し、英語・スペイン語の法人表記も修正。Netlifyで長期キャッシュするアセットの変更時はファイル名を更新する。

## 比較した設計

- [AI開発ラボ](https://ai-devlab.co.jp/development/) の概算見積もりと工程説明を参考に、条件と加算を表示。
- [AI総合研究所](https://www.ai-souken.com/business/ai-automation) の記事と業務支援の接点を参考に、記事から関連サービスに接続。
- [AUTORO](https://autoro.io/usecase/) の業務別分類から、6つの課題別入口を設計。
- [GASラボ](https://www.gas-laboratory.com/) の用途別ツール紹介を参考に、ブラウザで操作できる体験を追加。
- [LIG](https://liginc.co.jp/company) の運営主体の示し方を参考に、個人事業のプロフィールを独立。
