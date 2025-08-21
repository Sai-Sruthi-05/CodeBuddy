require('dotenv').config();
const axios = require('axios');

const GEMINI_API_KEY = process.env.GEMINI_API_KEY;
const HUGGINGFACE_API_KEY = process.env.HUGGINGFACE_API_KEY;

console.log("Loaded GEMINI_API_KEY:", GEMINI_API_KEY ? "✓" : "Not Found");
console.log("Loaded HUGGINGFACE_API_KEY:", HUGGINGFACE_API_KEY ? "✓" : "Not Found");

async function generateGeminiResponse(promptText) {
  try {
    const response = await axios.post(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-pro-latest:generateContent?key=${GEMINI_API_KEY}`,
      {
        contents: [{ parts: [{ text: promptText }] }],
      },
      {
        headers: {
          'Content-Type': 'application/json',
        },
      }
    );

    const result =
      response.data.candidates?.[0]?.content?.parts?.[0]?.text ||
      'No response from Gemini.';
    return result;
  } catch (error) {
    console.error('Gemini API Error:', error.response?.data || error.message);
    return null; 
  }
}

async function generateHuggingFaceResponse(promptText, model = 'tiiuae/falcon-7b-instruct') {
  try {
    const response = await axios.post(
      `https://api-inference.huggingface.co/models/${model}`,
      {
        inputs: promptText,
      },
      {
        headers: {
          Authorization: `Bearer ${HUGGINGFACE_API_KEY}`,
          'Content-Type': 'application/json',
        },
      }
    );

    const result =
      response.data?.[0]?.generated_text || response.data?.generated_text || 'No response from Hugging Face.';
    return result;
  } catch (error) {
    console.error('Hugging Face API Error:', error.response?.data || error.message);
    return 'Error contacting Hugging Face API';
  }
}

async function generateResponse(promptText, provider = 'gemini') {
  if (provider === 'huggingface') {
    return await generateHuggingFaceResponse(promptText);
  }

  const geminiResponse = await generateGeminiResponse(promptText);
  if (geminiResponse) return geminiResponse;

  console.warn('Falling back to Hugging Face...');
  return await generateHuggingFaceResponse(promptText);
}

module.exports = {
  generateGeminiResponse,
  generateHuggingFaceResponse,
  generateResponse,
};
