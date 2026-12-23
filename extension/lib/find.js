// Finds the phone numbers in the text of a message.

import { asciiDigits } from "./phones.js";

// Marks nobody sees, which come along when a number is copied from a page or a chat
const INVISIBLE = /[\u200b-\u200f\u202a-\u202e\u2060\u2066-\u2069\ufeff]/g;

// A plus or a digit, then digits with the signs people put between them. Not inside a word, an amount or a code.
const CANDIDATE = /(?<![\d\p{L}_.,/#@=&%-])(?:\+\s?)?\(?\d(?:[ \t\u00a0()./\u2010-\u2015-]{0,3}\d){6,16}(?![\d\p{L}_%@]|[.,/-]\d)/gu;

// Words that say "this is a phone number". "Number" alone does not: orders and invoices have one too.
const WORD =
  /(?<!\p{L})(?:tel(?:e(?:fon|phone))?|phone|mob(?:ile?)?|cell|gsm|handy|portable|whats ?app|wa|call(?: me)?|ruf|appel\p{L}*|(?:ال|لل)?(?:هاتف|تليفون|تلفون|موبايل|محمول|جوال|واتس ?ا?ب?)(?:ي|نا)?|اتصل(?: بي| بنا)?|ت|م)\s*(?:number|no|nr|n°|on|at|على|[.:/])*\s*$/iu;

const DATE = /^(?:\d{4}([-/.])\d{1,2}\1\d{1,2}|\d{1,2}([-/.])\d{1,2}\2\d{4})\b/;

function looksWritten(text, line, at, trunk) {
  return (
    /^[(\s]*(?:\+|00)/.test(text) ||
    (trunk && new RegExp(`^\\(?(?:${trunk})`).test(text)) ||
    /\d[ ()./\u2010-\u2015-]+\d/.test(text) ||
    WORD.test(line.slice(0, at))
  );
}

/**
 * @param {import("./phones.js").Phones} phones
 * @param {string} text The text of the message.
 * @param {string} [region] The country of numbers without a country code, such as EG.
 * @returns {{found: {region: string, kind: string, digits: string, written: string, line: string}[], local: number}}
 *   `local` counts the numbers that need a country first.
 */
export function findNumbers(phones, text, region) {
  const found = new Map();
  const local = new Set();
  for (const raw of text.replace(INVISIBLE, "").split(/\r?\n/)) {
    const line = asciiDigits(raw).replace(/[ \t\u00a0]+/g, " ").trim();
    for (const match of line.matchAll(CANDIDATE)) {
      const written = match[0].trim();
      const abroad = /^[(\s]*(?:\+|00)/.test(written);
      if (DATE.test(written) || !looksWritten(written, line, match.index, phones.regions[region]?.trunk ?? "0")) {
        continue;
      }
      const number = phones.read(written, region);
      if (number && !found.has(number.digits)) {
        found.set(number.digits, { ...number, written, line });
      } else if (!number && !region && !abroad && plausible(phones, written)) {
        local.add(written.replace(/\D/g, ""));
      }
    }
    for (const [, digits] of line.matchAll(/(?:wa\.me\/|[?&]phone=)\+?(\d{7,15})\b/gi)) {
      const number = phones.read(`+${digits}`);
      if (number && !found.has(number.digits)) {
        found.set(number.digits, { ...number, written: `+${digits}`, line });
      }
    }
  }
  // A mobile number is the likely one on WhatsApp, so it comes first.
  const list = [...found.values()];
  return { found: [...list.filter(({ kind }) => kind === "mobile"), ...list.filter(({ kind }) => kind !== "mobile")], local: local.size };
}

// Without a country the question is only whether somebody could dial it.
function plausible(phones, written) {
  const digits = written.replace(/\D/g, "");
  return digits.length >= 8 && digits.length <= 12 && Object.keys(phones.regions).some((region) => phones.atHome(region, digits)?.kind === "mobile");
}

/** The address that opens the chat, with the message that waits in it. */
export function chatLink(digits, message = "") {
  const text = message.trim();
  return `https://wa.me/${digits}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
}
