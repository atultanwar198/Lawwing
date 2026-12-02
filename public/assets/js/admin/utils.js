export const $ = (selector, element = document) =>
  element.querySelector(selector);

export function escapeHTML(value) {
  return String(value ?? "").replace(
    /[&<>"']/g,
    (character) =>
      ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;",
      })[character],
  );
}

export const formatDate = (date) =>
  date
    ? new Date(`${date}T00:00:00`).toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "";

export const getPath = (object, path) =>
  path.split(".").reduce((value, key) => (value == null ? value : value[key]), object);

export function setPath(object, path, value) {
  const keys = path.split(".");
  let target = object;
  keys.slice(0, -1).forEach((key) => {
    target[key] =
      target[key] && typeof target[key] === "object" ? target[key] : {};
    target = target[key];
  });
  target[keys.at(-1)] = value;
}

export function toast(message, isError = false) {
  const element = document.createElement("div");
  element.className = `toast${isError ? " err" : ""}`;
  element.textContent = message;
  $("#toasts").append(element);
  setTimeout(() => {
    element.classList.add("out");
    setTimeout(() => element.remove(), 200);
  }, 2600);
}

export function confirmDialog(title, message, confirmLabel = "Delete") {
  const dialog = $("#confirm");
  $("h3", dialog).textContent = title;
  $("p", dialog).textContent = message;
  $("[value=ok]", dialog).textContent = confirmLabel;
  return new Promise((resolve) => {
    const onClick = (event) => {
      const button = event.target.closest("button");
      if (button) dialog.close(button.value);
    };
    dialog.addEventListener("click", onClick);
    dialog.addEventListener(
      "close",
      () => {
        dialog.removeEventListener("click", onClick);
        resolve(dialog.returnValue === "ok");
      },
      { once: true },
    );
    dialog.returnValue = "";
    dialog.showModal();
    $("[value=cancel]", dialog).focus();
  });
}
