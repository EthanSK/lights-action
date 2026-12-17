import assert from 'node:assert/strict';
import test from 'node:test';
import {detailControl} from './quality.mjs';

// A short hitch, a hidden tab and a genuinely slow visit are different conditions. — GPT-6.3 Astra
test('adjusts after sustained load, remembers and recovers on a new visit',()=>{
  const saved=new Map();
  const host={devicePixelRatio:2,localStorage:{getItem:k=>saved.get(k),setItem:(k,v)=>saved.set(k,v)}};
  let sample=detailControl(host);
  const frames=(n,ms)=>{let result;while(n--)result=sample(time+=ms,true);return result};
  let time=0;
  assert.equal(frames(42,40),2);
  assert.equal(frames(1,5000),2);
  assert.equal(frames(42,40),2);
  assert.equal(sample(time+=10,false),2);
  assert.equal(frames(82,40),1.25);
  sample=detailControl(host);
  assert.equal(frames(1,16),1.25);
  assert.equal(frames(492,16),2);
  assert.equal(detailControl(host)(1,true),2);
});
test('unavailable storage and invalid hints never prevent drawing',()=>{
  const host={devicePixelRatio:2,get localStorage(){throw new Error('Unavailable')}};
  const sample=detailControl(host);
  assert.equal(sample(1,true),2);
  for(let i=1;i<100;i++)sample(1+i*40,true);
  assert.equal(sample(4001,true),1.25);
  assert.equal(detailControl({devicePixelRatio:2,localStorage:{getItem:()=>'-5'}})(1,true),2);
});
