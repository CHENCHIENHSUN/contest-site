/* 網站設定：換成自己的課程、學期與學校，只改這個檔。 */
window.SITE = {
  logo: ['COMP', 'X'],                 // 左上字標（後段為紅字），也用在封面徽章
  name: '競賽課程網站',
  sub: '畢業製作 · 國內外競賽',
  badge: 'INTERNATIONAL AWARDS 2027 · GRADUATION PROJECT · ',
  teacher: '',                         // 授課教師，留空就不顯示
  school: '',                          // 學校系所中文名，留空就不顯示
  schoolEn: 'China University of Technology；系名 Department of Visual Communication Design',                        // 學校英文名（報名要填），留空會提醒學生查詢
  weekOne: '2027-02-15',               // 第 1 週的星期一
  weeks: 18,                           // 一學期幾週
  classDay: 3,                         // 上課日：1＝週一 … 7＝週日
  expo: { date: '2027-05-21', name: '新一代' },
  chart: ['2026-12-01', '2027-07-31'], // 時程圖的起訖
  rate: { EUR: 36, USD: 31 },          // 預設匯率（換台幣）
  checked: '2026-12-31',               // 競賽日期的查核日
  nav: [['#due', '系內提交'], ['#must', '一覽'], ['#how', '報名流程'], ['#time', '時程圖'], ['#int', '國際競賽'], ['#dom', '國內競賽'], ['#text', '作品說明']],
  cta: ['#desk', '報名工作台 ↓']
};
