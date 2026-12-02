export function createFormTools({ $, escapeHTML, icons, toast, upload }) {
  function fieldHTML(field, value, prefix = "") {
    const id = `f_${(prefix + field.k).replace(/\W/g, "_")}`;
    const full = field.full ? " full" : "";
    const hint = field.hint
      ? `<span class="hint">${escapeHTML(field.hint)}</span>`
      : "";
    const required = field.required ? " required" : "";

    switch (field.type) {
      case "check":
        return `<div class="field${full}"><label class="check"><input type="checkbox" data-k="${field.k}" ${value ? "checked" : ""}>${escapeHTML(field.label)}</label>${hint}</div>`;
      case "textarea":
        return `<div class="field${full}"><label for="${id}">${escapeHTML(field.label)}</label><textarea id="${id}" data-k="${field.k}" class="${field.tall ? "tall" : ""}"${required}>${escapeHTML(value)}</textarea>${hint}</div>`;
      case "lines":
        return `<div class="field${full}"><label for="${id}">${escapeHTML(field.label)}</label><textarea id="${id}" data-k="${field.k}" data-type="lines">${escapeHTML((value || []).join("\n"))}</textarea>${hint}</div>`;
      case "image":
        return `<div class="field${full}"><span class="lab">${escapeHTML(field.label)}</span><div class="img-field" data-k="${field.k}" data-type="image">
          <div class="pv">${value ? `<img src="${escapeHTML(value)}" alt="">` : "No image"}</div>
          <div class="ctl"><div class="btns"><label class="btn ghost sm" style="cursor:pointer">Upload<input type="file" accept="image/*" hidden></label><button type="button" class="btn ghost sm" data-clear>Remove</button></div>
          <input type="text" value="${escapeHTML(value)}" placeholder="/uploads/… or https://…" aria-label="${escapeHTML(field.label)} URL"${required}></div></div>${hint}</div>`;
      case "images":
        return `<div class="field${full}"><span class="lab">${escapeHTML(field.label)}</span><div class="imgs" data-k="${field.k}" data-type="images">
          ${(value || []).map((url) => `<div class="it" data-url="${escapeHTML(url)}"><img src="${escapeHTML(url)}" alt=""><button type="button" aria-label="Remove photo">×</button></div>`).join("")}
          <label class="drop">+ Add photos<input type="file" accept="image/*" multiple hidden></label></div>${hint}</div>`;
      case "repeat":
        return `<div class="field${full}"><span class="lab">${escapeHTML(field.label)}</span><div class="repeat" data-k="${field.k}" data-type="repeat">
          ${(value || []).map((item, index) => repeatItem(field, item, index)).join("")}
          <button type="button" class="btn ghost sm" data-add style="justify-self:start">${icons.plus}Add ${escapeHTML(field.item.toLowerCase())}</button></div>${hint}</div>`;
      default: {
        const options =
          field.options && field.options.length
            ? `<datalist id="${id}_dl">${field.options.map((option) => `<option value="${escapeHTML(option)}">`).join("")}</datalist>`
            : "";
        return `<div class="field${full}"><label for="${id}">${escapeHTML(field.label)}</label><input id="${id}" type="${field.type}" data-k="${field.k}" value="${escapeHTML(value)}" ${options ? `list="${id}_dl"` : ""}${required}>${options}${hint}</div>`;
      }
    }
  }

  function repeatItem(field, item = {}, index = 0) {
    return `<div class="rep-item"><div class="rep-head"><span>${escapeHTML(field.item)} ${index + 1}</span><div>
      <button type="button" class="icon-btn" data-up aria-label="Move up">↑</button><button type="button" class="icon-btn" data-down aria-label="Move down">↓</button><button type="button" class="icon-btn" data-rm aria-label="Remove">×</button></div></div>
      <div class="rep-fields">${field.sub.map((subfield) => fieldHTML(subfield, item[subfield.k] ?? "", `${field.k}_${index}_${Math.random().toString(36).slice(2, 6)}_`)).join("")}</div></div>`;
  }

  function renumber(repeat, field) {
    repeat.querySelectorAll(":scope > .rep-item").forEach((item, index) => {
      $(".rep-head span", item).textContent = `${field.item} ${index + 1}`;
    });
  }

  function wireForm(form, fields) {
    const flatFields = fields.filter((field) => field.k);
    form.addEventListener("click", async (event) => {
      const target = event.target;
      const imageField = target.closest("[data-type=image]");
      if (target.closest("[data-clear]") && imageField) {
        $("input[type=text]", imageField).value = "";
        $(".pv", imageField).innerHTML = "No image";
      }
      const image = target.closest(".imgs .it button");
      if (image) image.parentElement.remove();
      const repeat = target.closest("[data-type=repeat]");
      if (!repeat) return;

      const field = flatFields.find((entry) => entry.k === repeat.dataset.k);
      if (target.closest("[data-add]")) {
        const index = repeat.querySelectorAll(":scope > .rep-item").length;
        target.closest("[data-add]").insertAdjacentHTML(
          "beforebegin",
          repeatItem(field, {}, index),
        );
        repeat
          .querySelectorAll(":scope > .rep-item")
          [index].querySelector("input,textarea")
          ?.focus();
      }
      const item = target.closest(".rep-item");
      if (item && target.closest("[data-rm]")) item.remove();
      if (
        item &&
        target.closest("[data-up]") &&
        item.previousElementSibling?.classList.contains("rep-item")
      ) {
        item.previousElementSibling.before(item);
      }
      if (
        item &&
        target.closest("[data-down]") &&
        item.nextElementSibling?.classList.contains("rep-item")
      ) {
        item.nextElementSibling.after(item);
      }
      renumber(repeat, field);
    });

    form.addEventListener("input", (event) => {
      const imageField = event.target.closest("[data-type=image]");
      if (imageField && event.target.type === "text") {
        const url = event.target.value.trim();
        $(".pv", imageField).innerHTML = url
          ? `<img src="${escapeHTML(url)}" alt="">`
          : "No image";
      }
    });

    form.addEventListener("change", async (event) => {
      if (event.target.type !== "file") return;
      const files = [...event.target.files];
      event.target.value = "";
      if (!files.length) return;
      const single = event.target.closest("[data-type=image]");
      const multiple = event.target.closest("[data-type=images]");
      try {
        if (single) {
          $(".pv", single).textContent = "Uploading…";
          const url = await upload(files[0]);
          $("input[type=text]", single).value = url;
          $(".pv", single).innerHTML = `<img src="${escapeHTML(url)}" alt="">`;
        } else if (multiple) {
          const drop = $(".drop", multiple);
          for (const file of files) {
            const url = await upload(file);
            drop.insertAdjacentHTML(
              "beforebegin",
              `<div class="it" data-url="${escapeHTML(url)}"><img src="${escapeHTML(url)}" alt=""><button type="button" aria-label="Remove photo">×</button></div>`,
            );
          }
        }
        toast("Image uploaded");
      } catch (error) {
        if (error.message !== "auth") toast(error.message, true);
        if (single) $(".pv", single).textContent = "Upload failed";
      }
    });
  }

  function collect(container, fields, getPath, setPath) {
    const output = {};
    for (const field of fields) {
      if (!field.k) continue;
      const element = findOwn(container, field.k);
      if (!element) continue;

      let value;
      if (field.type === "check") value = element.checked;
      else if (field.type === "lines") {
        value = element.value
          .split("\n")
          .map((line) => line.trim())
          .filter(Boolean);
      } else if (field.type === "image") {
        value = $("input[type=text]", element).value.trim();
      } else if (field.type === "images") {
        value = [...element.querySelectorAll(".it")].map((item) => item.dataset.url);
      } else if (field.type === "repeat") {
        value = [...element.querySelectorAll(":scope > .rep-item")]
          .map((item) => collect($(".rep-fields", item), field.sub, getPath, setPath))
          .filter((item) => Object.values(item).some((entry) => String(entry).trim()));
      } else if (field.type === "number") {
        value = element.value === "" ? "" : Number(element.value);
      } else {
        value = element.value.trim();
      }
      setPath(output, field.k, value);
    }
    return output;
  }

  function findOwn(container, key) {
    return [...container.querySelectorAll(`[data-k="${CSS.escape(key)}"]`)].find(
      (element) => element.parentElement.closest(".rep-fields, form") === container,
    );
  }

  return {
    fieldHTML,
    wireForm,
    collect: (container, fields, getPath, setPath) =>
      collect(container, fields, getPath, setPath),
  };
}
