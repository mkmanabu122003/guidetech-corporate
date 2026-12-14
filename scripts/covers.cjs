// Optional editorial asset build. Uses Playwright and Chromium with Noto Sans CJK JP.
const {chromium}=require('playwright');
const fs=require('node:fs');
const covers=[
[5,'業務自動化の','外注費用'],[3,'AI導入を個人に','依頼するには'],[6,'GAS開発の','頼み方と費用'],[6,'Excelの転記を','自動化する'],[0,'AIエージェント','開発費の考え方'],[2,'小規模システム','予算の決め方'],[0,'LINE Bot','開発の流れ'],[2,'ChatGPTで作る','社内システム'],[5,'請求書作成を','自動化する'],[7,'営業リストの','作成を効率化'],[3,'Notion APIで','タスクを管理'],[6,'スプレッドシート','とAIの連携'],[4,'メール返信を','AIで下書き'],[7,'サイトの更新を','自動で検知'],[0,'LINEと生成AI','応対の引き継ぎ'],[2,'中小企業の','AI活用例'],[1,'一人社長の','業務自動化'],[5,'経理・事務の','作業を減らす'],[0,'ChatGPTと','Claudeを比較'],[3,'AIの判断と','人の確認'],[1,'生成AIを試す','最初の業務'],[3,'技術記事の','公開前チェック'],[2,'サイト刷新と','URL移行表'],[7,'検索流入を','相談につなぐ'],
[2,'売上を伸ばす。','手間を減らす。'],[1,'注文メールを','受注台帳へ'],[0,'AI導入と','エージェント'],[1,'業務自動化と','ツール連携'],[2,'Webアプリ・','システム開発'],[3,'IT・AI顧問と','継続改善'],[2,'記事制作を','約9割自動化'],[4,'海外営業から','2日で見積依頼'],[0,'SNSから','法人案件2件'],[3,'AIで提案分析','30万円で受注']];
(async()=>{
const b=await chromium.launch({executablePath:process.env.CHROME_PATH||'/usr/bin/chromium',args:['--no-sandbox']});
try{
const page=await b.newPage({viewport:{width:1200,height:630}});
for(const [i,[id,l1,l2]] of covers.entries()){
 const asset='data:image/webp;base64,'+fs.readFileSync('assets/gt/task-'+id+'.webp').toString('base64');
 await page.setContent(`<!doctype html><html lang="ja"><style>
 body{margin:0;font-family:"Noto Sans CJK JP",sans-serif;background:#deedff;color:#0c2652}
 img{width:630px;position:absolute;right:0;top:0}
 main{position:relative;height:630px;box-sizing:border-box;padding:62px 0 0 66px;background:linear-gradient(90deg,#f8fbff 0%,#e6f2ff 46%,transparent 61%)}
 strong{font:700 37px Arial;letter-spacing:-1.4px}
 h1{font-size:78px;letter-spacing:-.045em;line-height:1.37;margin:82px 0}
 span{color:#124fd3}
 small{font:700 23px Arial;color:#245798;letter-spacing:4px;border-left:36px solid #2163e9;padding-left:18px}
 </style><img src="${asset}"><main><strong>Guide<span>Tech</span></strong><h1>${l1}<br><span>${l2}</span></h1><small>${i<24?'COLUMN　/　'+String(i+1).padStart(2,'0'):i>=30?'PROJECT LOG':i===24?'BUSINESS DESIGN':i===25?'INTERACTIVE DEMO':'AI & AUTOMATION'}</small></main>`);
 await page.screenshot({path:'assets/gt/cover-'+i+'.jpg',quality:88});
}
}finally{await b.close()}
})();
