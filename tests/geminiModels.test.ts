import { describe, expect, it } from 'vitest';
import { selectGeminiModels } from '../lib/geminiModels';

describe('Gemini model selection', () => {
  it('selects text Flash models that support generation and respects an override', () => {
    const models = [
      { name: 'models/gemini-3.8-flash', supportedGenerationMethods: ['generateContent'] },
      { name: 'models/gemini-3.8-flash-tts', supportedGenerationMethods: ['generateContent'] },
      { name: 'models/gemini-live-1', supportedGenerationMethods: ['bidiGenerateContent'] },
      { name: 'models/gemini-other-flash', supportedGenerationMethods: ['embedContent'] },
    ];
    expect(selectGeminiModels(models, 'models/custom-model')).toEqual(['custom-model', 'gemini-3.8-flash']);
  });

  it('deduplicates overrides and ignores models without generation support', () => {
    expect(selectGeminiModels([{ name: 'models/gemini-3.8-flash', supportedGenerationMethods: ['generateContent'] }], 'gemini-3.8-flash'))
      .toEqual(['gemini-3.8-flash']);
    expect(selectGeminiModels([{ name: 'models/gemini-flash' }])).toEqual([]);
  });
});
