// Lists the phone numbers of the open message, each with a button that opens its chat.

import { chatLink, findNumbers } from "../lib/find.js";
import { Phones } from "../lib/phones.js";

const text = (key, ...values) => messenger.i18n.getMessage(key, values);
const byId = (id) => document.getElementById(id);
const language = messenger.i18n.getUILanguage();
const countries = new Intl.DisplayNames([language], { type: "region" });

function translate(root) {
  for (const element of root.querySelectorAll("[data-text]")) {
    element.textContent = text(element.dataset.text);
  }
}

/** The words of the open message, without its attachments. */
async function messageText() {
  const [tab] = await messenger.tabs.query({ active: true, currentWindow: true });
  const { messages } = await messenger.messageDisplay.getDisplayedMessages(tab.id);
  const texts = [];
  for (const { id, subject } of messages) {
    texts.push(subject);
    for (const { contentType, content } of await messenger.messages.listInlineTextParts(id)) {
      texts.push(contentType === "text/html" ? htmlText(content) : content);
    }
  }
  return texts.join("\n");
}

// DOMParser neither runs scripts nor loads pictures.
function htmlText(html) {
  const page = new DOMParser().parseFromString(html, "text/html");
  for (const link of page.querySelectorAll('a[href*="wa.me/"], a[href*="phone="], a[href^="tel:"]')) {
    link.append(` ${link.getAttribute("href").replace(/^tel:/i, "tel: ")} `);
  }
  for (const hidden of page.querySelectorAll("style, script, title")) {
    hidden.remove();
  }
  for (const block of page.querySelectorAll("br, p, div, tr, li, h1, h2, h3, h4, blockquote, td")) {
    block.after("\n");
  }
  return page.documentElement.textContent;
}

function row({ digits, region, kind, line, written }) {
  const item = byId("number").content.cloneNode(true).firstElementChild;
  translate(item);
  item.querySelector(".digits").textContent = `+${digits}`;
  item.querySelector(".kind").textContent = text(kind, countries.of(region));
  item.querySelector(".line").textContent = line === written ? "" : line;

  const link = () => chatLink(digits, byId("message").value);
  item.querySelector(".open").addEventListener("click", async () => {
    await messenger.windows.openDefaultBrowser(link());
    window.close();
  });
  item.querySelector(".copy").addEventListener("click", async ({ target }) => {
    await navigator.clipboard.writeText(link());
    target.textContent = text("copied");
  });
  return item;
}

function show(phones, words) {
  const { found, local } = findNumbers(phones, words, byId("country").value);
  const state = local ? "needCountry" : found.length ? "" : "none";
  byId("numbers").replaceChildren(...found.map(row));
  byId("state").textContent = state && text(state);
  byId("state").hidden = !state;
  byId("opening").hidden = !found.length;
}

// An empty field runs like the window, a filled one like the words in it.
function followWriting(field) {
  field.dir = field.value ? "auto" : document.documentElement.dir;
}

async function start() {
  document.documentElement.lang = language;
  document.documentElement.dir = text("@@bidi_dir");
  translate(document);
  byId("message").placeholder = text("example");

  const phones = new Phones(await (await fetch("../lib/regions.json")).json());
  const saved = await messenger.storage.local.get({ country: "", message: "" });
  const names = Object.keys(phones.regions).map((region) => [countries.of(region), region]);
  names.sort(([one], [other]) => one.localeCompare(other, language));
  byId("country").append(new Option(text("choose"), ""), ...names.map(([name, region]) => new Option(name, region)));
  byId("country").value = saved.country;
  byId("message").value = saved.message;
  followWriting(byId("message"));

  const words = await messageText();
  show(phones, words);
  byId("country").addEventListener("change", ({ target }) => {
    messenger.storage.local.set({ country: target.value });
    show(phones, words);
  });
  byId("message").addEventListener("input", ({ target }) => {
    messenger.storage.local.set({ message: target.value });
    followWriting(target);
  });
}

start().catch((error) => {
  console.error(error);
  byId("state").textContent = text("trouble");
  byId("state").hidden = false;
});
