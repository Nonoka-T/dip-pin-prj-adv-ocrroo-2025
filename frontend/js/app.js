// Connect the page to the classes in api.js, validation.js and preference.js

const api = new OcrApiClient("http://127.0.0.1:8000", "demo");
const preferences = new UserPreferences();
let validator = null; // create after we know the video length

// Elements on the page
const statusText = document.getElementById("status");
const player = document.getElementById("player");
const playButton = document.getElementById("play-button");
const backButton = document.getElementById("back-button");
const forwardButton = document.getElementById("forward-button");
const readButton = document.getElementById("read-button");
const timeForm = document.getElementById("time-form");
const timeInput = document.getElementById("time-input");
const timeError = document.getElementById("time-error");
const ocrOutput = document.getElementById("ocr-output");
const textSizeSelect = document.getElementById("text-size");

///show message, screen readers read it because of role="status".
function showStatus(message) {
    statusText.textContent = message;
}

// Turn all the video control on or off
function setControlsEnabled(enabled) {
    const controls = document.querySelectorAll(".controls button, #time-form button, #time-input");
    controls.forEach(function (control) {
        control.disabled = !enabled;
    });
}

//Start up

async function start() {
    // Personalisation: use saved text size
    const savedSize = preferences.loadTextSize();
    textSizeSelect.value = savedSize;
    preferences.applyTextSize(savedSize);

    setControlsEnabled(false);

    // Validation: check that we can connect to python server
    try {
        const info = await api.getVideoInfo();
        validator = new TimeValidator(info.duration_seconds);
        player.src = api.getStreamUrl();
        setControlsEnabled(true);
        showStatus(`Video ready. It is ${Math.floor(info.duration_seconds)} seconds long.`);
    } catch (error) {
        showStatus("Error: cannot connect to the server. Check if backend is running then reload the page.");
    }
}

// Multimedia

function togglePlay() {
    if (player.paused) {
        player.play();
    } else {
        player.pause();
    }
}

function skip(seconds) {
    let newTime = player.currentTime + seconds;
    if (newTime < 0) {
        newTime = 0;
    }
    if (newTime > player.duration) {
        newTime = player.duration;
    }
    player.currentTime = newTime;
    showStatus(`Moved to ${Math.floor(newTime)} seconds.`);
}

// Keep button text the same as the player state
player.addEventListener("play", function () {
    playButton.textContent = "Pause (P)";
});
player.addEventListener("pause", function () {
    playButton.textContent = "Play (P)";
});
player.addEventListener("error", function () {
    showStatus("Error: video could not be loaded.");
});

//OCR
async function readCode(seconds) {
    showStatus(`Reading the code at ${seconds} seconds...`);
    readButton.disabled = true;

    try {
        const text = await api.getTextAtTime(seconds);
        if (text === "") {
            ocrOutput.textContent = "No code was found.";
            showStatus(`No code was found at ${seconds} seconds.`);
        } else {
            ocrOutput.textContent = text;
            showStatus(`Finished reading the code at ${seconds} seconds.`);
        }
    } catch (error) {
        if (error instanceof TypeError) {
            // fetch() from api.js throw TypeError when the server cannot be reached
            showStatus("Error: cannot connect to the server. Check if the backend is running.");
        } else {
            showStatus(`Error: ${error.message}`);
        }
    } finally {
        readButton.disabled = false;
    }
}

function readCodeAtCurrentTime() {
    player.pause();
    const seconds = Math.round(player.currentTime * 100) / 100;

    const message = validator.validate(String(seconds));
    if (message !== "") {
        showStatus(`Error: ${message}`);
        return;
    }
    readCode(seconds);
}

// Button
playButton.addEventListener("click", togglePlay);
backButton.addEventListener("click", function () { skip(-5); });
forwardButton.addEventListener("click", function () { skip(5); });
readButton.addEventListener("click", readCodeAtCurrentTime);

//Go to time line (client side validation
timeForm.addEventListener("submit", function (event) {
    event.preventDefault(); //stop the page from reloading

    const message = validator.validate(timeInput.value);
    if (message !== "") {
        //Invalid: show error and do not send a request to the server
        timeError.textContent = message;
        timeInput.setAttribute("aria-invalid", "true");
        timeInput.focus();
        return;
    }

    timeError.textContent = "";
    timeInput.removeAttribute("aria-invalid");

    const seconds = Number(timeInput.value.trim());
    player.pause();
    player.currentTime = seconds;
    readCode(seconds);
});

//keyboard shortcut
document.addEventListener("keydown", function (event) {
    // Don't use shortcut while user is typing in a box
    const tag = event.target.tagName;
    if (tag === "INPUT" || tag === "SELECT" || tag === "TEXTAREA") {
        return;
    }
    if (event.ctrlKey || event.altKey || event.metaKey) {
        return;
    }
    if (playButton.disabled) {
        return; // not connected to the server yet
    }

    const key = event.key.toLowerCase();
    if (key === "p") {
        togglePlay();
    } else if (key === "j") {
        skip(-5);
    } else if (key === "l") {
        skip(5);
    } else if (key === "r") {
        readCodeAtCurrentTime();
    }
});

//Personalisation
textSizeSelect.addEventListener("change", function () {
    preferences.saveTextSize(textSizeSelect.value);
    showStatus(`Text size change to ${textSizeSelect.options[textSizeSelect.selectedIndex].text}`);
});

start();