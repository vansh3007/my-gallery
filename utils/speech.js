import Voice from "@react-native-voice/voice";
import { PermissionsAndroid, Platform } from "react-native";

let recognizer = null;
let onResultCallback = null;

// Ask for microphone permission (Android only)
async function requestMicPermission() {
  if (Platform.OS === "android") {
    const granted = await PermissionsAndroid.request(
      PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
      {
        title: "Microphone Permission",
        message: "App needs access to your microphone for speech recognition",
        buttonPositive: "OK",
      }
    );
    return granted === PermissionsAndroid.RESULTS.GRANTED;
  }
  return true;
}

export async function startVoiceRecognition(onResult) {
  if (recognizer) {
    console.log("Voice recognition already active");
    return;
  }
  onResultCallback = onResult;

  if (Platform.OS === "web") {
    const SpeechRecognition =
      window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Voice recognition not supported in this browser");
      return;
    }
    recognizer = new SpeechRecognition();
    recognizer.continuous = true;
    recognizer.interimResults = true;
    recognizer.lang = "en-US";
    recognizer.onresult = (e) => {
      const last = e.results[e.results.length - 1][0].transcript;
      console.log("Web Speech result:", last);
      onResultCallback && onResultCallback(last);
    };
    recognizer.onerror = (err) => console.error("Web Speech error:", err);
    recognizer.start();
  } else {
    const hasPermission = await requestMicPermission();
    if (!hasPermission) {
      console.warn("Microphone permission denied");
      return;
    }

    try {
      // Stop any existing recognition first
      await Voice.stop();
      await Voice.destroy();
    } catch (e) {
      // Ignore errors if nothing was running
    }

    // Clear any old listeners
    Voice.removeAllListeners();

    // Register events
    Voice.onSpeechStart = (e) => {
      console.log("Speech started:", e);
      recognizer = Voice;
    };
    Voice.onSpeechEnd = (e) => {
      console.log("Speech ended:", e);
    };
    Voice.onSpeechPartialResults = (e) => {
      console.log("Partial Results:", e.value);
      const last = e.value?.[0];
      if (last && onResultCallback) {
        onResultCallback(last);
      }
    };
    Voice.onSpeechResults = (e) => {
      console.log("Final Results:", e.value);
      const last = e.value?.[0];
      if (last && onResultCallback) {
        onResultCallback(last);
      }
    };
    Voice.onSpeechError = (e) => {
      console.error("Voice error:", e);
      recognizer = null;
    };

    try {
      console.log("Starting voice recognition...");
      await Voice.start("en-US");
    } catch (err) {
      console.error("Voice start error:", err);
      recognizer = null;
    }
  }
}

export function stopVoiceRecognition() {
  if (Platform.OS === "web") {
    if (recognizer) {
      recognizer.stop();
    }
  } else {
    Voice.stop()
      .then(() => Voice.destroy())
      .then(() => {
        Voice.removeAllListeners();
        console.log("Voice recognition stopped & destroyed");
      })
      .catch((err) => console.warn("Stop error:", err));
  }

  recognizer = null;
  onResultCallback = null;
}
