export const VOIGHT_API_BASE_URL = 'https://gateway.voight.xyz/v1';
export const ENDPOINT_VOIGHT_CHAT_COMPLETIONS_API = `${VOIGHT_API_BASE_URL}/chat/completions`;

export const MODEL_VOIGHT_QWEN_3_8_27B = 'qwen/qwen3.8-27b';
export const MODEL_VOIGHT_QWEN_4_35B_A3B = 'qwen/qwen4-35b-a3b';
export const MODEL_VOIGHT_GLM_5_4 = 'z-ai/glm-5.4';
export const MODEL_VOIGHT_GLM_5_3_FLASH = 'z-ai/glm-5.3-flash';

export const VOIGHT_SUPPORTED_MODELS = [
  MODEL_VOIGHT_QWEN_3_8_27B,
  MODEL_VOIGHT_QWEN_4_35B_A3B,
  MODEL_VOIGHT_GLM_5_4,
  MODEL_VOIGHT_GLM_5_3_FLASH,
];
