const summaryGroups = {
  issues: {
    title: ["ปัญหาการดำเนินงานและแนวทางการแก้ไข", "Problems and solutions"],
    item: ["ปัญหา", "problem"], count: 2,
    fields: [["ปัญหาที่พบ", "Problem"], ["แนวทางแก้ปัญหา", "Solution"]]
  },
  costs: {
    title: ["งบประมาณที่ใช้จริง", "Actual expenses"],
    item: ["รายการค่าใช้จ่าย", "expense"], count: 1, minimum: 1,
    fields: [["หมวดรายจ่าย", "Category"], ["รายละเอียด", "Description"], ["จำนวน", "Quantity"],
      ["ยอดที่ขอ (บาท)", "Request Amount (THB)"], ["ยอดที่ใช้จริง (บาท)", "Actual Amount (THB)"]]
  },
  indicators: {
    title: ["ตัวชี้วัดความสำเร็จของโครงการ", "Performance indicators"],
    item: ["ตัวชี้วัด", "indicator"], count: 1, minimum: 1,
    fields: [["ตัวชี้วัด", "Indicator"], ["เป้าหมาย", "Target"], ["ผลที่ได้จริง", "Actual"], ["หน่วยนับ", "Unit"]]
  }
};
const evaluationTitle = ["สรุปแบบประเมินของผู้เข้าร่วมงาน", "Participant evaluation summary"];

function summarySample(example) {
  return {
    ...example,
    issues: translate(
      [["เครื่องดนตรีไม่เพียงพอ", "แบ่งกลุ่มฝึกซ้อมสลับกัน"], ["เวลาแสดงจำกัด", "จัดลำดับการแสดงล่วงหน้า"]],
      [["Too few instruments", "Groups took turns rehearsing."], ["Limited stage time", "We scheduled performances in advance."]]
    ),
    costs: example.costs.map((row, i) => [...row, ["2300", "280"][i]]),
    indicators: example.indicators.map(([name, target, unit], i) => [name, target, ["30", "90"][i], unit])
  };
}

// Older summaries recorded actual expenses and targets only.
function upgradeSummary(data) {
  data.participants ??= [];
  data.costs = data.costs.map(row => {
    if (!Array.isArray(row) || row.length !== 3) return row;
    const [category, item, actual] = row;
    return [category, item, "", "", actual];
  });
  data.indicators = data.indicators.map(row => {
    if (!Array.isArray(row) || row.length !== 3) return row;
    const [name, target, unit] = row;
    return [name, target, "", unit];
  });
}

function addEvaluation(data) {
  const section = document.createElement("fieldset");
  section.innerHTML = `<legend>10. ${translate(...evaluationTitle)}</legend>
    <div id="photos"></div>
    <button type="button" class="secondary">${translate("เพิ่มรูปภาพ", "Add image")}</button>`;
  form.append(section);
  section.querySelector("button").onclick = () => addPhoto().click();
  for (const photo of data.photos ?? []) addPhoto(photo);
}

async function checkImage(src) {
  if (typeof src !== "string" || !/^data:image\/(png|jpeg|webp);base64,[a-zA-Z0-9+/]+={0,2}$/.test(src)) {
    throw new Error("Unsupported image");
  }
  const image = new Image();
  image.src = src;
  await image.decode();
}

async function validateEvaluation(data) {
  if (!Array.isArray(data.photos)) throw new Error("Invalid summary");
  for (const photo of data.photos) {
    if (typeof photo.caption !== "string") throw new Error("Invalid caption");
    if (photo.src !== "") await checkImage(photo.src);
  }
}

