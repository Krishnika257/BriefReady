import { describe, expect, it } from 'vitest';
import { maskContacts } from '../lib/mask';
describe('contact masking',()=>{
 it('masks email and phone while preserving string length',()=>{const input='Email jane@example.com or call +1 (555) 123-4567';const output=maskContacts(input);expect(output.length).toBe(input.length);expect(output).not.toContain('jane@example.com');expect(output).not.toContain('555')});
});
