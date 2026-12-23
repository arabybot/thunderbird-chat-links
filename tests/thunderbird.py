"""Opens a message in a real Thunderbird and presses the button.

    python3 tests/thunderbird.py /path/to/thunderbird chat-links-for-whatsapp.xpi
"""
import pathlib
import sys

from marionette import Thunderbird

HERE = pathlib.Path(__file__).parent

thunderbird = Thunderbird(sys.argv[1], sys.argv[2], sorted((HERE / "messages").glob("*.eml")))
try:
    print("Thunderbird", thunderbird.version)
    button = thunderbird.select("Your order is ready")
    assert button == {"label": "WhatsApp chat", "enabled": True}, button
    words = thunderbird.press()
    print(words)
    for part in ["+966501234567", "Saudi Arabia, mobile", "+971501234567", "Choose their country to see them", "Open chat"]:
        assert part in words, part
    assert "1520384756" not in words, "the number of the order"
    thunderbird.close_window()

    thunderbird.select("Lunch")
    assert "There is no phone number in this message." in thunderbird.press()
    print("All is well")
finally:
    thunderbird.quit()
