import { genkit } from 'genkit';
import { googleAI } from '@genkit-ai/google-genai';
import { ollama } from 'genkitx-ollama';

// Глобальная конфигурация Genkit. 
// При вызове generate/prompt мы сможем передавать настройки провайдера.
export const ai = genkit({
  plugins: [
    googleAI(),
    ollama({
      baseUrl: 'http://localhost:11434', // Значение по умолчанию, будет переопределено в flow если нужно
    }),
  ],
  model: 'googleai/gemini-2.5-flash', // Модель по умолчанию
});
