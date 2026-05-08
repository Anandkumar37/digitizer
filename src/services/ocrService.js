/**
 * Simple Text Digitizer - Production OCR Service
 * Uses Gemini Vision API for high-precision, literal transcription.
 */

// --- ⚠️ API CONFIGURATION ⚠️ ---
// Replace this with your Google AI API Key from https://aistudio.google.com/
const GEMINI_API_KEY = process.env.REACT_APP_GEMINI_API_KEY;
const GEMINI_MODEL = 'gemini-3-flash-preview';

/**
 * THE STRICT LITERAL PROMPT
 */
const STRICT_SYSTEM_PROMPT = `You are a literal OCR mirror. Transcribe exactly what is in the image. If the user wrote 'ANAND', your response must be exactly 'ANAND'. No extra talk, no examples, just the text from the image.`;

/**
 * Calls the real Gemini API to digitize handwriting.
 * 
 * @param {string} imageBase64 - Full base64 string from canvas (including data:image/png;base64,)
 * @param {function} onProgress - Progress callback
 */
export async function processHandwriting(imageBase64, onProgress) {
  if (!GEMINI_API_KEY || GEMINI_API_KEY === 'PASTE_YOUR_GEMINI_API_KEY_HERE') {
    // Fallback/Warning if key is missing during testing
    console.warn("Gemini API Key is missing. Please set GEMINI_API_KEY in ocrService.js");
    return {
      rawText: "[ERROR: API Key Missing]\n\nPlease set your Google AI API Key in src/services/ocrService.js to enable real-time transcription.",
      metadata: { temperature: 0, model: "N/A" }
    };
  }

  onProgress?.({ label: 'Connecting to Gemini Vision...' });

  try {
    // Extract raw base64 data (strip prefix)
    const base64Data = imageBase64.split(',')[1];

    const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent?key=${GEMINI_API_KEY}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{
          parts: [
            { text: STRICT_SYSTEM_PROMPT },
            { inline_data: { mime_type: 'image/png', data: base64Data } }
          ]
        }],
        generationConfig: {
          temperature: 0, // Zero creativity
          topP: 1,
          topK: 1,
          maxOutputTokens: 2048,
        }
      })
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error?.message || 'API Request Failed');
    }

    const data = await response.json();
    const rawText = data.candidates?.[0]?.content?.parts?.[0]?.text || "[No text detected]";

    return {
      rawText: rawText.trim(),
      metadata: {
        processedAt: new Date().toISOString(),
        model: GEMINI_MODEL,
        temperature: 0,
        imageHash: imageBase64.slice(-8),
      },
    };
  } catch (err) {
    console.error("OCR Error:", err);
    throw new Error(`Gemini API Error: ${err.message}`);
  }
}