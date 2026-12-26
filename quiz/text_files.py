import codecs
import zipfile
from pathlib import PurePath
from xml.etree import ElementTree

from pypdf import PdfReader

# The AI service allows 8,000 tokens a minute and each quiz reserves 4,000 for
# the answer, so the file can use about 3,000 tokens (4 characters each).
MAX_CHARACTERS = 12_000

MAX_UPLOAD_BYTES = 5 * 1024 * 1024
# A small .docx can unpack to a huge one, so its unpacked size is limited too
MAX_DOCX_XML_BYTES = 50 * 1024 * 1024

WORD = '{http://schemas.openxmlformats.org/wordprocessingml/2006/main}'
# Repeats the text of its sibling, for old versions of Word
DOCX_FALLBACK = '{http://schemas.openxmlformats.org/markup-compatibility/2006}Fallback'


class TextFileError(Exception):
    """The file can't be used. The message can be shown to the user."""


def read_text_file(upload):
    """
    Return (text, truncated) for an uploaded file, or raise TextFileError.
    Only the first MAX_CHARACTERS are returned; truncated says if there was more.
    """
    read = READERS.get(PurePath(upload.name).suffix.lower())
    if read is None:
        raise TextFileError('Only .txt, .pdf and .docx files are supported.')
    if upload.size > MAX_UPLOAD_BYTES:
        raise TextFileError('This file is too big. Use one up to 5 MB.')

    text = read(upload).replace('\x00', '').strip()
    if not text:
        raise TextFileError(
            'No text was found in this file. Scanned pages and pictures are not supported.'
        )
    return text[:MAX_CHARACTERS], len(text) > MAX_CHARACTERS


def _read_txt(upload):
    data = upload.read()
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


def _read_pdf(upload):
    try:
        reader = PdfReader(upload)
        # Many PDFs are encrypted with an empty password and open normally
        locked = reader.is_encrypted and not reader.decrypt('')
        pages = [] if locked else reader.pages
        text = _join_until_full(page.extract_text() for page in pages)
    except Exception as error:  # damaged PDFs can fail in many different ways
        print(f"Error reading PDF: {error!r}")
        raise TextFileError('This PDF could not be read. It may be damaged or protected.')
    if locked:
        raise TextFileError('This PDF is protected with a password.')
    return text


def _read_docx(upload):
    try:
        with zipfile.ZipFile(upload) as archive:
            document = archive.getinfo('word/document.xml')
            if document.file_size > MAX_DOCX_XML_BYTES:
                raise TextFileError('This file is too big.')
            with archive.open(document) as xml:
                return _join_until_full(_docx_paragraphs(xml))
    except (zipfile.BadZipFile, KeyError, ElementTree.ParseError, RuntimeError):
        # RuntimeError: the zip itself is encrypted. Word's own password
        # protection produces a file that isn't a zip.
        raise TextFileError(
            'This Word file could not be read. It may be damaged or protected with a password.'
        )


def _docx_paragraphs(xml):
    parts = []
    fallback_depth = 0
    for event, element in ElementTree.iterparse(xml, events=('start', 'end')):
        if element.tag == DOCX_FALLBACK:
            fallback_depth += 1 if event == 'start' else -1
        if event == 'start' or fallback_depth:
            continue
        if element.tag == WORD + 't':
            parts.append(element.text or '')
        elif element.tag in (WORD + 'tab', WORD + 'br'):
            parts.append(' ')
        elif element.tag == WORD + 'p':
            yield ''.join(parts)
            parts = []
            element.clear()


def _join_until_full(texts):
    """Join texts with new lines, without reading more than is needed"""
    joined = []
    length = 0
    for text in texts:
        text = text.strip()
        if not text:
            continue
        joined.append(text)
        length += len(text) + 1
        if length > MAX_CHARACTERS + 1:
            break
    return '\n'.join(joined)


READERS = {'.txt': _read_txt, '.pdf': _read_pdf, '.docx': _read_docx}