function addPhoto(photo = {src: "", caption: ""}) {
  const card = document.createElement("div");
  card.className = "person-card photo-card";
  card.innerHTML = `<label>${translate("รูปภาพ", "Image")} (PNG, JPEG, WebP)
      <input type="file" accept="image/png,image/jpeg,image/webp"></label>
    <img hidden alt="">
    <label>${translate("คำบรรยายภาพ", "Caption")}<textarea></textarea></label>
    <button class="danger" type="button">${translate("ลบรูปภาพ", "Remove image")}</button>`;
  document.querySelector("#photos").append(card);
  const file = card.querySelector("input");
  const thumb = card.querySelector("img");
  card.querySelector("textarea").value = photo.caption;
  function display(src) {
    thumb.src = src;
    thumb.hidden = false;
  }
  if (photo.src) display(photo.src);
  file.onchange = async () => {
    const selected = file.files[0];
    if (!selected) return;
    const reader = new FileReader();
    const controls = document.querySelectorAll("#language, .actions button, #uploadInput, #photos input, #photos button, #photos + button, .form-footer button");
    controls.forEach(control => control.disabled = true);
    try {
      const src = await new Promise((resolve, reject) => {
        reader.onload = () => resolve(reader.result);
        reader.onerror = reject;
        reader.readAsDataURL(selected);
      });
      await checkImage(src);
      display(src);
      render();
    } catch {
      file.value = "";
      alert(translate("กรุณาเลือกรูปภาพ PNG, JPEG หรือ WebP ที่เปิดได้", "Choose a valid PNG, JPEG or WebP image."));
    } finally {
      controls.forEach(control => control.disabled = false);
    }
  };
  card.querySelector("button").onclick = () => {
    card.remove();
    render();
  };
  return file;
}

function collectPhotos() {
  return Array.from(form.querySelectorAll(".photo-card"), card => ({
    src: card.querySelector("img").getAttribute("src") || "",
    caption: card.querySelector("textarea").value
  }));
}

function expenseRows(costs) {
  let requestedTotal = 0;
  let actualTotal = 0;
  const money = cents => currency.format(cents / 100);
  const body = rows("costs", costs, ([category, description, quantity, request, spent], i) => {
    const requested = Math.round(Number(request) * 100);
    const actual = Math.round(Number(spent) * 100);
    requestedTotal += requested;
    actualTotal += actual;
    return [i + 1, category, description, quantity, money(requested), money(actual), money(requested - actual)];
  });
  return `${body}
    <tr class="total"><th colspan="4">${translate("รวม", "Total")}</th>
      <td>${money(requestedTotal)}</td><td>${money(actualTotal)}</td>
      <td>${money(requestedTotal - actualTotal)}</td>
    </tr>`;
}

function renderSummary(data, introduction, logo) {
  const heading = key => translate(...summaryGroups[key].title);
  const headers = key => summaryGroups[key].fields.map(field => `<th>${translate(...field)}</th>`).join("");
  const number = `<th>${translate("ลำดับที่", "No.")}</th>`;
  preview.innerHTML = `${introduction}
      <h3>6. ${translate(...details.participants)}</h3>${countList(data.participants, 6)}
      <h3>${translate(...details.audience)}</h3>${countList(data.audience, 6, data.participants.length)}
      <h3>7. ${heading("issues")}</h3>
      <table class="document-table">
        <colgroup><col style="width:10%"><col><col></colgroup>
        <thead><tr>${number}${headers("issues")}</tr></thead>
        <tbody>${rows("issues", data.issues, ([problem, solution], i) => [i + 1, problem, solution])}</tbody>
      </table>
    </article>
    <article class="paper" lang="${language.value}">
      ${logo}
      <h3>8. ${heading("costs")}</h3>
      <table class="document-table expenses">
        <colgroup><col style="width:6%"><col style="width:13%"><col style="width:20%"><col style="width:12%"><col span="3"></colgroup>
        <thead><tr>${number}${headers("costs")}<th>${translate("คงเหลือ (บาท)", "Remaining (THB)")}</th></tr></thead>
        <tbody>${expenseRows(data.costs)}</tbody>
      </table>
      <h3>9. ${heading("indicators")}</h3>
      <table class="document-table">
        <thead><tr>${headers("indicators")}</tr></thead>
        <tbody>${rows("indicators", data.indicators, ([name, target, actual, unit], i) => [`${i+1}. ${name}`, target, actual, unit])}</tbody>
      </table>
      <h3>10. ${translate(...evaluationTitle)}</h3>
    </article>`;
  for (const {src, caption} of data.photos) {
    if (!src && !caption) continue;
    const figure = document.createElement("figure");
    if (src) {
      const image = new Image();
      image.src = src;
      image.alt = caption;
      figure.append(image);
    }
    const description = document.createElement("figcaption");
    description.textContent = caption;
    figure.append(description);
    preview.lastElementChild.append(figure);
  }
}
