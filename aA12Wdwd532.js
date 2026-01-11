<script>
let finalData = [];

const SHEET_URL = "https://script.google.com/macros/s/AKfycbx8zNHuFY35M44Jpnnmni6BR53i5Dc6SroQUp6RmdRrGhAdzsasfz_ko9ncii6R8kBzPQ/exec";

function replaceTemplate(text, name, pass){
  return text
    .replace(/\{\{\s*username\s*\}\}/gi, name)
    .replace(/\{\{\s*pass\s*\}\}/gi, pass || '');
}

function updateCountBadge(){
  document.getElementById('countBadge').textContent = finalData.length + " pesan";
}

document.getElementById("findUser").onclick = async () => {
  const rawUsers = document.getElementById("userData").value.trim();
  const tpl = document.getElementById("template").value.trim();
  const searchRaw = document.getElementById("waSearch").value;

  const resultsDiv = document.getElementById("results");
  resultsDiv.innerHTML = "";

  const searchList = searchRaw.split(/\n+/).map(x=>x.trim()).filter(Boolean);
  if(!rawUsers || !tpl || searchList.length === 0){
    alert("Input belum lengkap.");
    return;
  }

  // ==================================
  // 1️⃣ PROSES DATA USER + SIMPAN
  // ==================================
  const users = rawUsers
    .split(/\n+/).map(line => line.trim())
    .map(line => {
      const [username, wa, pass] = line.split(",").map(x=>x.trim());
      return { username, wa, pass };
    });

  // SIMPAN KE GOOGLE SHEETS
  try {
    await fetch(SHEET_URL, {
      method: "POST",
      mode: "no-cors",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ users })
    });
    console.log("Data user berhasil dikirim ke Google Sheet");
  } catch (err) {
    console.error("Gagal kirim data user:", err);
  }

  // ==================================
  // 2️⃣ LANJUT BUAT PREVIEW
  // ==================================
  finalData = [];

  for(const item of searchList){
    const key = item.replace(/\D/g,"");
    const found = users.find(u =>
      u.wa.replace(/\D/g,"").endsWith(key)
    );

    if(found){
      const msg = replaceTemplate(tpl, found.username, found.pass);
      finalData.push({
        wa: found.wa,
        username: found.username,
        pass: found.pass,
        message: msg
      });

      const card = document.createElement("div");
      card.className = "result-card";
      card.innerHTML = `
        <div class="result-wa">${found.wa} — @${found.username}</div>
        <div class="result-msg">${msg.replace(/</g,"&lt;")}</div>
      `;
      resultsDiv.appendChild(card);
    }
  }

  updateCountBadge();
};
</script>
