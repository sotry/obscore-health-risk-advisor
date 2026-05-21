const fields = [
  "age",
  "sex",
  "height",
  "weight",
  "waist",
  "hba1c",
  "glucose",
  "triglycerides",
  "hdl",
  "ldl",
  "crp",
  "alt",
  "creatinine",
  "sbp",
  "dbp",
  "heartRate",
  "smoking",
  "activity",
  "stress"
];

const stateLabels = {
  low: { label: "低め", className: "" },
  moderate: { label: "要注意", className: "warn" },
  high: { label: "高リスク傾向", className: "alert" }
};

function numberValue(id) {
  const value = document.getElementById(id).value;
  return value === "" ? null : Number(value);
}

function selectValue(id) {
  return document.getElementById(id).value;
}

function formatNumber(value, digits = 1) {
  return Number.isFinite(value) ? value.toFixed(digits) : "--";
}

function getInputs() {
  const height = numberValue("height");
  const weight = numberValue("weight");
  const waist = numberValue("waist");
  const bmi = height && weight ? weight / (height / 100) ** 2 : null;
  const whtr = height && waist ? waist / height : null;

  return {
    age: numberValue("age"),
    sex: selectValue("sex"),
    height,
    weight,
    waist,
    bmi,
    whtr,
    hba1c: numberValue("hba1c"),
    glucose: numberValue("glucose"),
    triglycerides: numberValue("triglycerides"),
    hdl: numberValue("hdl"),
    ldl: numberValue("ldl"),
    crp: numberValue("crp"),
    alt: numberValue("alt"),
    creatinine: numberValue("creatinine"),
    sbp: numberValue("sbp"),
    dbp: numberValue("dbp"),
    heartRate: numberValue("heartRate"),
    smoking: selectValue("smoking"),
    activity: selectValue("activity"),
    stress: selectValue("stress"),
    familyDiabetes: document.getElementById("familyDiabetes").checked,
    familyHeart: document.getElementById("familyHeart").checked
  };
}

function classifyMetric(name, value, input) {
  if (value === null || value === "") return null;

  const high = (message, score = 2) => ({ name, level: "high", score, message });
  const moderate = (message, score = 1) => ({ name, level: "moderate", score, message });

  switch (name) {
    case "BMI":
      if (value >= 30) return high(`BMI ${formatNumber(value)}: BMI基準では肥満域です。`);
      if (value >= 27) return moderate(`BMI ${formatNumber(value)}: OBSCORE論文の対象に近い過体重域です。`);
      if (value >= 25) return moderate(`BMI ${formatNumber(value)}: 日本基準では肥満域です。`);
      return null;
    case "WHtR":
      if (value >= 0.6) return high(`腰囲身長比 ${formatNumber(value, 2)}: 内臓脂肪リスクが強く疑われます。`);
      if (value >= 0.5) return moderate(`腰囲身長比 ${formatNumber(value, 2)}: 腹部肥満の確認が必要です。`);
      return null;
    case "HbA1c":
      if (value >= 6.5) return high(`HbA1c ${formatNumber(value)}%: 糖尿病型に相当する可能性があります。`);
      if (value >= 5.7) return moderate(`HbA1c ${formatNumber(value)}%: 血糖リスクの早期対策ゾーンです。`);
      return null;
    case "空腹時血糖":
      if (value >= 126) return high(`空腹時血糖 ${value} mg/dL: 糖尿病型に相当する可能性があります。`);
      if (value >= 100) return moderate(`空腹時血糖 ${value} mg/dL: 境界型として生活改善の優先度が上がります。`);
      return null;
    case "中性脂肪":
      if (value >= 300) return high(`中性脂肪 ${value} mg/dL: 脂肪肝・動脈硬化リスクに注意が必要です。`);
      if (value >= 150) return moderate(`中性脂肪 ${value} mg/dL: 食事内容と飲酒量の見直し候補です。`);
      return null;
    case "HDL":
      if (value < 35) return high(`HDL ${value} mg/dL: 保護的な脂質指標が低い状態です。`);
      if (value < 40) return moderate(`HDL ${value} mg/dL: 運動・禁煙で改善余地があります。`);
      return null;
    case "LDL":
      if (value >= 180) return high(`LDL ${value} mg/dL: 動脈硬化性疾患の評価を急ぎたい値です。`);
      if (value >= 140) return moderate(`LDL ${value} mg/dL: 脂質管理の相談対象です。`);
      return null;
    case "CRP":
      if (value >= 10) return high(`CRP ${formatNumber(value)} mg/L: 急性炎症を含め医療確認が必要です。`);
      if (value >= 3) return moderate(`CRP ${formatNumber(value)} mg/L: 慢性炎症リスクの文脈で確認します。`);
      return null;
    case "ALT":
      if (value >= 80) return high(`ALT ${value} U/L: 脂肪肝や肝障害の確認が必要です。`);
      if (value >= 40) return moderate(`ALT ${value} U/L: 肝脂肪・飲酒・薬剤影響を確認したい値です。`);
      return null;
    case "クレアチニン":
      if ((input.sex === "female" && value >= 1.1) || (input.sex === "male" && value >= 1.3) || value >= 1.4) {
        return high(`クレアチニン ${formatNumber(value, 2)} mg/dL: 腎機能評価を優先してください。`);
      }
      return null;
    case "血圧":
      if (input.sbp >= 160 || input.dbp >= 100) return high(`血圧 ${input.sbp}/${input.dbp} mmHg: 高血圧管理の優先度が高い状態です。`);
      if (input.sbp >= 130 || input.dbp >= 80) return moderate(`血圧 ${input.sbp}/${input.dbp} mmHg: 家庭血圧を含めて確認したい値です。`);
      return null;
    case "安静時心拍数":
      if (value >= 100) return high(`安静時心拍数 ${value} bpm: 体調・薬剤・不整脈を含め確認してください。`);
      if (value >= 80) return moderate(`安静時心拍数 ${value} bpm: 睡眠・ストレス・運動習慣の影響を見ます。`);
      return null;
    case "喫煙":
      if (value === "current") return high("現在喫煙あり: 心血管・がん・血栓リスクの主要因です。");
      if (value === "past") return moderate("喫煙歴あり: 心血管リスク評価では重要な背景因子です。");
      return null;
    case "身体活動":
      if (value === "low") return moderate("身体活動が低い: 血糖・脂質・血圧の改善余地が大きい項目です。");
      return null;
    case "社会経済・生活ストレス":
      if (value === "high") return moderate("生活ストレスが高い: 睡眠、食行動、通院継続に影響しやすい因子です。");
      return null;
    default:
      return null;
  }
}

