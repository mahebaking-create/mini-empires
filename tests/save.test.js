const test=require('node:test');
const assert=require('node:assert/strict');
const {profileKey,normalizedName,read,write,clear}=require('../save.js');

const castle=(side,type='castle')=>({side,type,x:100,y:200,hp:500,max:700,cd:0});
const save=(overrides={})=>({playerName:'Ada Player',round:4,total:812,res:[600,450,320],workers:9,forge:2,units:[{side:0,type:'dragon',x:300,y:190,hp:720,max:850,cd:0.4}],buildings:[castle(0),castle(1),castle(0,'tower')],t:44,wave:2,raid:61,order:{x:420,y:210},done:false,result:null,started:true,paused:false,speed:2,batch:5,message:'Army moving',snapshot:{res:[600,450,320],workers:9,forge:2,units:[{side:0,type:'dragon',x:300,y:190,hp:720,max:850,cd:0.4}],buildings:[castle(0),castle(1)]},...overrides});
const storage=()=>{const values=new Map();return{getItem:key=>values.get(key)||null,setItem:(key,value)=>values.set(key,value),removeItem:key=>values.delete(key),values}};

test('profiles are stable across case and whitespace differences',()=>{
  assert.equal(profileKey(' Ada   Player '),profileKey('ada player'));
  assert.equal(normalizedName(' Ada   Player '),'Ada Player');
  assert.notEqual(profileKey('Ada Player'),profileKey('Grace Player'));
});

test('round state restores all campaign and retry fields',()=>{
  const store=storage();
  assert.equal(write(store,'Ada Player',save()),true);
  assert.deepEqual(read(store,'ada player'),{...save(),version:1,playerName:'Ada Player'});
});

test('invalid, obsolete, and incomplete saves safely load as empty',()=>{
  const store=storage();
  store.setItem(profileKey('Ada Player'),'{broken');
  assert.equal(read(store,'Ada Player'),null);
  const obsolete=save({version:0});
  store.setItem(profileKey('Ada Player'),JSON.stringify(obsolete));
  assert.equal(read(store,'Ada Player'),null);
  assert.equal(write(store,'Ada Player',save({round:21})),false);
  assert.equal(write(store,'Ada Player',save({units:[{side:0,type:'unknown'}]})),false);
  assert.equal(write(store,'Ada Player',save({snapshot:null})),false);
});

test('failed round retry state and a completed round result are valid saves',()=>{
  const store=storage();
  assert.equal(write(store,'Ada Player',save({done:true,result:false,paused:false})),true);
  assert.equal(read(store,'Ada Player').result,false);
  assert.equal(write(store,'Ada Player',save({done:true,result:true,round:20})),true);
});

test('intentional restart can remove only the selected profile save',()=>{
  const store=storage();
  assert.equal(write(store,'Ada Player',save()),true);
  assert.equal(write(store,'Grace Player',save({playerName:'Grace Player'})),true);
  assert.equal(clear(store,'Ada Player'),true);
  assert.equal(read(store,'Ada Player'),null);
  assert.ok(read(store,'Grace Player'));
});
