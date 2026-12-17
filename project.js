const form = document.querySelector("#projectForm");
const preview = document.querySelector("#preview");
const months = [10, 11, 12, 1, 2, 3, 4, 5, 6, 7, 8, 9];
const language = document.querySelector("#language");
function translate(th, en) {
  return language.value === "th" ? th : en;
}

const isSummary = document.body.dataset.form === "summary";
const details = {
  title: ["ชื่อโครงการ", "Project name"], rationale: ["หลักการและเหตุผล", "Rationale"], objectives: ["วัตถุประสงค์", "Objectives"],
  date: ["วันที่จัดกิจกรรม/โครงการ", "Activity date or period"], venue: ["สถานที่จัดกิจกรรม/โครงการ", "Venue"], participants: ["จำนวนผู้เข้าร่วม", "Participant counts"],
  audience: ["กลุ่มเป้าหมาย", "Target groups"], club: ["ชื่อชมรม", "Club name"], academic: ["ปีการศึกษา (พ.ศ.)", "Academic year (B.E.)"],
  fiscal: ["ปีงบประมาณ (พ.ศ.)", "Fiscal year (B.E.)"]
};
if (isSummary) {
  for (const key of ["club", "academic", "fiscal"]) delete details[key];
  details.venue = ["สถานที่จัดโครงการ", "Venue"];
}
const groups = isSummary ? summaryGroups : {
  team: { title: ["ผู้รับผิดชอบโครงการ", "Project team"], item: ["สมาชิก", "member"], fields: [["หลักสูตร", "Program"], ["รหัสนักศึกษา", "Student ID"], ["ชื่อ – สกุล", "Full name"], ["ตำแหน่ง", "Position"]], count: 2 },
  plan: { title: ["แผนการดำเนินงาน", "Implementation plan"], item: ["กิจกรรม", "activity"], fields: [["กิจกรรม/ขั้นตอนการดำเนินงาน", "Activity or step"], ["ผู้รับผิดชอบ", "Responsible person"]], count: 3 },
  indicators: { title: ["ตัวชี้วัด", "Performance indicators"], item: ["ตัวชี้วัด", "indicator"], fields: [["ตัวชี้วัด", "Indicator"], ["เป้าหมาย", "Target"], ["หน่วยนับ", "Unit"]], count: 1, minimum: 1 },
  costs: { title: ["งบประมาณที่ขอรับการสนับสนุน", "Requested budget"], item: ["รายการค่าใช้จ่าย", "expense"], fields: [["หมวด", "Category"], ["รายละเอียดค่าใช้จ่าย", "Description"], ["จำนวน", "Quantity"], ["จำนวนเงิน (บาท)", "Amount (THB)"]], count: 1, minimum: 1 }
};
const defaults = isSummary ? {} : { academic: "2569", fiscal: "2570" };
const sample = {
  ...defaults,
  title: "เวิร์กช็อปการเล่นดนตรีเป็นวง",
  rationale: "ชมรมจัดกิจกรรมให้นักศึกษาชั้นปีที่ 1 ได้ฝึกเล่นดนตรีร่วมกับรุ่นพี่และเพื่อนต่างเครื่องดนตรี",
  objectives: "ฝึกรักษาจังหวะ\nฝึกฟังเสียงเครื่องดนตรีอื่นในวง\nร่วมกันบรรเลงเพลงหนึ่งเพลง",
  date: "2027-02-14", venue: "ห้องซ้อมดนตรี คณะ ICT",
  participants: [["ผู้เข้าร่วม", "30", "คน"], ["คณะทำงาน", "5", "คน"]], audience: [["นักศึกษาชั้นปีที่ 1", "30", "คน"]],
  club: "Music Club",
  team: [["ICT", "6800001", "สมชาย ตัวอย่าง", "ประธานชมรม"], ["DST", "6800002", "สมหญิง ตัวอย่าง", "เหรัญญิก"]],
  plan: [["เตรียมเครื่องดนตรี", "ประธานชมรม", 12, 1], ["จัดอบรม", "คณะทำงาน", 2], ["สรุปผล", "เหรัญญิก", 2, 3]],
  indicators: [["จำนวนผู้เข้าร่วม", "30", "คน"], ["ความพึงพอใจ", "85", "ร้อยละ"]],
  costs: [["ค่าอาหาร", "อาหารกลางวัน", "35 ชุด", "2450"], ["ค่าวัสดุ", "เอกสาร", "30 ชุด", "300"]]
};

