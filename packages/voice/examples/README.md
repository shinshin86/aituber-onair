# Voice Package Examples

This directory contains examples demonstrating how to use the @aituber-onair/voice package in web applications.

## Local Irodori on Apple Silicon

[Irodori MLX Example](./react-irodori-mlx/) uses a user-provided reference clip
with MLX-Audio / Irodori-TTS v3 and plays speech through the voice package in a
React browser UI. Python and model caches are isolated with uv; `npm run setup`
prepares the environment and `npm run dev` starts both local services.

## 🚀 React + Vite Example

### [React Basic Example](./react-basic/)
Modern React + TypeScript example with Vite bundler - the recommended way to use the voice package!

- ✅ **No CORS issues** - Vite dev server handles everything
- ✅ **No .js extension problems** - Bundler resolves imports automatically
- ✅ **Hot reload** - Fast development experience
- ✅ **TypeScript support** - Full type safety
- ✅ **Production ready** - Can be built and deployed
- ✅ **Dynamic engine switching** - Real-time configuration updates
- ✅ **Smart API key management** - Automatic validation based on engine requirements

**Quick Start:**
```bash
cd react-basic
npm install
npm run dev
```

### Features

- **Multiple TTS Engines**: OpenAI TTS, OpenAI-Compatible TTS, Gradium, Aniwaffle, VOICEVOX, AIVIS Speech, VoicePeak, MiniMax, chibi-tts, mame-tts, kome-tts, awa-tts, tsubu-tts, Web Speech API
- **AivisSpeech Controls**: Tune speed, pitch, intonation strength, tempo dynamics, and silence lengths with AivisSpeech独自拡張
- **VOICEVOX Query Controls**: Adjust talk speed, pitch, intonation, silence lengths, sampling rate, stereo, and query flags directly from the UI
- **MiniMax Parameter Controls**: Adjust speed, volume, pitch, sample rate, bitrate, and format directly from the settings UI
- **Automatic URL Configuration**: Default URLs set based on library constants
- **Smart API Key Handling**: Required/optional validation per engine
- **Real-time Status Updates**: Visual feedback during synthesis
- **Error Handling**: Clear error messages and validation

## Getting Started

### Prerequisites

1. **Build the voice package:**
   ```bash
   cd ../
   npm install
   npm run build
   ```

