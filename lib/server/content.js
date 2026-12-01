const fs = require("node:fs/promises");
const path = require("node:path");

const DATA_DIR = path.join(process.cwd(), "data");
const UPLOADS_DIR = path.join(DATA_DIR, "uploads");

function dataFile(name) {
  return path.join(DATA_DIR, `${name}.json`);
}

async function readCollection(name) {
  try {
    const raw = await fs.readFile(dataFile(name), "utf8");
    return JSON.parse(raw);
  } catch (error) {
    if (error.code === "ENOENT") return name === "site" ? {} : [];
    throw error;
  }
}

async function writeCollection(name, value) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const target = dataFile(name);
  const temporary = `${target}.${process.pid}.${Date.now()}.tmp`;
  await fs.writeFile(temporary, JSON.stringify(value, null, 2), "utf8");
  await fs.rename(temporary, target);
}

function slugify(value) {
  return (
    String(value || "item")
      .toLowerCase()
      .normalize("NFKD")
      .replace(/[^\w\s-]/g, "")
      .trim()
      .replace(/[\s_]+/g, "-")
      .replace(/-+/g, "-")
      .slice(0, 60) || "item"
  );
}

function uniqueId(list, base) {
  const root = slugify(base);
  let id = root;
  let suffix = 2;
  while (list.some((item) => item.id === id)) id = `${root}-${suffix++}`;
  return id;
}

module.exports = {
  DATA_DIR,
  UPLOADS_DIR,
  readCollection,
  writeCollection,
  uniqueId,
};