const englishSample = {
  ...sample,
  title: "Playing in a Band",
  rationale: "First-year students will rehearse with experienced musicians and learn to play together.",
  objectives: "Keep a steady beat\nListen to other instruments\nPerform one song together",
  venue: "Faculty of ICT music room",
  participants: [["Participants", "30", "people"], ["Organizers", "5", "people"]],
  audience: [["First-year students", "30", "people"]],
  team: [["ICT", "6800001", "Somchai Example", "Club president"], ["DST", "6800002", "Somying Example", "Treasurer"]],
  plan: [["Prepare instruments", "Club president", 12, 1], ["Run workshop", "Project team", 2], ["Review results", "Treasurer", 2, 3]],
  indicators: [["Attendance", "30", "Students"], ["Satisfaction", "85", "Percent"]],
  costs: [["Meals", "Lunch", "35 meals", "2450"], ["Materials", "Handouts", "30 sets", "300"]]
};

function addRow(key, values = []) {
  const group = groups[key];
  const card = document.createElement("div");
  card.className = "person-card";
  group.fields.forEach((label, index) => {
    const wrapper = document.createElement("label");
    const value = values[index] ?? "";
    let control;
    if (key === "team" && index === 0) {
      control = document.createElement("select");
      control.add(new Option(translate("เลือกหลักสูตร", "Select program"), ""));
      for (const program of ["ICT", "DST"]) control.add(new Option(program, program));
      // Keep older free-text programs visible when reopening a saved proposal.
      if (value && !["ICT", "DST"].includes(value)) control.add(new Option(value, value));
    } else {
      control = document.createElement("input");
      if (key === "costs" && index >= 3) {
        control.type = "number";
        control.min = "0";
        control.step = "0.01";
      }
    }
    control.value = value;
    wrapper.append(translate(...label), control);
    card.append(wrapper);
  });
  if (key === "plan") {
    card.insertAdjacentHTML("beforeend", `<div class="months">${months.map(month =>
      `<label class="check-field"><input type="checkbox" value="${month}" ${values.slice(2).includes(month) ? "checked" : ""}>${new Date(2000, month - 1).toLocaleString(language.value, {month:"short"})}</label>`
    ).join("")}</div>`);
  }
  const remove = document.createElement("button");
  remove.type = "button";
  remove.className = "danger";
  remove.textContent = translate("ลบ", "Remove ") + translate(...group.item);
  const container = document.getElementById(key);
  function updateRemoval() {
    if (!group.minimum) return;
    for (const button of container.querySelectorAll("button")) {
      button.hidden = container.childElementCount <= group.minimum;
    }
  }
  remove.onclick = () => {
    card.remove();
    updateRemoval();
    render();
  };
  card.append(remove);
  container.append(card);
  updateRemoval();
}

const listFields = {
  objectives: { minimum: 3, add: ["เพิ่มวัตถุประสงค์", "Add objective"] },
  participants: { minimum: 1, add: ["เพิ่มจำนวนผู้เข้าร่วม", "Add participant count"] },
  audience: { minimum: 1, add: ["เพิ่มกลุ่มเป้าหมาย", "Add target group"] }
};

function addList(fields, key, value = "") {
  const { minimum, add } = listFields[key];
  const hint = key === "objectives" ? translate(" (อย่างน้อย 3 ข้อ)", " (at least 3)") : "";
  const section = document.createElement("fieldset");
  section.innerHTML = `<legend>${translate(...details[key])}${hint}</legend>
    <div class="list-items"></div>
    <button type="button" class="secondary">${translate(...add)}</button>`;
  fields.append(section);
  const list = section.querySelector(".list-items");

  function renumber() {
    Array.from(list.children).forEach((row, index) => {
      row.querySelector("span").textContent = translate("ข้อ ", "Item ") + (index + 1);
      const remove = row.querySelector("button");
      remove.hidden = list.children.length <= minimum;
      remove.setAttribute("aria-label", translate("ลบข้อ ", "Remove item ") + (index + 1));
    });
  }

  function appendItem([text, count = "", unit = ""]) {
    const row = document.createElement("div");
    row.className = "list-row";
    row.innerHTML = `<label><span></span><input name="${key}" ${key === "objectives" ? "required" : ""}></label>
      <button type="button" class="danger">${translate("ลบ", "Remove")}</button>`;
    const input = row.querySelector("input");
    input.value = text;
    if (key !== "objectives") {
      row.classList.add("count-row");
      row.insertAdjacentHTML("beforeend", `<div class="grid-2">
        <label>${translate("จำนวน", "Count")}<input type="number" min="0" step="1"></label>
        <label>${translate("หน่วยนับ", "Unit")}<input type="text"></label>
      </div>`);
      const [quantity, measure] = row.querySelectorAll(".grid-2 input");
      quantity.value = count;
      measure.value = unit;
    }
    row.querySelector("button").onclick = () => {
      row.remove();
      renumber();
      render();
    };
    list.append(row);
    return input;
  }

  // Earlier files stored one free-text description per line.
  const lines = Array.isArray(value) ? value : value.split(/\r?\n/).map(text => [text]);
  while (lines.length < minimum) lines.push([""]);
  lines.forEach(appendItem);
  renumber();
  section.querySelector(".secondary").onclick = () => {
    appendItem([""]).focus();
    renumber();
    render();
  };
}

