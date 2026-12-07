const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const root = path.join(__dirname,'../..');
const src = file => fs.readFileSync(path.join(root,file),'utf8');
const {cards,evaluate} = vm.runInNewContext(
  src('src/data/a1-cards.js')+'\n'+src('src/js/120-a1-feedback.js')+'\n({cards:a1Cards,evaluate:a1ExamFeedback.evaluate})'
);
const forCard = (id, text) => evaluate(cards.find(c=>c.id===id),text);
const positives = [
  ['01','我的名字叫马文'],['01','我叫Илья'],['02','我的朋友名字叫小王'],['03','他叫王文'],['04','她姓陈'],
  ['05','赵老师是我的中文老师'],['06','我的好朋友是伊利亚'],['07','她是我的英文老师'],
  ['08','不是'],['09','对，我是大学生'],['10','我弟弟是大学生'],['11','她不是'],['12','他是大学生'],
  ['13','我也学中文'],['14','我不学西班牙语'],['15','他在学英文'],['16','她学西语'],
  ['17','他学习阿拉伯语和俄语'],['17','什么语言都不学'],['18','一个也没有'],['18','三位朋友'],
  ['19','我什么球都不打'],['20','他喜欢打羽毛球'],['21','没有'],['22','我今天没吃蛋糕'],
  ['23','我没有铅笔盒'],['24','今天我不听歌'],['25','我有本子'],['26','有二十本笔记本'],
  ['27','没有文具盒'],['28','不是我的生日'],['29','有光盘'],['30','今天我心情不太好'],['30','我不是很高兴'],
];
for (const c of cards) {
  const yes = evaluate(c,c.answer);
  assert.equal(yes.kind,'clear',c.id+' canonical '+c.answer);
  assert.equal(yes.heard,c.answer);
  assert.equal(yes.examples.length,2);
  assert.ok(yes.examples.every(e=>e.zh && e.py && e.ru));
  assert.notEqual(yes.examples[1].zh,c.answer);
  assert.equal(evaluate(c,yes.examples[1].zh).kind,'clear',c.id+' alternate '+yes.examples[1].zh);
  assert.equal(evaluate(c,'呃，嗯…').kind,'unclear',c.id+' no clear speech');
  assert.equal(evaluate(c,'').examples.length,0,c.id+' remains blind after silence');
}
for (const [id,text] of positives) assert.equal(forCard(id,text).kind,'clear',id+': '+text);
const mistakes=[
  ['01','我叫什么名字','叫'],['02','我叫安娜','о себе'],['03','我的英语老师叫王兰','китайского'],
  ['04','我的中文老师叫安娜','английского'],['09','我是大学生吗','吗'],['19','我打足球','踢足球'],
  ['20','他踢篮球','打'],['23','我不有文具盒','没有'],['26','我有三笔记本','本'],['27','我有两文具盒','个'],
  ['30','我是很高兴','是']
];
for (const [id,text,cue] of mistakes){
  const result=forCard(id,text);
  assert.equal(result.kind,'retry',id+': '+text);
  assert.ok(result.repair.includes(cue),result.repair);
  assert.match(result.repair,/Если расшифровка совпала/);
}
const uncertain=[
  ['01','我住在上海'],['03','他很好看'],['05','王老师不是我的汉语老师'],['07','我的英语老师是英语老师吗？','retry'],
  ['10','对'],['13','我的妈妈也学汉语'],['17','他学什么语'],['18','我有'],['19','我打什么球'],
  ['21','我看电影'],['26','有'],['30','还不错，就是有点累'],
];
for(const [id,text,kind='review'] of uncertain) assert.equal(forCard(id,text).kind,kind,id+': '+text);
assert.equal(evaluate(undefined,'你好').kind,'review');
assert.equal(evaluate(cards[0],null).kind,'unclear');
console.log('A1 exam feedback: all 30 canonical/alternate/silence cases, '+positives.length+' additional valid replies, '+mistakes.length+' precise repairs, '+uncertain.length+' ambiguous/non-answer cases passed.');
const heardOnlyYes = forCard('03','是');
assert.equal(heardOnlyYes.kind,'review');
assert.match(heardOnlyYes.title,/Не удалось разобрать полный ответ/);
assert.match(heardOnlyYes.detail,/как зовут преподавателя китайского/);

// The screenshot's junk CTC text and invented-looking alternatives must never reach the learner.
for (const text of ['就说么说他就去', '不清楚随便说', '皮斯基若吧皮斯基若吧', '皮斯基若吧吗']) {
  const result = forCard('03', text);
  assert.equal(result.kind,'review',text);
  assert.equal(result.heard,'',text);
  assert.equal(result.repair,'',text);
}

assert.equal(forCard('03','你的汉语老师叫什么名字？').title,'В записи слышится сам вопрос');
