// ===== Chữ trên các nút (sửa ở đây, không cần xuất ảnh nút mới) =====
const BTN = {
  start: "Start",   // nút đầu trang
  burn:  "燒紙錢",   // nút ở màn hóa sớ (màn này chưa dựng)
  ok:    "確認",     // nút xác nhận cạnh ô nhập số lần lắc
  shake: "搖晃",     // nút ở màn lắc quẻ
  again: "抽新卦",   // nút sau khi ra quẻ
  retry: "會乖乖",   // nút ở màn thầy chùa gõ đầu
  rec:   "推薦餐點：", // chữ trong viên thuốc rec (+ tên món)
  map:   "推薦地點", // link Google Maps
};

// Nội dung tiếng Trung. up = 上上籤, mid = 中平籤, down = 下下籤 (thứ tự trong QUE).
const QUE = [
  { id: "up",   ten: "上上籤", cau: ["難關已過，信心已至。", "雨過天晴，康莊大道就在眼前。"] },
  { id: "mid",  ten: "中平籤", cau: ["該走的路就走，沒有石頭，也沒有塵埃。", "今天和昨天沒兩樣，結果依舊不緊不慢。"] },
  { id: "down", ten: "下下籤", cau: ["天意難違，命運難爭。", "最好還是回家吧，什麼都別再想了。"] },
];
// img: đường dẫn ảnh món ăn (để "" thì hiện emoji). que: ["up"] nếu chỉ hợp quẻ đó, null = mọi quẻ.
const MON = [
  { ten: "越南式冰奶咖啡", emoji: "☕", img: "", que: null, map: "https://maps.app.goo.gl/6jY98yxk7JcWXbPH7?g_st=ac", y: "先苦後甜。苦盡甘來，只要對明天充滿信心，明天必定會是個美好的一天。" },
  { ten: "黑糖珍珠奶茶", emoji: "🧋", img: "", que: null, map: "https://maps.app.goo.gl/73AzZvvr7M82NjTP6", y: "人生本甜，更添甜蜜。再多煩惱，終會化為甘甜。" },
];

// ===== Chữ trên màn lắc quẻ và bong bóng cảnh báo =====
const TXT = {
  hint0: "請搖動竹管來抽籤吧！<br>請在1到10之間搖動即可。",
  hint1: "神明已聽見了！現在請搖動竹管來抽籤吧！<br>請在1到10之間搖動即可。",
  num:   "選一個數字",
};

// ===== Chữ hiện trên đèn lồng khi hover (đổi thành "FAQ" / "About Me" nếu muốn) =====
const LANTERN = { faq: "常見問題", about: "關於我" };

// ===== Trang FAQ =====
const FAQ = [
  { q: "這內容到底是關於什麼的？", a: "一款偽裝成占卜形式的運氣型抽卡遊戲（不是）" },
  { q: "除了算命之外，還有什麼有趣的嗎？", a: "很遺憾，沒有。不過有個彩蛋（試著連續三次輸入「占卜次數」大於10看看？）" },
  { q: "你的中文怎麼這麼奇怪？", a: "T4j vj t0j l4 nqu0j nu0c nq04j d0! Ck40 munq b4n d3n v0j d4t nu0c cu4 nkunq buj c4y bj3t n0j d0 m0!" },
];

// ===== Trang About Me =====
const ABOUT = ["你好，很高興見到你。", "其實我沒什麼好說的。謝謝！"];