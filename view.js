"use strict";
const model = run();
const get = id => document.getElementById(id);
const percent = row => (100 * row.correct / row.total).toFixed(2) + "%";
const labels = Array.from({ length: 10 }, (_, i) => i);

function option(select, value, title) {
  select.add(new Option(title, value));
}

function table(target, heading, rows, selected = -1) {
  const head = target.createTHead().insertRow();
  for (const value of heading) {
    const cell = document.createElement("th");
    cell.scope = "col";
    cell.textContent = value;
    head.append(cell);
  }
  target.createTBody();
  rows.forEach((row, i) => {
    const tr = target.tBodies[0].insertRow();
    if (i === selected) tr.className = "selected";
    row.forEach((value, j) => {
      const td = tr.insertCell();
      td.textContent = value;
      if (target.id === "matrix" && j === i + 1) td.className = "diag";
    });
  });
}

get("split").textContent = `训练 ${model.train.length} 条，验证 ${model.validation[0].total} 条，锁定 K=${model.chosen}。`;
table(get("validation"), ["K", "命中", "准确率"],
  model.validation.map(row => [row.k, `${row.correct} / ${row.total}`, percent(row)]),
  candidates.indexOf(model.chosen));
candidates.forEach(k => option(get("k"), k, k));
get("k").value = model.chosen;
model.test.forEach((row, i) => option(get("sample"), i, `#${i + 1} · 标签 ${row.label}`));

function render() {
  const high = get("noise").value === "high";
  const sample = (high ? model.stress : model.test)[Number(get("sample").value)];
  const k = Number(get("k").value);
  const result = vote(rank(model.train, sample.x), k);
  get("prediction").textContent = `实际 ${sample.label} · 预测 ${result.label}`;
  get("segments").replaceChildren(...sample.x.map((value, i) => {
    const item = document.createElement("span");
    item.className = value >= .5 ? "seg lit" : "seg";
    item.textContent = `${"abcdefg"[i]} ${value.toFixed(2)}`;
    return item;
  }));
  get("votes").textContent = "票数 " + result.counts.map((n, label) => n ? `${label}：${n}` : "").filter(Boolean).join("，");
  get("nearest").textContent = "最近邻（标签 / 平方距离） " +
    result.neighbors.slice(0, 5).map(({ label, distance }) => `${label} / ${distance.toFixed(3)}`).join("，");
  const evaluations = high ? model.high : model.standard;
  get("metrics").textContent = evaluations.map(row => `K=${row.k}：${row.correct}/${row.total}（${percent(row)}）`).join("　") +
    `。混淆矩阵使用锁定的 K=${model.chosen}，行是真实标签，列是预测。`;
  get("matrix").replaceChildren();
  table(get("matrix"), ["实际 / 预测", ...labels],
    evaluations.find(row => row.k === model.chosen).matrix.map((row, label) => [label, ...row]));
}

const params = new URLSearchParams(location.search);
if (params.get("noise") === "high") get("noise").value = "high";
if (params.has("sample") && get("sample").querySelector(`option[value="${CSS.escape(params.get("sample"))}"]`)) {
  get("sample").value = params.get("sample");
}
for (const id of ["noise", "sample", "k"]) get(id).addEventListener("change", render);
render();