const dateOptions = {
  day: "numeric", month: "long", year: "numeric", timeZone: "UTC"
};
const thaiDate = new Intl.DateTimeFormat("th-TH-u-ca-buddhist", dateOptions);
const englishDate = new Intl.DateTimeFormat("en-GB", dateOptions);

function formatDate(date) {
  return translate(thaiDate, englishDate).format(date);
}

function addDate(fields, value = "") {
  const section = document.createElement("div");
  section.innerHTML = `<label>${translate(...details.date)}<input type="date" name="date"></label>
    <label class="check-field"><input type="checkbox">${translate("ระบุช่วงวันที่หรือพิมพ์วันที่เอง", "Enter a date range or type a date manually")}</label>`;
  const picker = section.querySelector("[name=date]");
  const manual = section.querySelector("[type=checkbox]");
  picker.value = value;
  let chosen = picker.value;
  let custom = "";
  if (value && !chosen) {
    manual.checked = true;
    picker.type = "text";
    picker.value = value;
  }
  manual.onchange = () => {
    if (manual.checked) {
      chosen = picker.value;
      picker.type = "text";
      picker.value = custom || (chosen && formatDate(new Date(chosen)));
    } else {
      custom = picker.value;
      picker.type = "date";
      picker.value = chosen;
    }
    render();
  };
  fields.append(section);
}

function load(data) {
  document.documentElement.lang = language.value;
  document.querySelectorAll("[data-th]").forEach(element => {
    element.textContent = element.dataset[language.value];
  });
  document.title = "ICT SMO " + document.querySelector("h1").textContent;
  form.innerHTML = `<fieldset><legend>${translate("รายละเอียดโครงการ", "Project details")}</legend></fieldset>`;
  const fields = form.firstElementChild;
  for (const [key, label] of Object.entries(details)) {
    if (key in listFields) {
      addList(fields, key, data[key]);
      continue;
    }
    if (key === "date") {
      addDate(fields, data.date);
      continue;
    }
    const control = document.createElement(key === "rationale" ? "textarea" : "input");
    control.name = key;
    control.value = data[key] ?? "";
    if (key === "fiscal" || key === "academic") {
      control.inputMode = "numeric";
      control.pattern = "[0-9]{4}";
    }
    const wrapper = document.createElement("label");
    wrapper.append(translate(...label), control);
    fields.append(wrapper);
  }
  for (const [key, group] of Object.entries(groups)) {
    const section = document.createElement("fieldset");
    const hint = group.minimum ? translate(" (อย่างน้อย 1 รายการ)", " (at least 1)") : "";
    section.innerHTML = `<legend>${translate(...group.title)}${hint}</legend><div id="${key}"></div>
      <button type="button" class="secondary">${translate("เพิ่ม", "Add ")}${translate(...group.item)}</button>`;
    form.append(section);
    section.querySelector("button").onclick = () => {
      addRow(key);
      render();
    };
    const entries = data[key] ?? Array(group.count).fill([]);
    for (const row of entries) addRow(key, row);
    if (group.minimum && !entries.length) addRow(key);
  }
  if (isSummary) addEvaluation(data);
  form.insertAdjacentHTML("beforeend", `<div class="form-footer"><button type="button" class="danger">${translate("ล้างข้อมูล", "Clear form")}</button></div>`);
  form.querySelector(".form-footer button").onclick = () => load(defaults);
  render();
}

