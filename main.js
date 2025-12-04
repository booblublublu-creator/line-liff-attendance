//---------------------------------------------------
// 設定
//---------------------------------------------------
const liffId = "2008602232-oZ1VyrwX";
const n8nWebhook = "https://booblublublu.app.n8n.cloud/webhook/line-webhook";


//---------------------------------------------------
// 工具：寫 LOG
//---------------------------------------------------
function appendLog(msg) {
  const log = document.getElementById("log");
  log.textContent += "\n" + msg;
}


//---------------------------------------------------
// 初始化 LIFF
//---------------------------------------------------
document.addEventListener("DOMContentLoaded", async () => {
  appendLog("🚀 初始化 LIFF...");

  try {
    await liff.init({ liffId });

    if (!liff.isLoggedIn()) {
      appendLog("🟡 尚未登入，執行登入...");
      liff.login();
      return;
    }

    appendLog("✔️ LIFF 初始化成功");
  } catch (err) {
    appendLog("❌ LIFF 初始化錯誤：" + err);
  }
});


//---------------------------------------------------
// 打卡主流程（IN / OUT）
//---------------------------------------------------
async function handleCheck(type) {
  appendLog(`\n🟡 開始打卡：${type}`);

  // 取得 userId
  let userId = "";
  try {
    const profile = await liff.getProfile();
    userId = profile.userId;
    appendLog("✔️ 取得 userId：" + userId);
  } catch (err) {
    appendLog("❌ 取得 userId 失敗：" + err);
    return;
  }

  // 取得定位
  appendLog("📍 定位中...");
  let lat = "";
  let lng = "";
  try {
    const pos = await new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject);
    });
    lat = pos.coords.latitude;
    lng = pos.coords.longitude;
    appendLog(`✔️ 定位成功：${lat}, ${lng}`);
  } catch (err) {
    appendLog("❌ 定位失敗：" + err);
    return;
  }

  // 傳送到 n8n （POST）
  appendLog("📤 傳送資料到 n8n...");
  try {
    const res = await fetch(n8nWebhook, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        type,
        userId,
        lat,
        lng,
        ts: new Date().toISOString()
      }),
    });

    appendLog("✔️ 傳送完成，HTTP 狀態：" + res.status);
  } catch (err) {
    appendLog("❌ 傳送到 n8n 失敗：" + err);
  }
}


//---------------------------------------------------
// 綁定按鈕
//---------------------------------------------------
document.getElementById("btn-in").addEventListener("click", () => handleCheck("IN"));
document.getElementById("btn-out").addEventListener("click", () => handleCheck("OUT"));