function buildRisk(input) {
  const factors = [
    classifyMetric("BMI", input.bmi, input),
    classifyMetric("WHtR", input.whtr, input),
    classifyMetric("HbA1c", input.hba1c, input),
    classifyMetric("空腹時血糖", input.glucose, input),
    classifyMetric("中性脂肪", input.triglycerides, input),
    classifyMetric("HDL", input.hdl, input),
    classifyMetric("LDL", input.ldl, input),
    classifyMetric("CRP", input.crp, input),
    classifyMetric("ALT", input.alt, input),
    classifyMetric("クレアチニン", input.creatinine, input),
    classifyMetric("血圧", input.sbp && input.dbp ? `${input.sbp}/${input.dbp}` : null, input),
    classifyMetric("安静時心拍数", input.heartRate, input),
    classifyMetric("喫煙", input.smoking, input),
    classifyMetric("身体活動", input.activity, input),
    classifyMetric("社会経済・生活ストレス", input.stress, input)
  ].filter(Boolean);

  if (input.age >= 65) factors.push({ name: "年齢", level: "moderate", score: 1, message: `年齢 ${input.age}歳: 心血管・腎疾患リスク評価の重みが増します。` });
  if (input.familyDiabetes) factors.push({ name: "家族歴", level: "moderate", score: 1, message: "糖尿病の家族歴あり: 血糖指標のフォローを優先します。" });
  if (input.familyHeart) factors.push({ name: "家族歴", level: "moderate", score: 1, message: "心疾患の家族歴あり: 血圧・脂質の管理目標を医師と確認してください。" });

  const score = factors.reduce((sum, item) => sum + item.score, 0);
  const highCount = factors.filter((item) => item.level === "high").length;
  const level = highCount >= 2 || score >= 8 ? "high" : score >= 3 ? "moderate" : "low";
  return { factors, score, level };
}

