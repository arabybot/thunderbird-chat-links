# How the package is made

The package is the folder `extension/`, zipped. There is no build step, no minifier and no library:

    cd extension && zip -r ../chat-links-for-whatsapp.xpi .

One file is made from another source: `extension/lib/regions.json`, the number rules of 245 countries and regions. It is a shorter form of `resources/PhoneNumberMetadata.xml` of Google's libphonenumber v9.0.46 (Apache License 2.0). To make the same file again, byte for byte, with Python 3 and nothing else:

    curl -LO https://raw.githubusercontent.com/google/libphonenumber/v9.0.46/resources/PhoneNumberMetadata.xml
    python3 tools/regions.py PhoneNumberMetadata.xml

SHA-256 of the result: `b9e4118da7f0ba10037416110efb72d30326f28a4010502888ec0e9eece1c9f0`
