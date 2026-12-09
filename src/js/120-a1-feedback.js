// A1 formative feedback on locally recognised text. This does not infer a learner's
// pronunciation or the truth of personal facts. Uncovered free-form replies stay ungraded.
const a1ExamFeedback = (() => {
  const friend = '(?:我(?:的)?(?:好)?朋友|(?:好)?朋友|[他她])';
  const self = '(?:我)?';
  const today = '(?:(?:今天)?我?|我今天)';
  const one = '[一二三四五六七八九]';
  const digit = '[一二两三四五六七八九]';
  const tens = `(?:${one}?十${one}?)`;
  const hundreds = `(?:${digit}百(?:${one}十${one}?|零${one})?)`;
  const thousands = `(?:${digit}千(?:${one}百(?:${one}十${one}?|零${one})?|零(?:${one}十${one}?|${one}))?)`;
  // ASR may normalize spoken numbers to Arabic digits. Han numeral sequences
  // must instead use valid place values; 一二三 isn't a notebook count.
  const number = `(?:[0-9]{1,4}|[零〇]|${digit}|${tens}|${hundreds}|${thousands})`;
  const rawNumber = '[零〇一二两三四五六七八九十百千万0-9]+';
  const numberOK = new RegExp(`^${number}$`,'u');
  const language = '(?:[\\p{Script=Han}]{1,12}语|[中英]文)';
  const yesNo = (pattern) => new RegExp(`^${pattern}$`, 'u');
  const membership = (subject, title) => yesNo(`(?:${subject})?(?:现在)?(?:也)?不?是(?:${title})?`);
  const studying = (subject, lang) => yesNo(`(?:${subject})?(?:现在)?(?:也)?(?:(?:不|没)?在?|正在)学(?:习)?(?:${lang})?`);
  const possession = (subject, item) => yesNo(`(?:${subject})?(?:也)?(?:(?:没)?有(?:${item})?|没(?:${item})?)`);
  const counted = (item, measure) => yesNo(`(?:我)?(?:(?:一${measure}也)?没有(?:${item})?|(?:有)?(?:大概|大约)?${number}(?:多)?${measure}(?:半|多)?(?:${item})?(?:左右)?)`);
  const surname = '(?:欧阳|司马|上官|诸葛|[赵钱孙李周吴郑王冯陈褚卫蒋沈韩杨朱秦许何吕施张孔曹严华金魏陶姜谢邹喻潘葛范彭鲁韦昌马苗方任袁柳唐罗薛雷贺倪汤滕殷郝安常于傅齐康伍余孟顾黄萧尹姚邵汪毛戴宋熊舒杜阮梁贾路江童颜郭梅林钟徐邱高夏蔡田胡凌万卢莫房解丁洪包左石崔程龚陆荣翁温庄叶苏刘龙邓廖谭董赖白侯武段乔曾冉俞黎欧付甘邢聂肖易])';
  const surnameOnly = new RegExp(`^${surname}$`,'u');
  const titledName = new RegExp(`^${surname}[\\p{Script=Han}]{0,2}老师$`,'u');
  const familiarFullName = new RegExp(`^${surname}[\\p{Script=Han}]{1,2}$`,'u');
  const familiarName = /^(?:小[\p{Script=Han}]|安娜|大卫|伊利亚|阿丽娜|玛丽|彼得|约翰)$/u;
  const hanName = /^[\p{Script=Han}]{2,9}(?:[·・][\p{Script=Han}]{1,8})?$/u;
  const namedOther = /^(?:\p{Lu}[\p{Script=Latin}\p{Script=Cyrillic}\p{M}]{1,15})(?:[-·・]\p{Lu}[\p{Script=Latin}\p{Script=Cyrillic}\p{M}]{1,15})?$/u;
  const kin = /^(?:我(?:的)?)?(?:爸爸|妈妈|哥哥|姐姐|弟弟|妹妹|父亲|母亲|同学|朋友|好朋友)$/u;
  const commonWords = /^(?:我|你|他|她|是|不是|对|不对|不知道|没错|好的|嗯|啊|没有|有|不|没|谢谢|老师|英语老师|汉语老师|中文老师|英文老师|名字|今天|学生|大学生|中学生|错了|错|了|什么|谁|什么名字|我不知道|我不记得|不认识|不清楚|就说么说他就去)$/u;
  const notNaming = /(?:叫|姓|是谁|什么|名字|为什么|不知道|不记得|不认识|不是|没有|[我你他她](?:的|去|来|说|听|看|叫|做|学|吃|喝)|去看|去听|去吃|可能|应该|(?:们|的|了|吗|呢)$)/u;
  function candidate(x, broad=false) {
    if (!x || commonWords.test(x) || notNaming.test(x)) return false;
    return titledName.test(x) || familiarName.test(x) || familiarFullName.test(x)
      || (broad && (hanName.test(x) || namedOther.test(x)));
  }
  const zhTeacher = '(?:汉语|中文)老师';
  const enTeacher = '(?:英语|英文)老师';
  const teacherSubject = role => `(?:我(?:的)?)?(?:${role}|老师)|[他她]`;
  function namingFit(subject, {teacher=false, canonical=''}={}) {
    const frame = new RegExp(`^((?:${subject})(?:的?(?:名字|姓名))?)?(叫做?|姓|是)(.+)$`,'u');
    return {test(text){
      const m = frame.exec(text);
      if (m) {
        if (m[2]==='姓') return surnameOnly.test(m[3]);
        if (m[2]==='是' && !teacher && !/(?:名字|姓名)$/.test(m[1]||'')) return false;
        return candidate(m[3],!!m[1]);
      }
      // No unrestricted bare-Hanzi match: Mandarin-only CTC can invent
      // plausible characters from other languages. A title or known example
      // is stronger contextual evidence, never proof of language or tone.
      return (teacher || !titledName.test(text)) && (candidate(text) || (text===canonical && candidate(text,true)));
    }};
  }
  function identityFit(role, {teacher=false, student=false, canonical=''}={}) {
    const before = new RegExp(`^(?:我(?:的)?)?(?:${role})(?:就是|是|叫)(.+)$`,'u');
    const after = new RegExp(`^(.+?)(?:就是|是)(?:我(?:的)?)?(?:${role})$`,'u');
    return {test(text){
      if (canonical && text===canonical) return true;
      if ((teacher || !titledName.test(text)) && candidate(text)) return true;
      if (student && (text==='我'||kin.test(text)||text==='没有人是大学生')) return true;
      const b = before.exec(text);
      if(b) return candidate(b[1],true);
      const a = after.exec(text);
      if(a) return /^[他她]$/u.test(a[1]) || (student && (a[1]==='我'||kin.test(a[1]))) || candidate(a[1],true);
      const inferred = /^(?:就是|是)(.+)$/u.exec(text);
      return !!(inferred && candidate(inferred[1]));
    }};
  }
  const sport = subject => yesNo(`(?:${subject})?(?:会|喜欢|常常|经常)?(?:打(?:篮球|排球|乒乓球|网球|羽毛球|棒球|垒球|高尔夫球)|踢足球|不(?:打|踢)(?:球|足球|篮球|排球)?|不喜欢(?:打球|踢球|踢足球)|什么球(?:都|也)不打)`);
  const row = (fits, focus, explanation, zh, py, ru) => ({fits,focus,explanation,alternate:{zh,py,ru}});
  const questions = {
    '01':row(namingFit('我',{canonical:'安娜'}), 'как тебя зовут', 'Начни с 我 (wǒ, «я»). 叫 (jiào) вводит имя: «меня зовут…». Замени только имя, а не всю конструкцию.', '我的名字叫小林。','Wǒ de míngzi jiào Xiǎolín.','Меня зовут Сяолинь.'),
    '02':row(namingFit(friend,{canonical:'大卫'}), 'как зовут твоего друга', 'Спрашивают про друга, а не про тебя. В вопросе 你的朋友 («твой друг»), а в ответе 我的朋友 («мой друг»). После 叫 назови имя.', '我的朋友叫小林。','Wǒ de péngyou jiào Xiǎolín.','Моего друга зовут Сяолинь.'),
    '03':row(namingFit(teacherSubject(zhTeacher),{teacher:true,canonical:'李明'}), 'как зовут преподавателя китайского', '汉语老师 (Hànyǔ lǎoshī) — преподаватель китайского. После 叫 назови его имя. Если известна только фамилия, можно назвать учителя по фамилии.', '我的中文老师姓陈。','Wǒ de Zhōngwén lǎoshī xìng Chén.','Фамилия моего преподавателя китайского — Чэнь.'),
    '04':row(namingFit(teacherSubject(enTeacher),{teacher:true,canonical:'王兰'}), 'как зовут преподавателя английского', '英语老师 (Yīngyǔ lǎoshī) — преподаватель английского. Начни с того, о ком говоришь, потом 叫 и имя.', '我的英语老师叫安娜。','Wǒ de Yīngyǔ lǎoshī jiào Ānnà.','Моего преподавателя английского зовут Анна.'),
    '05':row(identityFit(zhTeacher,{teacher:true,canonical:'陈老师'}), 'кто твой преподаватель китайского', '谁 (shéi) — «кто». Вместо 谁 назови человека. 是 (shì) соединяет имя и роль: «Чжан — мой преподаватель».', '张老师是我的汉语老师。','Zhāng lǎoshī shì wǒ de Hànyǔ lǎoshī.','Преподаватель Чжан преподаёт мне китайский.'),
    '06':row(identityFit('(?:好)?朋友',{canonical:'小林'}), 'кто твой хороший друг', 'Хороший друг — 好朋友 (hǎo péngyou). Можно назвать имя, а затем сказать, что это твой хороший друг; можно начать с «мой хороший друг».', '我的好朋友是安娜。','Wǒ de hǎo péngyou shì Ānnà.','Мой хороший друг — Анна.'),
    '07':row(identityFit(enTeacher,{teacher:true,canonical:'张老师'}), 'кто твой преподаватель английского', 'Назови человека и его роль. 英语 (Yīngyǔ) — английский. С 我 (wǒ) в ответе это «мой преподаватель», а не «твой».', '王老师是我的英语老师。','Wáng lǎoshī shì wǒ de Yīngyǔ lǎoshī.','Преподаватель Ван преподаёт мне английский.'),
    '08':row(membership('我','中学生'), 'учишься ли ты в средней школе', '中学生 (zhōngxuéshēng) — школьник средней ступени. 是 — «да», 不是 — «нет». 吗 превращает реплику в вопрос, в ответе оно не нужно.', '我不是中学生。','Wǒ bú shì zhōngxuéshēng.','Я не учусь в средней школе.'),
    '09':row(membership('我','大学生'), 'учишься ли ты в вузе', '大学生 (dàxuéshēng) — студент вуза. Скажи 是 или 不是 в зависимости от своей ситуации. Перед shì частица 不 звучит bú.', '我是大学生。','Wǒ shì dàxuéshēng.','Я студент вуза.'),
    '10':row(identityFit('大学生',{student:true}), 'кто учится в вузе', 'Ответь «кто», а не только «да». Назови человека, затем его статус через 是 (shì). Например, «мой брат — студент».', '我哥哥是大学生。','Wǒ gēge shì dàxuéshēng.','Мой старший брат учится в вузе.'),
    '11':row(membership(friend,'中学生'), 'учится ли твой друг в средней школе', 'Речь о друге. Можно начать с 我的朋友 («мой друг») или 他/她 (tā, «он/она»); для «не школьник» используй 不是中学生.', '他不是中学生。','Tā bú shì zhōngxuéshēng.','Он не учится в средней школе.'),
    '12':row(membership(friend,'大学生'), 'учится ли твой друг в вузе', 'Держи в голове разницу: 中学生 — школьник средней ступени, 大学生 — студент вуза. Для «нет» добавь 不 перед 是.', '她不是大学生。','Tā bú shì dàxuéshēng.','Она не учится в вузе.'),
    '13':row(studying('我','汉语|中文|普通话'), 'учишь ли ты китайский', '学 (xué) — «учить». После него можно сказать 汉语 (Hànyǔ) или 中文 (Zhōngwén). Для отрицания поставь 不 перед 学, а не после.', '我不学中文。','Wǒ bù xué Zhōngwén.','Я не учу китайский.'),
    '14':row(studying('我','西班牙语|西语'), 'учишь ли ты испанский', 'Не путай предмет разговора: 西班牙语 (Xībānyáyǔ) — испанский. 学 — «учу», 不学 — «не учу».', '我学西班牙语。','Wǒ xué Xībānyáyǔ.','Я учу испанский.'),
    '15':row(studying(friend,'英语|英文'), 'учит ли твой хороший друг английский', 'Назови друга или скажи 他/她, затем 学英语 «учит английский» либо 不学英语 «не учит английский».', '他学英语。','Tā xué Yīngyǔ.','Он учит английский.'),
    '16':row(studying(friend,'西班牙语|西语'), 'учит ли твой хороший друг испанский', 'Отвечай за друга, не за себя: 他/她 (tā) + 学 или 不学 + 西班牙语 (Xībānyáyǔ).', '她学西班牙语。','Tā xué Xībānyáyǔ.','Она учит испанский.'),
    '17':row(yesNo(`(?:${friend})?(?:现在)?(?:也)?(?:正?在)?(?:学(?:习)?(?:${language})(?:和(?:${language}))?|什么语言?(?:都|也)不学|不学外语)`), 'какой язык учит твой хороший друг', '什么语 (shénme yǔ) — «какой язык». Замени это на конкретный язык, например 俄语 (Éyǔ, «русский»), после 学 (xué).', '他学俄语。','Tā xué Éyǔ.','Он учит русский.'),
    '18':row(counted('(?:好)?朋友','(?:个|位)'), 'сколько у тебя хороших друзей', '几个 (jǐ ge) спрашивает число. Скажи число + 个 (ge) + 朋友 (péngyou). Для «два» перед 个 обычно говорят 两 (liǎng).', '我有三个好朋友。','Wǒ yǒu sān ge hǎo péngyou.','У меня три хороших друга.'),
    '19':row(sport(self), 'в какую игру с мячом ты играешь', 'С баскетболом и волейболом употребляй 打 (dǎ), с футболом — 踢 (tī). Если не играешь ни во что, естественный вариант — 我不打球 («я не играю в мяч»).', '我打篮球。','Wǒ dǎ lánqiú.','Я играю в баскетбол.'),
    '20':row(sport(friend), 'в какую игру с мячом играет твой друг', 'Назови игру друга. 打网球 (dǎ wǎngqiú) — «играть в теннис». С футболом нужен глагол 踢 (tī).', '我的朋友打网球。','Wǒ de péngyou dǎ wǎngqiú.','Мой друг играет в теннис.'),
    '21':row(possession(friend,'(?:中文)?光盘|(?:中文)?碟片'), 'есть ли у твоего друга диск на китайском', 'Порядок: владелец → 有 (yǒu, «есть») или 没有 (méiyǒu, «нет») → 中文光盘 (диск на китайском).', '他没有中文光盘。','Tā méiyǒu Zhōngwén guāngpán.','У него нет диска на китайском.'),
    '22':row(yesNo(`${today}(?:不|没)?(?:打算|想|要|会)?吃(?:了)?(?:蛋糕)?(?:了)?`), 'ешь ли ты сегодня торт', '今天 (jīntiān, «сегодня») можно поставить перед 我 или после. 吃 (chī, «есть») ставь перед 蛋糕 (dàngāo, «торт»).', '我今天不吃蛋糕。','Wǒ jīntiān bù chī dàngāo.','Я сегодня не ем торт.'),
    '23':row(possession(self,'文具盒|铅笔盒'), 'есть ли у тебя пенал', '文具盒 (wénjùhé) — пенал. Можно ответить 有 или 没有. В полном ответе после 有 назови предмет.', '我有文具盒。','Wǒ yǒu wénjùhé.','У меня есть пенал.'),
    '24':row(yesNo(`${today}(?:不|没)?(?:打算|想|要|会)?听(?:了)?(?:音乐|歌)?(?:了)?`), 'слушаешь ли ты сегодня музыку', '听音乐 (tīng yīnyuè) — «слушать музыку». Для планов «не слушаю» — 不听, для «ещё не слушал» — 没听.', '今天我不听音乐。','Jīntiān wǒ bù tīng yīnyuè.','Сегодня я не слушаю музыку.'),
    '25':row(possession(self,'笔记本|本子'), 'есть ли у тебя блокнот', '笔记本 (bǐjìběn) — блокнот. Короткое 有 означает «есть», а 没有 — «нет».', '我没有笔记本。','Wǒ méiyǒu bǐjìběn.','У меня нет блокнота.'),
    '26':row(counted('笔记本|本子','[本个册]'), 'сколько у тебя блокнотов', 'После числа ставь счётное слово. Для блокнотов естественно 本 (běn): 两本笔记本 — «два блокнота». Если их нет, подходит 没有.', '我有两本笔记本。','Wǒ yǒu liǎng běn bǐjìběn.','У меня два блокнота.'),
    '27':row(counted('文具盒|铅笔盒','个'), 'сколько у тебя пеналов', 'Вопрос 几个 не про «да» или «нет», а про количество. Скажи число перед 个 (ge) и затем 文具盒 (wénjùhé). 没有 — нормальный ответ, если пеналов нет.', '我有一个文具盒。','Wǒ yǒu yí ge wénjùhé.','У меня один пенал.'),
    '28':row(yesNo('(?:今天)?(?:不)?是(?:(?:我的?)?生日)?'), 'сегодня ли твой день рождения', '生日 (shēngrì) — «день рождения». «Мой» — 我的 (wǒ de). Для «нет» поставь 不 перед 是.', '今天是我的生日。','Jīntiān shì wǒ de shēngrì.','Сегодня мой день рождения.'),
    '29':row(possession(self,'(?:中文)?光盘|(?:中文)?碟片'), 'есть ли у тебя диск на китайском', '«У меня есть» — 我有 (wǒ yǒu). «У меня нет» — 我没有 (wǒ méiyǒu). Замени владельца на 我, если отвечаешь про себя.', '我有中文光盘。','Wǒ yǒu Zhōngwén guāngpán.','У меня есть диск на китайском.'),
    '30':row(yesNo(`${today}(?:心情)?(?:不是很|不是特别|不太|不|没那么|很|非常|挺|有点儿?|真)?(?:高兴|开心|快乐|好|还好)(?:的)?`), 'рад ли ты сегодня', 'Выскажи своё настроение. Для нейтрального «я рад» скажи 我很高兴 (wǒ hěn gāoxìng): перед описанием настроения связка 是 обычно не нужна. 不高兴 = «не рад».', '我今天不太开心。','Wǒ jīntiān bú tài kāixīn.','Я сегодня не очень рад.'),
  };

  const closed = new Set(['08','09','11','12','13','14','15','16','21','22','23','24','25','28','29','30']);
  const copulaTopics = new Set(['08','09','11','12','28']);
  const own = new Set(['01','08','09','13','14','18','19','22','23','24','25','26','27','29','30']);
  const friendTopics = new Set(['02','11','12','15','16','17','20','21']);
  const possessionTopics = new Set(['18','21','23','25','26','27','29']);
  const naming = new Set(['01','02','03','04']);
  const knownCounts = {'18':['(?:好)?朋友','(?:个|位)'],'26':['笔记本|本子','[本个册]'],'27':['文具盒|铅笔盒','个']};
  const bareCount = Object.fromEntries(Object.keys(knownCounts).map(id=>[id,yesNo(`(?:我)?(?:有)?${number}`)]));
  const invalidQuantity = id => new RegExp(`^(?:我)?(?:有)?(?:大概|大约)?(${rawNumber})(?:${knownCounts[id][1]})(?:${knownCounts[id][0]})?$`,'u');
  const missingMeasure = id => new RegExp(`^(?:我)?(?:有)?(?:大概|大约)?${number}(?:${knownCounts[id][0]})$`,'u');
  const evidence = (id,text, fits, question) => {
    if (/吗$/.test(text) && (fits.test(text.slice(0,-1)) || text===question)) return 'Если ты действительно закончил ответ на 吗 (ma), получился встречный вопрос. Скажи ту же мысль без 吗.';
    if (possessionTopics.has(id) && /不有/.test(text) && fits.test(text.replace('不有','没有'))) return 'Для отсутствия предмета замени 不有 на 没有 (méiyǒu).';
    if (naming.has(id) && /叫(?:什么(?:名字)?|名字)$/.test(text)) return 'После 叫 (jiào) поставь конкретное имя, а не 什么名字 («как зовут») или 名字 («имя»).';
    if (id==='03' && /(?:英语|英文)老师/.test(text)) return 'Сайт услышал «преподаватель английского». Здесь спрашивают про преподавателя китайского: 汉语老师 (Hànyǔ lǎoshī).';
    if (id==='04' && /(?:汉语|中文)老师/.test(text)) return 'Сайт услышал «преподаватель китайского». Здесь нужен преподаватель английского: 英语老师 (Yīngyǔ lǎoshī).';
    if ((id==='19'||id==='20') && /^.{0,20}(?:打足球|踢(?:篮球|排球|网球|乒乓球|羽毛球))$/.test(text))
      return 'Для футбола говори 踢足球 (tī zúqiú). Для баскетбола, волейбола и других игр, где играешь руками или ракеткой, обычно используют 打 (dǎ).';
    if (id==='30' && /^(?:今天我|我今天|今天|我)?是(?:很|非常|不|太)?(?:高兴|开心)$/.test(text))
      return 'В нейтральном ответе про настроение убери 是 (shì): 我很高兴 (Wǒ hěn gāoxìng).';
    if (Object.hasOwn(knownCounts,id)) {
      const m = invalidQuantity(id).exec(text);
      if (m && !numberOK.test(m[1])) return 'В расшифровке получился ряд цифр, а не одно число. Назови одно количество: например, 三 «три» или 二十三 «двадцать три».';
    }
    if (Object.hasOwn(knownCounts,id) && missingMeasure(id).test(text)) {
      const counter = id==='26'?'本 (běn)':'个 (ge)';
      return 'Сайт услышал число сразу перед предметом. Добавь после числа счётное слово '+counter+'.';
    }
    if (friendTopics.has(id) && /^我(?:叫|是|不是|有|没有|打|踢|不学|学)/.test(text))
      return 'Ответ звучит как рассказ о себе. Здесь спросили про друга: начни с 我的朋友 (wǒ de péngyou) или 他/她 (tā).';
    if (own.has(id) && /^我(?:的)?(?:好)?朋友(?:叫|是|不是|有|没有|打|踢|不学|学)/.test(text))
      return 'Вопрос о тебе, а сайт услышал 我的朋友 («мой друг»). Если речь о себе, начни с 我 (wǒ).';
    return '';
  };
  function evaluate(card, transcript) {
    const heard = String(transcript ?? '').trim().slice(0,180);
    const text = heard.normalize('NFKC').replace(/[\s。！!，,、.?？]/gu,'').replace(/^(?:嗯+|呃+)+/u,'');
    const id = card?.id;
    const digitCount = Object.hasOwn(bareCount,id) && /^[0-9]{1,4}$/u.test(text);
    if ((!digitCount && !/\p{Script=Han}/u.test(text)) || /^[嗯啊呃哦唔]+$/u.test(text)) return {
      kind:'unclear', heard:'', title:'Слова не разобрались', detail:'Повтори коротко, обычным голосом, ближе к микрофону. Сайт не оценил этот ответ.', repair:'', examples:[],
    };
    const q = Object.hasOwn(questions,id) ? questions[id] : null;
    if (!q) return {kind:'review', heard:'', title:'Ответ не оценён', detail:'Для этого вопроса нет правила проверки.', repair:'', examples:[]};
    const bareYesNo = /^(?:对(?:的)?|是的|没错|不是的)$/u;
    const lead = /^(?:是的|对的|没错|对)[，,、。！!\s]+/u;
    const compact = value => value.replace(/[\s。！!，,、.?？]/gu,'');
    const utterance = heard.normalize('NFKC').replace(/^[嗯呃\s，,]+/u,'').replace(lead,'');
    let answer = compact(utterance);
    // Require a boundary (punctuation or an explicit clause opener) and a
    // matching copula. ASR does not necessarily add punctuation.
    // Never turn a contradictory or unrelated follow-up into an accepted reply.
    const repeated = copulaTopics.has(id) && /^(是|不是)(?:[，,、。！!\s]+|(?=[我他她]|今天|现在))(.+)$/u.exec(utterance);
    const tail = repeated ? compact(repeated[2]) : '';
    if (tail && (tail.includes('不是') === (repeated[1]==='不是')) && q.fits.test(tail))
      answer = tail;
    const examples = [{zh:card.answer,py:card.reading,ru:card.meaning},q.alternate];
    const prompt = String(card.question || '').normalize('NFKC').replace(/[\s。！!，,、.?？]/gu,'');
    if (answer===prompt || (tail && tail===prompt)) return {kind:'review',heard:'',title:'В записи слышится сам вопрос',
      detail:'Дождись конца озвучки и запиши только свой ответ. Попытка не оценена.',repair:'',examples};
    const repair = evidence(id,answer,q.fits,prompt);
    const shortZero = Object.hasOwn(knownCounts,id) && answer==='没有' && q.fits.test(answer);
    if (!closed.has(id) && !shortZero && /^(?:是(?:的)?|不是|不|对(?:的)?|有|没有)$/u.test(answer)) {
      return {kind:'review', heard:'', title:'Не удалось разобрать полный ответ',
        detail:'Вопрос был о том, '+q.focus+'. '+q.explanation,
        repair:'Если ты произнёс полный ответ, но сайт услышал только это короткое слово, повтори запись. Попытка не отмечена как ошибка.',
        examples};
    }
    const undecided = /(?:什么|谁|几个|哪(?:个|种|位|些)|是不是|有没有|学不学|吃不吃|听不听)/u.test(answer)
      && !/什么(?:球|语(?:言)?)(?:都|也)不[打学]/u.test(answer);
    if (!repair && !undecided && !(['05','06','07','10'].includes(id)&&answer.includes('不是')) &&
        (q.fits.test(answer) || (Object.hasOwn(bareCount,id) && bareCount[id].test(answer)) ||
         (closed.has(id) && bareYesNo.test(answer)))) {
      return {kind:'clear', heard, title:'По расшифровке ответ подходит',
        detail:'Вопрос был о том, '+q.focus+'. '+q.explanation, repair:'', examples};
    }
    if (!repair) return {kind:'review', heard:'', title:'Ответ не оценён',
      detail:'Расшифровка не подошла под правило проверки. Это не значит, что ответ неверный. Можно прослушать свою запись или открыть пример.',
      repair:'',examples};
    return {kind:'retry', heard, title:'По расшифровке есть что поправить',
      detail:'Вопрос был о том, '+q.focus+'. '+q.explanation,
      repair:'Если расшифровка совпала с тем, что ты сказал: '+repair,examples};
  }
  return Object.freeze({evaluate});
})();
