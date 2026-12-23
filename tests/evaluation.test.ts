import { describe, expect, it } from 'vitest';
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import cases from './evaluation-requests.json';
import { analyse } from '../lib/rules';

describe('20-request evaluation smoke set',()=>{
  it('runs every request and records rule output for review',()=>{
    const results = cases.map(testCase=>({
      id:testCase.id,
      request:testCase.request,
      expected:testCase.expected,
      items:analyse(testCase.request).map(item=>({category:item.category,text:item.text,status:item.status,quote:item.quote?.text??null})),
    }));
    expect(results).toHaveLength(20);
    writeFileSync(resolve(process.cwd(),'tests/evaluation-results.json'),JSON.stringify(results,null,2)+'\n');
  });
});
