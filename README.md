# Chat Links for WhatsApp, a Thunderbird add-on

People put their phone number in their mail and answer on WhatsApp. This add-on for [Thunderbird](https://www.thunderbird.net/) adds a button to the message you are reading. Press it to see the phone numbers in the message, and open a chat with one of them without saving a contact or typing a number.

![The window with the phone numbers of a message](docs/window.png)

- Finds numbers as people write them: `0100 123 4567`, `+20 (0)100-123-4567`, `00966501234567`, `٠١٠٠١٢٣٤٥٦٧`, and `wa.me` and `tel:` links.
- Knows the number rules of 245 countries and regions. Dates, amounts and order numbers are left out.
- Shows the line each number stands in, so you can tell the mobile from the office, or one person from another.
- Numbers without a country code: choose their country once.
- Can put a first message in the chat. Nothing is sent until you press send in WhatsApp.
- English, Arabic, French and German.

## Privacy

The message is read on your computer, and only when you press the button. The add-on connects to nothing by itself. When you press **Open chat**, your browser opens `https://wa.me/` with that one number and your first message, if you wrote one. The country and the first message are kept in Thunderbird on your computer.

## Install

Get `chat-links-for-whatsapp.xpi` from the [releases](https://github.com/arabybot/thunderbird-chat-links/releases). In Thunderbird open **Settings**, then **Add-ons and Themes**, press the gear and choose **Install Add-on From File**. It needs Thunderbird 128 or later.

## Work on it

There is nothing to build. The folder `extension` is the add-on, and an `.xpi` file is that folder in a zip.

```sh
node --test tests/*.test.js
cd extension && zip -r ../chat-links-for-whatsapp.xpi .
python3 tests/thunderbird.py /path/to/thunderbird chat-links-for-whatsapp.xpi
```

The last line starts a real Thunderbird with a new profile, opens a message and presses the button. It runs for every change on Thunderbird 128, the current ESR and the current release.

The same links in a spreadsheet: [Chat Links for WhatsApp in LibreOffice Calc](https://github.com/arabybot/calc-whatsapp-links).

---

How the package is made, and how to write `regions.json` again byte for byte: [BUILD.md](BUILD.md).

Made by [ArabyBot](https://arabybot.com/?lang=en), a platform that answers a business's WhatsApp, Instagram and Messenger customers. Written with the help of an AI assistant and tested in Thunderbird. MIT licence; `regions.json` comes from [libphonenumber](https://github.com/google/libphonenumber) (Apache License 2.0). WhatsApp is a trademark of Meta and Thunderbird one of the Mozilla Foundation. Neither has a part in this add-on.
