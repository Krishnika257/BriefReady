type ModelInfo = { name?: string; supportedGenerationMethods?: string[] };

/** Rank text Flash models that advertise generateContent support. */
export function selectGeminiModels(models: ModelInfo[], preferred?: string): string[] {
  const explicit = preferred?.trim().replace(/^models\//, '');
  const available = models
    .filter(model => model.supportedGenerationMethods?.includes('generateContent'))
    .map(model => model.name?.replace(/^models\//, '') ?? '')
    .filter(name => /^gemini-[\w.-]*flash[\w.-]*$/i.test(name) && !/tts|audio|image|live|robotics/i.test(name));
  const rank = (name: string) => /preview|experimental|\bexp\b/i.test(name) ? 1 : 0;
  available.sort((a, b) => rank(a) - rank(b) || Number(/lite/i.test(a)) - Number(/lite/i.test(b)) || b.localeCompare(a, undefined, { numeric: true }));
  return [...new Set([...(explicit ? [explicit] : []), ...available])].slice(0, 5);
}

export async function listGeminiModels(apiKey: string): Promise<ModelInfo[]> {
  const models: ModelInfo[] = [];
  let pageToken = '';
  do {
    const url = new URL('https://generativelanguage.googleapis.com/v1beta/models');
    url.searchParams.set('pageSize', '1000');
    if (pageToken) url.searchParams.set('pageToken', pageToken);
    const response = await fetch(url, { headers: { 'x-goog-api-key': apiKey }, signal: AbortSignal.timeout(10000), cache: 'no-store' });
    if (!response.ok) throw new Error(`Gemini model listing failed (${response.status}).`);
    const data: { models?: ModelInfo[]; nextPageToken?: string } = await response.json();
    models.push(...(data.models ?? []));
    pageToken = data.nextPageToken ?? '';
  } while (pageToken && models.length < 5000);
  return models;
}
