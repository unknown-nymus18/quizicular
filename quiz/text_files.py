import codecs

# The AI service allows 8,000 tokens a minute and each quiz reserves 4,000 for
# the answer, so the file can use about 3,000 tokens (4 characters each).
MAX_CHARACTERS = 12_000


class TextFileError(Exception):
    """The file can't be used. The message can be shown to the user."""


def read_text_file(upload):
    """Return the text of an uploaded .txt file, or raise TextFileError"""
    if not upload.name.lower().endswith('.txt'):
        raise TextFileError('Only text files (.txt) are supported for now.')

    too_long = TextFileError(
        f'This file is too long. Use one with up to {MAX_CHARACTERS:,} characters '
        '(about 2,000 words).'
    )
    # A character takes at most 4 bytes, so don't read files that can't fit
    if upload.size > MAX_CHARACTERS * 4:
        raise too_long

    text = _decode(upload.read()).strip()
    if not text:
        raise TextFileError('This file is empty.')
    if len(text) > MAX_CHARACTERS:
        raise too_long
    return text


def _decode(data):
    # Windows Notepad can save as UTF-16 or, in older versions, cp1252
    if data.startswith((codecs.BOM_UTF16_LE, codecs.BOM_UTF16_BE)):
        encodings = ['utf-16']
    else:
        encodings = ['utf-8-sig', 'cp1252']
    for encoding in encodings:
        try:
            text = data.decode(encoding)
        except UnicodeDecodeError:
            continue
        if '\x00' not in text:  # only found in files that aren't really text
            return text
    raise TextFileError('This file could not be read as text.')