function collect() {
  const values = new FormData(form);
  const data = Object.fromEntries(values);
  data.objectives = values.getAll("objectives").join("\n");
  for (const key of ["participants", "audience"]) {
    data[key] = Array.from(form.querySelectorAll(`[name="${key}"]`), input =>
      Array.from(input.closest(".count-row").querySelectorAll("input"), field => field.value));
  }
  for (const key of Object.keys(groups)) {
    data[key] = Array.from(form.querySelectorAll(`#${key} .person-card`), card => [
      ...Array.from(card.querySelectorAll("select, input:not([type=checkbox])"), input => input.value),
      ...Array.from(card.querySelectorAll("input:checked"), input => Number(input.value))
    ]);
  }
  if (isSummary) {
    data.photos = collectPhotos();
  }
  return data;
}

function escapeText(value) {
  return String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
}

function numbered(value, section, minimum) {
  const lines = value.split("\n");
  return Array.from({length: Math.max(minimum, lines.length)}, (_, i) =>
    `<p class="item">${section}.${i + 1}. ${lines[i] || ""}</p>`).join("");
}

function countList(entries, section, offset = 0) {
  return entries.map(([name, count, unit], index) => {
    const text = [name, count, unit].filter(Boolean).join(" ");
    return `<p class="item">${section}.${offset + index + 1}. ${escapeText(text)}</p>`;
  }).join("");
}

function rows(key, data, cells) {
  return Array.from({length: Math.max(groups[key].count, data.length)}, (_, i) => {
    const row = data[i] ?? Array(groups[key].fields.length).fill("");
    return "<tr>" + cells(row, i).map(value => `<td>${escapeText(value)}</td>`).join("") + "</tr>";
  }).join("");
}

const currency = new Intl.NumberFormat("en-US", {minimumFractionDigits: 2, maximumFractionDigits: 2});
function render() {
  for (const input of form.querySelectorAll('[name="objectives"]')) {
    input.setCustomValidity(input.value.trim() ? "" : translate("กรุณากรอกวัตถุประสงค์ข้อนี้", "Please enter this objective."));
  }
  const data = collect();
  for (const key of ["indicators", "costs"]) {
    const complete = data[key].some(row => row.every(value => value.trim()));
    const message = translate("กรุณากรอกข้อมูลให้ครบอย่างน้อย 1 รายการ", "Complete at least one row.");
    document.querySelector(`#${key} input`).setCustomValidity(complete ? "" : message);
  }
  const info = Object.fromEntries(Object.keys(details)
    .filter(key => typeof data[key] === "string")
    .map(key => [key, escapeText(data[key])]));
  const picker = form.elements.namedItem("date");
  if (picker.valueAsDate) info.date = formatDate(picker.valueAsDate);
  const previous = /^\d{4}$/.test(info.fiscal) ? Number(info.fiscal) - 1 : "";
  const logo = '<img class="document-logo" src="assets/logo.png" alt="MU ICT Student Association">';
  const label = key => translate(...details[key]);
  const column = (key, index) => translate(...groups[key].fields[index]);
  const introduction = `
    <article class="paper" lang="${language.value}">
      ${logo}
      <p><b>1. ${label("title")}:</b> ${info.title}</p>
      <p><b>2. ${label("rationale")}:</b> ${info.rationale}</p>
      <h3>3. ${label("objectives")}</h3>${numbered(info.objectives, 3, 3)}
      <p><b>4. ${label("date")}:</b> ${info.date}</p>
      <p><b>5. ${label("venue")}:</b> ${info.venue}</p>`;
  if (isSummary) {
    renderSummary(data, introduction, logo);
    return;
  }
  const total = data.costs.reduce((sum, row) => sum + Math.round(Number(row[3]) * 100), 0);
  const club = info.club || "___________";
  const organizer = translate(
    `ชมรม ${club} ภายใต้สโมสรนักศึกษาคณะเทคโนโลยีสารสนเทศและการสื่อสาร ปีการศึกษา ${info.academic}`,
    `${club}, Faculty of Information and Communication Technology Student Association, Academic Year B.E. ${info.academic}`
  );
  preview.innerHTML = `${introduction}
      <h3>6. ${label("participants")}</h3>${countList(data.participants, 6)}
      <h3>7. ${label("audience")}</h3>${countList(data.audience, 7)}
      <p><b>8. ${translate("รับผิดชอบหลัก", "Organizing club")}:</b> ${organizer}</p>
      <table class="document-table">
        <thead><tr><th>${column("team", 0)}</th><th>${column("team", 1)}</th><th style="width:35%">${column("team", 2)}</th><th>${column("team", 3)}</th></tr></thead>
        <tbody>${rows("team", data.team, row => row)}</tbody>
      </table>
    </article>
    <article class="paper" lang="${language.value}">
      ${logo}
      <h3>9. ${translate(...groups.plan.title)}</h3>
      <table class="document-table schedule">
        <thead>
          <tr><th rowspan="4" style="width:30%">${column("plan", 0)}</th><th rowspan="4" style="width:20%">${column("plan", 1)}</th><th colspan="12">${translate("ปีงบประมาณ", "Fiscal year B.E.")} ${info.fiscal}</th></tr>
          <tr><th colspan="3">${translate("ปีพ.ศ.", "B.E.")} ${previous}</th><th colspan="9">${translate("ปีพ.ศ.", "B.E.")} ${info.fiscal}</th></tr>
          <tr><th colspan="3">${translate("เดือน", "Month")}</th><th colspan="9">${translate("เดือน", "Month")}</th></tr>
          <tr>${months.map(month => `<th>${month}</th>`).join("")}</tr>
        </thead>
        <tbody>${rows("plan", data.plan, ([task, owner, ...selected]) =>
          [task, owner, ...months.map(month => selected.includes(month) ? "X" : "")])}</tbody>
      </table>
      <h3>10. ${translate(...groups.indicators.title)}</h3>
      <table class="document-table">
        <thead><tr><th style="width:60%">${column("indicators", 0)}</th><th>${column("indicators", 1)}</th><th>${column("indicators", 2)}</th></tr></thead>
        <tbody>${rows("indicators", data.indicators, ([name, target, unit], i) => [`${i+1}. ${name}`, target, unit])}</tbody>
      </table>
      <h3>11. ${translate(...groups.costs.title)}</h3>
      <table class="document-table expenses">
        <thead><tr><th style="width:9%">${translate("ลำดับ", "No.")}</th><th>${column("costs", 0)}</th><th style="width:33%">${column("costs", 1)}</th><th style="width:15%">${column("costs", 2)}</th><th style="width:23%">${column("costs", 3)}</th></tr></thead>
        <tbody>${rows("costs", data.costs, ([category, description, quantity, amount], i) =>
          [i+1, category, description, quantity, currency.format(Number(amount))])}
          <tr class="total"><th colspan="4">${translate("รวม", "Total")}</th><td>${currency.format(total / 100)}</td></tr>
        </tbody>
      </table>
      <p>${translate("หมายเหตุ : ถัวเฉลี่ยค่าใช้จ่ายในกิจกรรม", "Note: Funds may be reallocated among expenses for this activity.")}</p>
      <div style="text-align:center">******************************************************</div>
    </article>`;
}