function buildDomains(input) {
  return [
    {
      label: "血糖",
      value: Math.max(
        input.hba1c ? scale(input.hba1c, 5.4, 7.5) : 0,
        input.glucose ? scale(input.glucose, 90, 150) : 0,
        input.familyDiabetes ? 38 : 0
      )
    },
    {
      label: "脂質",
      value: Math.max(
        input.triglycerides ? scale(input.triglycerides, 120, 300) : 0,
        input.ldl ? scale(input.ldl, 110, 180) : 0,
        input.hdl ? scale(60 - input.hdl, 10, 35) : 0
      )
    },
    {
      label: "血圧",
      value: Math.max(input.sbp ? scale(input.sbp, 120, 160) : 0, input.dbp ? scale(input.dbp, 75, 100) : 0)
    },
    {
      label: "肝腎",
      value: Math.max(input.alt ? scale(input.alt, 30, 90) : 0, input.creatinine ? scale(input.creatinine, 0.9, 1.6) : 0)
    },
    {
      label: "炎症",
      value: input.crp ? scale(input.crp, 1, 10) : 0
    },
    {
      label: "生活",
      value: Math.max(
        input.smoking === "current" ? 88 : input.smoking === "past" ? 45 : 0,
        input.activity === "low" ? 58 : 0,
        input.stress === "high" ? 48 : 0
      )
    },
    {
      label: "体格",
      value: Math.max(input.bmi ? scale(input.bmi, 24, 35) : 0, input.whtr ? scale(input.whtr, 0.48, 0.65) : 0)
    }
  ];
}

function scale(value, low, high) {
  return Math.max(0, Math.min(100, ((value - low) / (high - low)) * 100));
}

function drawRadar(domains) {
  const canvas = document.getElementById("riskCanvas");
  const ctx = canvas.getContext("2d");
  const width = canvas.width;
  const height = canvas.height;
  const cx = width / 2;
  const cy = height / 2 + 8;
  const radius = Math.min(width, height) * 0.34;

  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = "#fbfdfe";
  ctx.fillRect(0, 0, width, height);

  ctx.font = "14px Segoe UI, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  for (let ring = 1; ring <= 4; ring += 1) {
    ctx.beginPath();
    domains.forEach((_, index) => {
      const point = radarPoint(index, domains.length, cx, cy, (radius * ring) / 4);
      if (index === 0) ctx.moveTo(point.x, point.y);
      else ctx.lineTo(point.x, point.y);
    });
    ctx.closePath();
    ctx.strokeStyle = ring === 4 ? "#8fa1ad" : "#d9e1e7";
    ctx.stroke();
  }

  domains.forEach((domain, index) => {
    const end = radarPoint(index, domains.length, cx, cy, radius);
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.lineTo(end.x, end.y);
    ctx.strokeStyle = "#e5ebef";
    ctx.stroke();

    const label = radarPoint(index, domains.length, cx, cy, radius + 34);
    ctx.fillStyle = "#344454";
    ctx.fillText(domain.label, label.x, label.y);
  });

  ctx.beginPath();
  domains.forEach((domain, index) => {
    const point = radarPoint(index, domains.length, cx, cy, (radius * domain.value) / 100);
    if (index === 0) ctx.moveTo(point.x, point.y);
    else ctx.lineTo(point.x, point.y);
  });
  ctx.closePath();
  ctx.fillStyle = "rgba(15, 118, 110, 0.22)";
  ctx.strokeStyle = "#0f766e";
  ctx.lineWidth = 3;
  ctx.fill();
  ctx.stroke();
  ctx.lineWidth = 1;

  domains.forEach((domain, index) => {
    const point = radarPoint(index, domains.length, cx, cy, (radius * domain.value) / 100);
    ctx.beginPath();
    ctx.arc(point.x, point.y, 4, 0, Math.PI * 2);
    ctx.fillStyle = domain.value >= 70 ? "#d94a38" : domain.value >= 40 ? "#c27803" : "#0f766e";
    ctx.fill();
  });

  ctx.fillStyle = "#607080";
  ctx.fillText("教育用プロファイル。公式OBSCORE係数による個別推定ではありません。", cx, 24);
}

function radarPoint(index, total, cx, cy, radius) {
  const angle = -Math.PI / 2 + (index * Math.PI * 2) / total;
  return { x: cx + Math.cos(angle) * radius, y: cy + Math.sin(angle) * radius };
}

function render() {
  const input = getInputs();
  const risk = buildRisk(input);
  const domains = buildDomains(input);
  const completion = getCompletion(input);

  document.getElementById("bmiValue").textContent = formatNumber(input.bmi);
  document.getElementById("whtrValue").textContent = formatNumber(input.whtr, 2);
  document.getElementById("completionValue").textContent = `${completion}%`;
  document.getElementById("riskLevel").textContent = stateLabels[risk.level].label;
  document.getElementById("riskLevel").style.color = risk.level === "high" ? "#d94a38" : risk.level === "moderate" ? "#c27803" : "#2f7d32";

  drawRadar(domains);
  renderFactors(risk.factors);
  renderActions(input, risk);
  renderPrompt(input, risk);
}