2. **For local engines:**
   - **VOICEVOX**: Download from [voicevox.hiroshiba.jp](https://voicevox.hiroshiba.jp/)
   - **AIVIS Speech**: Set up local AIVIS Speech server (port 10101)
   - **VoicePeak**: Set up local VoicePeak server (port 20202)

3. **API Keys:**
   - **OpenAI**: Get from [platform.openai.com](https://platform.openai.com/)
   - **Gradium**: Get from the Gradium dashboard, then use the flagship voice selector in the React example
   - **Aniwaffle**: Create an API key in [Aniwaffle](https://aniwaffle.com) Studio, then pick a built-in voice or fetch the voice list
   - **MiniMax**: Register at MiniMax platform (requires API key + Group ID)

## Key Concepts

### 1. Voice Service Creation
```typescript
import { VoiceEngineAdapter, type VoiceServiceOptions } from '@aituber-onair/voice';

const options: VoiceServiceOptions = {
    engineType: 'openai',
    apiKey: 'your-api-key',
    speaker: 'alloy'
};

const voiceService = new VoiceEngineAdapter(options);
```

### 2. Basic Speech
```typescript
await voiceService.speak({ text: 'Hello, world!' });
```

### 3. Engine-Specific Configuration
```typescript
// Local engines (no API key needed)
const voicevoxService = new VoiceEngineAdapter({
    engineType: 'voicevox',
    speaker: 1,
    voicevoxQueryParameters: {
        speedScale: 1.1,
        pitchScale: 0.2,
        intonationScale: 1.25,
        volumeScale: 0.95,
    },
    voicevoxPrePhonemeLength: 0.12,
    voicevoxPostPhonemeLength: 0.08,
    voicevoxPauseLengthScale: 1.1,
    voicevoxOutputSamplingRate: 48000,
    voicevoxOutputStereo: true,
    voicevoxEnableKatakanaEnglish: false,
    voicevoxEnableInterrogativeUpspeak: true,
    voicevoxCoreVersion: '0.15.0',
});

// Cloud engines (API key required)
const openaiService = new VoiceEngineAdapter({
    engineType: 'openai',
    apiKey: 'sk-...',
    speaker: 'alloy'
});

// OpenAI-compatible endpoints such as Kokoro FastAPI
const openaiCompatibleService = new VoiceEngineAdapter({
    engineType: 'openaiCompatible',
    speaker: 'af_bella',
    openAiCompatibleApiUrl: 'http://localhost:8880/v1/audio/speech',
    openAiCompatibleModel: 'your-model-id',
});

// Browser-native Web Speech API (audio is played directly by the browser)
const webSpeechService = new VoiceEngineAdapter({
    engineType: 'webSpeech',
    speaker: '', // Optional SpeechSynthesisVoice name or voiceURI
    webSpeechLanguage: 'ja-JP',
});

// MiniMax (API key + Group ID + customizable parameters)
const minimaxService = new VoiceEngineAdapter({
    engineType: 'minimax',
    apiKey: 'your-api-key',
    groupId: 'your-group-id',
    speaker: 'male-qn-qingse',
    minimaxModel: 'speech-2.6-hd',
    minimaxVoiceSettings: {
        speed: 1.1,
        vol: 1.0,
        pitch: 0,
    },
    minimaxAudioSettings: {
        sampleRate: 32000,
        bitrate: 128000,
        format: 'mp3',
        channel: 2,
    },
    minimaxLanguageBoost: 'Japanese',
});

// Individual overrides (e.g., dynamic adjustments)
voiceService.updateOptions({
    minimaxSpeed: 1.3,
    minimaxAudioFormat: 'wav',
});

// Note:
// MiniMax accepts sampleRate values of 8000 / 16000 / 22050 / 24000 / 32000 / 44100 only.
// Accepted bitrates are 32000 / 64000 / 128000 / 256000.
// Any other value results in the API returning error code 2013 (invalid params).
// VOICEVOX outputSamplingRate commonly supports 8000 / 11025 / 16000 / 22050 / 24000 / 44100 / 48000 (Hz).
// Leave VOICEVOX fields blank to use API defaults. enable_katakana_english / enable_interrogative_upspeak default to true.

// AivisSpeech (VOICEVOX API compatible with extended parameters)
const aivisSpeechService = new VoiceEngineAdapter({
    engineType: 'aivisSpeech',
    speaker: 1,
    aivisSpeechQueryParameters: {
        speedScale: 1.05,
        tempoDynamicsScale: 1.1,
        volumeScale: 0.95,
    },
    aivisSpeechIntonationScale: 1.2,
    aivisSpeechPauseLength: 0.35,
    aivisSpeechOutputSamplingRate: 44100,
    aivisSpeechOutputStereo: true,
});
```

### 4. Dynamic Engine Switching
```typescript
// React state management for dynamic switching
const [engine, setEngine] = useState<EngineType>('openai');
const [voiceService, setVoiceService] = useState<VoiceEngineAdapter | null>(null);

// Update service when engine changes
useEffect(() => {
    const options = getEngineConfig(engine);
    setVoiceService(new VoiceEngineAdapter(options));
}, [engine]);
```

## Browser Compatibility

The voice package is designed for modern browsers with:
- ES Module support
- Web Audio API
- Async/await support
- Fetch API

Tested on:
- Chrome/Edge 90+
- Firefox 89+
- Safari 14+

## Troubleshooting

### Common Issues

1. **Import errors** - Make sure the voice package is built: `npm run build` from voice package root
2. **API errors** - Check your API keys and ensure local services are running
3. **CORS errors** - Not applicable with the React + Vite approach (that's the benefit!)

### Audio Playback

The React example handles audio playback automatically using the browser's built-in audio capabilities. No additional setup required.

## Next Steps

1. **Start with the React example** to understand the basic concepts
2. **Modify the example** to suit your needs
3. **Integrate into your project** using npm
4. **Build your own** voice-enabled applications

For production applications, consider:
- Environment variable management for API keys
- Error boundaries for robust error handling
- Loading states and user feedback
- Audio caching and optimization

## Support

For issues or questions:
- Check the [voice package README](../README.md)
- Review the [main project README](../../../README.md)
- Open an issue on GitHub
