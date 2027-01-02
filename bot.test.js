import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, rm, readFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createBot, fileStore, gifts } from './bot.js';

const chat={id:123,type:'private'};
const owner={id:123};
const connection={id:'conn',user:owner,user_chat_id:123,is_enabled:true,rights:{can_reply:true}};
const dm=text=>({message:{chat,from:owner,text}});
const tap=data=>({callback_query:{id:'42',from:owner,data,message:{chat,message_id:7}}});
const business=text=>({business_message:{business_connection_id:'conn',message_id:11,from:owner,chat:{id:99,type:'private'},text}});
function fixture(){
  const records = new Map(), calls=[];
  const f={calls,connection};
  const api=async(method,data)=>{
    calls.push({method,...data});
    if(method==='getBusinessConnection')return f.connection;
    if(f.rejectLink && data.reply_markup?.inline_keyboard.some(row=>row[0].url))throw Error('BUTTON_URL_INVALID');
  };
  f.handle=createBot(api,{get:id=>records.get(id)||{},set:(id,x)=>records.set(id,x)},'LoveTestBot','https://t.me/LoveTestBot?startapp=love&mode=compact');
  f.last=()=>calls.at(-1);
  f.rows=()=>f.last().reply_markup.inline_keyboard.flat();
  return f;
}

test('first start, setup, copy, settings and unverified status',async()=>{
  const f=fixture();
  await f.handle(dm('/start'));
  assert.deepEqual(f.rows().map(x=>x.text),['Русский','English','Фембойский 🎀']);
  await f.handle(tap('lang:ru'));
  assert.match(f.rows()[0].text,/Подключить бота/);
  assert.equal(f.rows()[0].copy_text.text,'@LoveTestBot');
  assert.equal(f.rows()[1].url,'tg://settings/business');
  await f.handle(tap('check:ru'));
  assert.match(f.last().text,/не подтверждено/);
  assert.ok(!f.rows().some(x=>x.callback_data==='commands:ru'));
  f.rejectLink=true;
  await f.handle(tap('check:ru'));
  assert.ok(!f.rows().some(x=>x.url));
  assert.match(f.last().text,/Автоматизация чатов/);
});
for (const lang of ['ru','en','fem']){
  test(lang+' connection events and permissions',async()=>{
    const f=fixture();
    await f.handle(tap('lang:'+lang));
    await f.handle({business_connection:connection});
    assert.equal(f.last().method,'sendMessage');
    assert.equal(f.rows()[0].callback_data,'commands:'+lang);
    await f.handle(tap('commands:'+lang));
    for (const gift of gifts)assert.ok(f.last().text.includes('.'+gift[lang==='en'?3:2]));
    assert.equal(f.rows()[0].callback_data,'home:'+lang);
    f.connection={...connection,rights:{can_reply:false}};
    await f.handle(tap('home:'+lang));
    assert.match(f.last().text,/⚠️/);
    await f.handle({business_connection:{...connection,is_enabled:false}});
    assert.doesNotMatch(f.last().text,/✅/);
    assert.ok(f.rows().some(x=>x.copy_text?.text==='@LoveTestBot'));
  });
}
test('every bilingual alias opens its own animation',async()=>{
  const f=fixture();
  await f.handle(tap('lang:en'));
  for(const gift of gifts) for(const key of gift.slice(2,4)){
    await f.handle(business(' .'+key.toUpperCase()+'! '));
    assert.equal(f.last().chat_id,99);
    if (gift[0]==='kiss') {
      assert.equal(f.last().method,'editMessageMedia');
      assert.equal(f.last().message_id,11);
      assert.equal(f.last().business_connection_id,'conn');
      assert.equal(f.last().media.media,'attach://kiss');
      continue;
    }
    assert.equal(f.last().method,'editMessageText');
    assert.equal(f.last().business_connection_id,'conn');
    const btn=f.rows()[0];
    assert.equal(btn.text,'For you '+gift[1]);
    assert.equal(btn.url,'https://t.me/LoveTestBot?startapp='+gift[0]+'&mode=compact');
  }
  await f.handle({edited_business_message:business('люблю').business_message});
  assert.match(f.rows()[0].url,/startapp=love/);
});
test('ignore recipients, groups, forwarded messages, unrecognized commands and missing rights',async()=>{
  const f=fixture();
  for(const patch of [{from:{id:99}},{chat:{type:'group'}},{forward_origin:{}},{sender_business_bot:{}}]){
    await f.handle({business_message:{...business('.орбита').business_message,...patch}});
  }
  for(const value of ['цветок','призма','.сакура потом','.привет','..love',''])await f.handle(business(value));
  f.connection={...connection,rights:{}};
  await f.handle(business('.салют'));
  f.connection={...connection,is_enabled:false};
  await f.handle(business('.салют'));
  assert.ok(f.calls.every(c=>c.method==='getBusinessConnection'));
});
test('saved language and connection survive a local restart',async t=>{
  const dir=await mkdtemp(join(tmpdir(),'love-'));
  t.after(()=>rm(dir,{recursive:true,force:true}));
  const file=join(dir,'store.json');
  const store=await fileStore(file);
  await store.set(1,{lang:'en',connection:'c1'});
  assert.deepEqual((await fileStore(file)).get(1),{lang:'en',connection:'c1'});
});
test('all scenes reachable in the Mini App',async()=>{
  const html=await readFile(new URL('./public/index.html',import.meta.url),'utf8');
  for(const [id] of gifts.slice(2))assert.ok(html.includes("'"+id+"'"));
  for(const file of ['flower.mp4','love_1080x1920.mp4'])assert.ok(html.includes(file));
});