function getCompletion(input) {
  const required = [
    input.age,
    input.sex,
    input.height,
    input.weight,
    input.waist,
    input.hba1c,
    input.glucose,
    input.triglycerides,
    input.hdl,
    input.ldl,
    input.crp,
    input.alt,
    input.creatinine,
    input.sbp,
    input.dbp,
    input.heartRate,
    input.smoking,
    input.activity,
    input.stress,
    input.familyDiabetes || input.familyHeart ? "family" : ""
  ];
  const filled = required.filter((value) => value !== null && value !== "").length;
  return Math.round((filled / required.length) * 100);
}

function renderFactors(factors) {
  const list = document.getElementById("riskFactors");
  list.replaceChildren();
  if (factors.length === 0) {
    const li = document.createElement("li");
    li.textContent = "入力済み項目では大きな注意信号はありません。未入力項目がある場合は追加してください。";
    list.append(li);
    return;
  }

  factors
    .sort((a, b) => b.score - a.score)
    .slice(0, 8)
    .forEach((factor) => {
      const li = document.createElement("li");
      const tag = document.createElement("span");
      tag.className = `tag ${stateLabels[factor.level].className}`;
      tag.textContent = factor.name;
      li.append(tag, document.createTextNode(factor.message));
      list.append(li);
    });
}

function renderActions(input, risk) {
  const actions = document.getElementById("actions");
  actions.replaceChildren();
  const items = [];

  if (risk.level === "high") {
    items.push("内分泌内科、循環器内科、肝臓内科のいずれかで、検査値全体を持参して相談してください。");
  }
  if ((input.hba1c && input.hba1c >= 5.7) || (input.glucose && input.glucose >= 100)) {
    items.push("主食量を毎食で一定にし、低GIの炭水化物、野菜、たんぱく質を先に食べる構成へ寄せます。");
  }
  if ((input.triglycerides && input.triglycerides >= 150) || (input.alt && input.alt >= 40)) {
    items.push("甘い飲料、夜食、アルコール頻度を先に調整し、脂肪肝リスクを医師に確認します。");
  }
  if ((input.sbp && input.sbp >= 130) || (input.dbp && input.dbp >= 80)) {
    items.push("家庭血圧を朝晩7日間記録し、DASH食に近い減塩・高カリウム食を検討します。");
  }
  if (input.activity === "low" || (input.bmi && input.bmi >= 25)) {
    items.push("週150分の中等度有酸素運動と週2回の筋力トレーニングを、関節に無理のない種目から開始します。");
  }
  if (input.smoking === "current") {
    items.push("禁煙外来を含めた支援を検討してください。喫煙はOBSCORE関連疾患の複数に重なります。");
  }
  if (input.bmi && input.bmi >= 27 && risk.level !== "low") {
    items.push("GLP-1/GIP関連薬の適応可能性は、BMI、合併症、既往歴、国の基準で変わるため医師に最新基準を確認してください。");
  }
  if (items.length === 0) {
    items.push("現時点では、未入力の血液検査と腰囲を追加し、公式OBSCOREで10年リスクを確認するのが次の一手です。");
  }

  items.slice(0, 6).forEach((item) => {
    const li = document.createElement("li");
    li.textContent = item;
    actions.append(li);
  });
}

function renderPrompt(input, risk) {
  const lines = [
    "# OBSCORE健康リスクアドバイザーへの相談",
    "",
    "Google検索グラウンディングをオンにし、OBSCORE、GLP-1/GIP薬、各国肥満治療ガイドラインの最新情報を確認してから回答してください。",
    "",
    "## 入力データ",
    `年齢: ${input.age ?? "未入力"}`,
    `性別: ${input.sex || "未入力"}`,
    `身長/体重/腰囲: ${input.height ?? "--"} cm / ${input.weight ?? "--"} kg / ${input.waist ?? "--"} cm`,
    `BMI: ${formatNumber(input.bmi)}、腰囲身長比: ${formatNumber(input.whtr, 2)}`,
    `HbA1c: ${input.hba1c ?? "--"}%、空腹時血糖: ${input.glucose ?? "--"} mg/dL`,
    `TG/HDL/LDL: ${input.triglycerides ?? "--"} / ${input.hdl ?? "--"} / ${input.ldl ?? "--"} mg/dL`,
    `CRP: ${input.crp ?? "--"} mg/L、ALT: ${input.alt ?? "--"} U/L、Cr: ${input.creatinine ?? "--"} mg/dL`,
    `血圧: ${input.sbp ?? "--"}/${input.dbp ?? "--"} mmHg、心拍数: ${input.heartRate ?? "--"} bpm`,
    `喫煙: ${input.smoking || "未入力"}、身体活動: ${input.activity || "未入力"}、生活ストレス: ${input.stress || "未入力"}`,
    `家族歴: 糖尿病 ${input.familyDiabetes ? "あり" : "なし/未入力"}、心疾患 ${input.familyHeart ? "あり" : "なし/未入力"}`,
    "",
    "## このアプリでの教育用整理",
    `リスク傾向: ${stateLabels[risk.level].label}`,
    `注目因子: ${risk.factors.map((factor) => factor.name).slice(0, 6).join("、") || "大きな注意信号なし"}`,
    "",
    "## 依頼",
    "医学的確定診断ではなく、OBSCOREの20指標に沿って、注目リスク、優先アクション、受診相談先、最新エビデンスを整理してください。"
  ];
  document.getElementById("gemPrompt").value = lines.join("\n");
}