language.onchange = () => load(collect());
form.oninput = render;
form.onsubmit = event => event.preventDefault();
document.querySelector("#sampleButton").onclick = () => {
  const example = translate(sample, englishSample);
  load(isSummary ? summarySample(example) : example);
};
document.querySelector("#printButton").onclick = () => {
  if (form.reportValidity()) window.print();
};
document.querySelector("#downloadButton").onclick = () => {
  if (!form.reportValidity()) return;
  const file = new Blob([JSON.stringify(collect(), null, 2)], {type: "application/json"});
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = isSummary ? "club-project-summary.json" : "club-project-proposal.json";
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 1000);
};
document.querySelector("#uploadInput").onchange = async event => {
  const file = event.target.files[0];
  if (!file) return;
  event.target.value = "";
  try {
    const data = JSON.parse(await file.text());
    if (isSummary) upgradeSummary(data);
    const validDetails = Object.keys(details).every(key =>
      typeof data[key] === "string" ||
      (["participants", "audience"].includes(key) && Array.isArray(data[key]) &&
        data[key].every(row => Array.isArray(row) && row.length === 3 &&
          row.every(value => typeof value === "string") && Number.isInteger(Number(row[1])))));
    const validGroups = Object.entries(groups).every(([key, group]) =>
      Array.isArray(data[key]) && data[key].every(row =>
        Array.isArray(row) && group.fields.every((_, i) => typeof row[i] === "string") &&
        row.slice(group.fields.length).every(month => key === "plan" && months.includes(month))));
    if (!validDetails || !validGroups) throw new Error("Invalid project");
    if (isSummary) await validateEvaluation(data);
    load(data);
  } catch {
    alert(isSummary
      ? translate("กรุณาเลือกไฟล์ JSON ที่บันทึกจากแบบสรุปโครงการ", "Open a JSON file saved from Project Summary.")
      : translate("กรุณาเลือกไฟล์ JSON ที่บันทึกจากแบบเสนอโครงการ", "Open a JSON file saved from Project Proposal."));
  }
};
load(defaults);
