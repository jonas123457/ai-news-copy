/**
 * Copied from snippets/llm/bayer-llm-client.js and adapted:
 * always sets max_tokens; never falls back to a public LLM endpoint.
 */
const axios = require('axios');

const LLM_CONFIG = {
  endpoint: process.env.SECRET_1 || process.env.LLM_ENDPOINT,
  apiKey: process.env.API_KEY || process.env.LLM_API_KEY,
  model: process.env.SECRET_2 || process.env.LLM_MODEL || 'gpt-4',
  temperature: parseFloat(process.env.LLM_TEMPERATURE) || 0.2,
  maxTokens: parseInt(process.env.LLM_MAX_TOKENS, 10) || 800
};

function isConfigured() {
  return Boolean(LLM_CONFIG.endpoint && LLM_CONFIG.apiKey);
}

async function callLLM(prompt, options = {}) {
  const { endpoint, apiKey, model, temperature, maxTokens } = LLM_CONFIG;

  if (!endpoint || !apiKey) {
    if (options.skipMock) {
      throw new Error('LLM not configured - set SECRET_1 and API_KEY environment variables');
    }
    console.warn('[LLM] No endpoint/API key configured, using mock response');
    return options.mockResponse || '';
  }

  const selectedModel = options.model || model;
  const fullEndpoint = endpoint.endsWith('/chat/completions')
    ? endpoint
    : `${endpoint.replace(/\/$/, '')}/chat/completions`;

  const systemPrompt = options.systemPrompt || 'You are a helpful assistant.';
  const tokenLimit = options.maxTokens || maxTokens || 800;

  const body = {
    model: selectedModel,
    messages: [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: prompt }
    ],
    temperature: options.temperature ?? temperature,
    max_tokens: tokenLimit
  };

  try {
    const response = await axios.post(fullEndpoint, body, {
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json'
      },
      timeout: 120000
    });

    return response.data.choices[0].message.content;
  } catch (error) {
    console.error('[LLM] API call failed:', error.message);
    throw new Error('LLM API call failed');
  }
}

function parseJsonFromLlm(text) {
  if (!text) return null;
  const match = String(text).match(/\{[\s\S]*\}/);
  if (!match) return null;
  try {
    return JSON.parse(match[0]);
  } catch {
    return null;
  }
}

module.exports = { callLLM, isConfigured, parseJsonFromLlm, LLM_CONFIG };
