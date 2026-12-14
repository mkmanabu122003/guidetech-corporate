(() => {
 const examples = {
   'ai-operations':'AIによる自動返信と見積もり作成',
   'organic-search':'多言語の記事制作と検索集客',
   'sales-writing':'海外法人へのAI営業',
   'social-b2b':'SNSからの法人案件獲得',
   'proposal-review':'AIを使った提案文の分析'
 };
 const key = new URLSearchParams(location.search).get('example');
 const field = document.querySelector('#message');
 if (!field || field.value || !Object.hasOwn(examples,key)) return;
 field.value='「'+examples[key]+'」の実践記録を読み、相談したいです。\n\n現在の状況：\n改善したいこと：';
})();
