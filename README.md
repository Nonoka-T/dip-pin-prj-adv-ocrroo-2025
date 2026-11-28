# Overview

OCRroo is prototype that find and read the code shown in the videos.

# Who is it for and why?
Coding students who are blind or have low vision. Coding videos often show code on the screen,
but the narration usually doesn't read every detail so these students miss important information.
Turning the code on screen to text means it can be read by screen reader.

## Dependencies / Requirements
- [OpenCV](https://github.com/opencv/opencv-python) (`opencv-python`) - opens the video and gets frames
- [pytesseract](https://github.com/madmaze/pytesseract) - read the text in a frame (OCR) using the Tesseract engine
- Tesseract OCR engine - `pytesseract` only calls the Tesseract program, Tesseract must be installed separately
  - macOS: `brew install tesseract`
  - other platforms: https://tesseract-ocr.github.io/tessdoc/Installation.html
  - Check if it's installed or not `tesseract --version`
- [FastAPI](https://fastapi.tiangolo.com/) - provide a web API so other processes can use the OCR service

## How do you deploy and run the project?

1. Install `uv` and the Tesseract OCR engine
2. Install the Python dependencies: `uv sync`
3. Put test video in `resources/oop.mp4`
4. Try the library: `uv run python preliminary/library_basics.py`
5. Start API: `uv run fastapi dev preliminary/simple_api.py`
6. Call an endpoint like `curl 127.0.0.1:8000/video/demo/frame/42/ocr`
7. Keep API running and in second terminal start the frontend　`uv run python -m http.server 5500 --directory frontend`
8. Open `http://localhost:5500` in a browser

## Frontend

The frontend is web page (HTML, CSS and JavaScript) in the `frontend` folder.
It runs as a separate process and talks to the FastAPI backend over HTTP.

### Keyboard shortcuts

| Key | Action |
|-----|--------|
| P | Play / pause |
| J | Back 5 seconds |
| L | Forward 5 seconds |
| R | Read the code at the current time |
| Tab | Move between controls |

### Features

- Video playback with play, pause and skip (multimedia)
- Reads the code at the current time with OCR on the server
- Checks the time in the browser before sending a request (client side validation)
- Text size setting that is saved for next time (personalisation)
- Status and error messages are read out by screen readers