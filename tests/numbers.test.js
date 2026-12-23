import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { test } from "node:test";
import { chatLink, findNumbers } from "../extension/lib/find.js";
import { Phones, asciiDigits } from "../extension/lib/phones.js";

const json = (path) => JSON.parse(readFileSync(new URL(path, import.meta.url), "utf8"));
const phones = new Phones(json("../extension/lib/regions.json"));
const digits = (text, region) => findNumbers(phones, text, region).found.map((number) => number.digits);

test("one number, written in different ways", () => {
  for (const written of ["01001234567", "0100 123 4567", "+20 100 123 4567", "00201001234567", "+20 (0)100-123-4567", "٠١٠٠١٢٣٤٥٦٧", "tel. 1001234567", "هاتف: 1001234567", "رقم الموبايل: ١٠٠١٢٣٤٥٦٧"]) {
    assert.deepEqual(digits(`Call me: ${written}`, "EG"), ["201001234567"], written);
  }
});

test("every country's own example is read", () => {
  const wrong = [];
  for (const [region, kinds] of Object.entries(json("examples.json"))) {
    for (const national of Object.values(kinds).filter((one) => typeof one === "string" && /^\d+$/.test(one))) {
      const { code } = phones.regions[region];
      const got = phones.read(`+${code}${national}`);
      if (!got || !got.digits.startsWith(code)) {
        wrong.push([region, national]);
      }
    }
  }
  assert.deepEqual(wrong, []);
});

test("a signature with several numbers: mobiles first, each number once", () => {
  const text = `Best regards,
Mona Adel | Sales
Tel: 02 2735 1234 | Mobile: 0100 123 4567
WhatsApp +20 100 123 4567 or +966 50 123 4567
https://wa.me/971501234567`;
  assert.deepEqual(digits(text, "EG"), ["201001234567", "966501234567", "971501234567", "20227351234"]);
});

test("the line comes along, so that it is clear whose number it is", () => {
  const [number] = findNumbers(phones, "Hello\n  Omar (warehouse):   0100 123 4567  \n", "EG").found;
  assert.equal(number.line, "Omar (warehouse): 0100 123 4567");
  assert.equal(number.written, "0100 123 4567");
});

test("dates, amounts, orders and codes are not phone numbers", () => {
  for (const text of [
    "Order 1001234567 was sent",
    "Order number: 1520384756",
    "طلبك رقم 1520384756 جاهز",
    "عميلنا المحترم 1520384756",
    "Hotel 1001234567",
    "Total 1,250,000.00 EGP",
    "2026-12-23 10:15:00",
    "23/12/2026 10:15",
    "Invoice #01001234567",
    "IBAN EG380019000500000000263180002",
    "https://example.com/track?id=01001234567",
    "Card 4111 1111 1111 1111",
    "198.51.100.7",
    "ISBN 978-3-16-148410-0",
    "ref_01001234567",
  ]) {
    assert.deepEqual(digits(text, "EG"), [], text);
  }
});

test("without a country, local numbers are counted and not guessed", () => {
  const { found, local } = findNumbers(phones, "0100 123 4567 or +49 151 23456789", "");
  assert.deepEqual(found.map((number) => number.digits), ["4915123456789"]);
  assert.equal(local, 1);
});

test("the link of the chat", () => {
  assert.equal(chatLink("201001234567"), "https://wa.me/201001234567");
  assert.equal(chatLink("201001234567", " أهلًا، بخصوص رسالتك & عرضك "), `https://wa.me/201001234567?text=${encodeURIComponent("أهلًا، بخصوص رسالتك & عرضك")}`);
});

test("digits of other scripts", () => {
  assert.equal(asciiDigits("٠١٢٣٤٥٦٧٨٩ ۰۱۲۳۴۵۶۷۸۹ 09"), "0123456789 0123456789 09");
});

test("the texts are complete in every language", () => {
  const root = new URL("../extension/_locales/", import.meta.url);
  const english = Object.keys(json("../extension/_locales/en/messages.json")).sort();
  assert.ok(english.length > 5);
  for (const language of readdirSync(root)) {
    const texts = json(`../extension/_locales/${language}/messages.json`);
    assert.deepEqual(Object.keys(texts).sort(), english, language);
  }
});
