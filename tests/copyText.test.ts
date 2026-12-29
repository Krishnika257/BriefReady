import { afterEach, describe, expect, it, vi } from 'vitest';
import { copyText } from '../app/copyText';

afterEach(() => vi.unstubAllGlobals());

function setup(writeText: ReturnType<typeof vi.fn> | undefined, fallback = true) {
  const field = { value: '', style: {} as Record<string, string>, setAttribute: vi.fn(), focus: vi.fn(), select: vi.fn(), remove: vi.fn() };
  const previous = { focus: vi.fn() };
  const document = { activeElement: previous, createElement: vi.fn(() => field), body: { appendChild: vi.fn() }, execCommand: vi.fn(() => fallback) };
  vi.stubGlobal('navigator', { clipboard: writeText ? { writeText } : undefined });
  vi.stubGlobal('window', { isSecureContext: true });
  vi.stubGlobal('document', document);
  return { field, previous, document };
}

describe('copy text', () => {
  it('copies text with the clipboard API', async () => {
    const write = vi.fn().mockResolvedValue(undefined);
    const { document } = setup(write);
    expect(await copyText('1. Who provides content?')).toBe(true);
    expect(write).toHaveBeenCalledWith('1. Who provides content?');
    expect(document.createElement).not.toHaveBeenCalled();
  });

  it('falls back when clipboard access is rejected and restores focus', async () => {
    const { field, previous, document } = setup(vi.fn().mockRejectedValue(new Error('blocked')));
    expect(await copyText('1. Deadline?\n2. Revisions?')).toBe(true);
    expect(field.value).toBe('1. Deadline?\n2. Revisions?');
    expect(document.execCommand).toHaveBeenCalledWith('copy');
    expect(field.remove).toHaveBeenCalled();
    expect(previous.focus).toHaveBeenCalled();
  });

  it('reports failure if both methods are unavailable', async () => {
    setup(undefined, false);
    expect(await copyText('Question')).toBe(false);
    expect(await copyText('  ')).toBe(false);
  });
});