function parseTextToFields(text) {
  const patterns = [
    ["hba1c", /hba1c[^0-9]*([0-9]+(?:\.[0-9]+)?)/i],
    ["glucose", /(?:空腹時血糖|血糖|glucose)[^0-9]*([0-9]+(?:\.[0-9]+)?)/i],
    ["triglycerides", /(?:中性脂肪|トリグリセリド|tg)[^0-9]*([0-9]+(?:\.[0-9]+)?)/i],
    ["hdl", /hdl[^0-9]*([0-9]+(?:\.[0-9]+)?)/i],
    ["ldl", /ldl[^0-9]*([0-9]+(?:\.[0-9]+)?)/i],
    ["crp", /crp[^0-9]*([0-9]+(?:\.[0-9]+)?)/i],
    ["alt", /(?:alt|gpt)[^0-9]*([0-9]+(?:\.[0-9]+)?)/i],
    ["creatinine", /(?:クレアチニン|creatinine|cr\b)[^0-9]*([0-9]+(?:\.[0-9]+)?)/i],
    ["sbp", /(?:収縮期血圧|最高血圧|sbp)[^0-9]*([0-9]+(?:\.[0-9]+)?)/i],
    ["dbp", /(?:拡張期血圧|最低血圧|dbp)[^0-9]*([0-9]+(?:\.[0-9]+)?)/i],
    ["heartRate", /(?:心拍数|脈拍|heart rate)[^0-9]*([0-9]+(?:\.[0-9]+)?)/i],
    ["height", /(?:身長|height)[^0-9]*([0-9]+(?:\.[0-9]+)?)/i],
    ["weight", /(?:体重|weight)[^0-9]*([0-9]+(?:\.[0-9]+)?)/i],
    ["waist", /(?:腰囲|waist)[^0-9]*([0-9]+(?:\.[0-9]+)?)/i]
  ];

  patterns.forEach(([id, pattern]) => {
    const match = text.match(pattern);
    if (match) document.getElementById(id).value = match[1];
  });
  render();
}

function fillSample() {
  const sample = {
    age: 48,
    sex: "male",
    height: 171,
    weight: 84,
    waist: 96,
    hba1c: 6.1,
    glucose: 112,
    triglycerides: 218,
    hdl: 38,
    ldl: 146,
    crp: 2.8,
    alt: 52,
    creatinine: 1.02,
    sbp: 138,
    dbp: 86,
    heartRate: 78,
    smoking: "past",
    activity: "low",
    stress: "medium"
  };
  Object.entries(sample).forEach(([id, value]) => {
    document.getElementById(id).value = value;
  });
  document.getElementById("familyDiabetes").checked = true;
  document.getElementById("familyHeart").checked = false;
  render();
}

fields.forEach((id) => {
  document.getElementById(id).addEventListener("input", render);
  document.getElementById(id).addEventListener("change", render);
});
document.getElementById("familyDiabetes").addEventListener("change", render);
document.getElementById("familyHeart").addEventListener("change", render);
document.getElementById("sampleBtn").addEventListener("click", fillSample);
document.getElementById("parseBtn").addEventListener("click", () => parseTextToFields(document.getElementById("rawText").value));
document.getElementById("copyPromptBtn").addEventListener("click", async () => {
  const prompt = document.getElementById("gemPrompt");
  prompt.select();
  await navigator.clipboard.writeText(prompt.value).catch(() => document.execCommand("copy"));
});
document.getElementById("fileInput").addEventListener("change", async (event) => {
  const file = event.target.files[0];
  if (!file) return;
  if (file.type.startsWith("text/") || file.name.endsWith(".csv")) {
    const text = await file.text();
    document.getElementById("rawText").value = text.slice(0, 6000);
    parseTextToFields(text);
  } else {
    document.getElementById("rawText").value = `${file.name} を選択しました。画像/PDFの数値はGeminiなどのマルチモーダルAIで読み取り、この欄へ貼り付けてください。`;
  }
});

render();
