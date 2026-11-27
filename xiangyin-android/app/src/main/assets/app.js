const LESSONS = [
  { id:'greeting', number:'01', title:'见面第一句', subtitle:'在早晨，说一句自然的问候', phrase:'早晨', jyutping:'zou2 san4', meaning:'早上好', context:'清晨见到朋友或邻居时，可以用这句打招呼。', question:'“早晨”在这里是什么意思？', options:['早上好','明天见','吃过饭了吗'], answer:0 },
  { id:'thanks', number:'02', title:'说声谢谢', subtitle:'用一句话表达礼貌与感谢', phrase:'唔该', jyutping:'m4 goi1', meaning:'劳驾；谢谢', context:'请人帮个忙，或对别人提供的小帮助表示感谢时常用。', question:'请别人帮一个小忙时，可以说哪句？', options:['早晨','唔该','食咗饭未'], answer:1 },
  { id:'dinner', number:'03', title:'饭桌边的关心', subtitle:'熟悉的关心，从一顿饭开始', phrase:'食咗饭未？', jyutping:'sik6 zo2 faan6 mei6', meaning:'吃饭了吗？', context:'熟人之间常见的寒暄，带着一点关心。', question:'“食咗饭未？”表达的意思是？', options:['你要去哪儿？','吃饭了吗？','今天很热吗？'], answer:1 }
];
const DIALECTS = [
  ['北京官话','BEIJING MANDARIN','北京等地'],['东北官话','NORTHEASTERN MANDARIN','东北地区'],['冀鲁官话','JI-LU MANDARIN','河北、山东等地'],['胶辽官话','JIAO-LIAO MANDARIN','胶东、辽东等地'],
  ['中原官话','ZHONGYUAN MANDARIN','中原地区'],['兰银官话','LAN-YIN MANDARIN','甘肃、宁夏等地'],['江淮官话','JIANG-HUAI MANDARIN','江淮地区'],['西南官话','SOUTHWESTERN MANDARIN','西南地区']
];
const STORAGE_KEY = 'xiangyin-progress-v1';
function loadProgress(){ try { const raw=JSON.parse(localStorage.getItem(STORAGE_KEY)||'{}'); return {completed:Array.isArray(raw.completed)?raw.completed.filter(id=>LESSONS.some(l=>l.id===id)):[],days:Array.isArray(raw.days)?raw.days:[]}; } catch { return {completed:[],days:[]}; } }
let progress=loadProgress(),currentLesson=null,step=0,selected=null,toastTimer=null,transitionTimer=null;
function saveProgress(){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(progress));}catch{toast('浏览器未允许保存进度，本次学习仍可继续。');}renderProgress();}
function localDay(){const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;}
function streak(){const days=new Set(progress.days);let date=new Date();if(!days.has(localDay()))date.setDate(date.getDate()-1);let count=0;while(days.has(`${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`)){count++;date.setDate(date.getDate()-1);}return count;}
function toast(message){const el=document.getElementById('toast');el.textContent=message;el.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.classList.remove('show'),3200);}
function navigate(view){document.querySelectorAll('.view').forEach(el=>el.classList.toggle('active',el.id===`view-${view}`));document.querySelectorAll('[data-view]').forEach(el=>el.classList.toggle('active',el.dataset.view===view));window.scrollTo({top:0,behavior:'smooth'});}
function renderProgress(){const count=progress.completed.length;document.getElementById('streak-count').textContent=streak();document.getElementById('xp-count').textContent=count*20;document.getElementById('home-progress-text').textContent=`${count} / ${LESSONS.length} 课已完成`;document.getElementById('course-progress-text').textContent=`${count} / ${LESSONS.length} 已完成`;document.getElementById('home-progress-bar').style.width=`${count/LESSONS.length*100}%`;document.getElementById('stat-copy').textContent=count?`已经掌握 ${count} 句生活粤语，继续加油。`:'完成第一课，点亮你的方言地图。';const next=LESSONS.find(l=>!progress.completed.includes(l.id))||LESSONS[0];document.getElementById('next-lesson-name').textContent=count===LESSONS.length?'再复习一次':next.title;document.getElementById('lesson-list').innerHTML=LESSONS.map(l=>`<button class="lesson-row" data-lesson="${l.id}"><span class="lesson-num">${l.number}</span><span><h3>${l.title}</h3><p>${l.subtitle}</p></span><span class="status ${progress.completed.includes(l.id)?'done':''}">${progress.completed.includes(l.id)?'✓ 已完成':'约 3 分钟'}</span><span class="lesson-chevron">→</span></button>`).join('');}
function renderAtlas(){document.getElementById('dialect-grid').innerHTML=DIALECTS.map(([name,en,area])=>`<article class="dialect-tile"><span>${en}</span><strong>${name}</strong><small>${area}</small></article>`).join('');}
function openLesson(id){clearTimeout(transitionTimer);currentLesson=LESSONS.find(l=>l.id===id);if(!currentLesson)return;step=0;selected=null;document.getElementById('lesson-overlay').hidden=false;document.body.style.overflow='hidden';renderLesson();}
function closeLesson(){clearTimeout(transitionTimer);document.getElementById('lesson-overlay').hidden=true;document.body.style.overflow='';currentLesson=null;}
function renderLesson(){if(!currentLesson)return;const l=currentLesson;document.getElementById('lesson-progress-bar').style.width=`${(step+1)/3*100}%`;document.getElementById('lesson-step-label').textContent=`${step+1} / 3`;const body=document.getElementById('lesson-body');if(step===0){body.innerHTML=`<div class="lesson-content"><span class="kicker">LESSON ${l.number} / 先认识这句话</span><h2 id="lesson-title">${l.title}</h2><p>${l.context}</p><div class="phrase-card"><div><strong>${l.phrase}</strong><span>${l.jyutping}</span><small>${l.meaning}</small></div></div><div class="lesson-hint">点击试读将使用设备自带粤语语音；实际口音取决于设备。没有粤语语音时不会播放。</div><div class="lesson-actions"><button class="btn btn-light" id="speak-button">▶ 设备试读</button><button class="btn btn-dark" id="lesson-next">继续练习 →</button></div></div>`;document.getElementById('speak-button').addEventListener('click',speakPhrase);document.getElementById('lesson-next').addEventListener('click',()=>{step=1;renderLesson();});}else if(step===1){body.innerHTML=`<div class="lesson-content"><span class="kicker">LESSON ${l.number} / 理解小测</span><h2 id="lesson-title">听懂了吗？</h2><p>${l.question}</p><div class="options">${l.options.map((o,i)=>`<button class="option" data-option="${i}">${o}</button>`).join('')}</div><div class="feedback" id="answer-feedback" aria-live="polite"></div><div class="lesson-actions"><button class="btn btn-dark" id="check-answer" disabled>检查答案 →</button></div></div>`;body.querySelectorAll('[data-option]').forEach(b=>b.addEventListener('click',()=>selectOption(Number(b.dataset.option))));document.getElementById('check-answer').addEventListener('click',checkAnswer);}else{body.innerHTML=`<div class="lesson-content"><span class="kicker">LESSON ${l.number} / 完成</span><div class="finish-mark">✳</div><h2 id="lesson-title">这句乡音，你记住啦！</h2><p>今天学会了「${l.phrase}」。明天再来，继续把声音带回生活里。</p><div class="finish-card"><span>本课奖励</span><strong>+20 XP</strong></div><div class="lesson-actions"><button class="btn btn-dark" id="finish-button">完成学习 →</button></div></div>`;document.getElementById('finish-button').addEventListener('click',finishLesson);}}
function selectOption(index){selected=index;document.querySelectorAll('.option').forEach(b=>{b.classList.remove('incorrect');b.classList.toggle('selected',Number(b.dataset.option)===index);});document.getElementById('check-answer').disabled=false;document.getElementById('answer-feedback').textContent='';}
function checkAnswer(){if(selected===null)return;const buttons=document.querySelectorAll('.option');buttons.forEach(b=>b.classList.remove('selected','correct','incorrect'));if(selected===currentLesson.answer){buttons[selected].classList.add('correct');const feedback=document.getElementById('answer-feedback');feedback.classList.remove('wrong');feedback.textContent='答对了！这句已经记住啦。';document.getElementById('check-answer').disabled=true;transitionTimer=setTimeout(()=>{if(currentLesson){step=2;renderLesson();}},750);}else{buttons[selected].classList.add('incorrect');const feedback=document.getElementById('answer-feedback');feedback.classList.add('wrong');feedback.textContent='再想想，看看词卡里的意思。';document.getElementById('check-answer').disabled=true;selected=null;}}
function finishLesson(){if(!progress.completed.includes(currentLesson.id)){progress.completed.push(currentLesson.id);const today=localDay();if(!progress.days.includes(today))progress.days.push(today);saveProgress();}closeLesson();navigate('courses');toast('完成一课，获得 20 XP！');}
function speakPhrase(){if(window.AndroidBridge){window.AndroidBridge.speakCantonese(currentLesson.phrase);return;}if(!('speechSynthesis' in window)){toast('当前浏览器不支持系统语音试读。');return;}const voices=speechSynthesis.getVoices();const voice=voices.find(v=>/^zh[-_](HK|YUE)/i.test(v.lang));if(!voice){toast('设备暂未提供粤语语音，请看词卡文字练习。');return;}speechSynthesis.cancel();const utterance=new SpeechSynthesisUtterance(currentLesson.phrase);utterance.voice=voice;utterance.lang=voice.lang;utterance.rate=.85;speechSynthesis.speak(utterance);}
document.addEventListener('click',event=>{const nav=event.target.closest('[data-view]');if(nav){navigate(nav.dataset.view);return;}const lesson=event.target.closest('[data-lesson]');if(lesson)openLesson(lesson.dataset.lesson);});
document.getElementById('hero-start').addEventListener('click',()=>openLesson((LESSONS.find(l=>!progress.completed.includes(l.id))||LESSONS[0]).id));
document.getElementById('continue-button').addEventListener('click',()=>openLesson((LESSONS.find(l=>!progress.completed.includes(l.id))||LESSONS[0]).id));
document.getElementById('lesson-close').addEventListener('click',closeLesson);
document.getElementById('lesson-overlay').addEventListener('click',event=>{if(event.target.id==='lesson-overlay')closeLesson();});
document.addEventListener('keydown',event=>{if(event.key==='Escape'&&currentLesson)closeLesson();});
document.getElementById('print-poster').addEventListener('click',()=>window.AndroidBridge?window.AndroidBridge.printPoster():window.print());
function handleAndroidBack(){if(currentLesson){closeLesson();return true;}if(!document.getElementById('view-home').classList.contains('active')){navigate('home');return true;}return false;}
renderAtlas();renderProgress();
if (!window.AndroidBridge && 'serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('./sw.js').catch(()=>{});

// 学习助手：根据本机答题记录安排间隔复习，不依赖云端模型。
try {
  const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '{}');
  progress.review = saved.review && typeof saved.review === 'object' && !Array.isArray(saved.review) ? saved.review : {};
} catch { progress.review = {}; }
let hadWrongAnswer = false;
const originalOpenLesson = openLesson;
openLesson = function(id) { hadWrongAnswer = false; originalOpenLesson(id); };
saveProgress = function() {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(progress)); }
  catch { toast('本机未允许保存进度，本次学习仍可继续。'); }
  renderProgress();
};
function reviewDay(offset=0) {
  const date = new Date();
  date.setDate(date.getDate()+offset);
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
}
function dueLessons() {
  return LESSONS.filter(l => progress.completed.includes(l.id) &&
    (!progress.review[l.id]?.dueDate || progress.review[l.id].dueDate <= reviewDay()))
    .sort((a,b) => (progress.review[a.id]?.dueDate || '').localeCompare(progress.review[b.id]?.dueDate || ''));
}
function recommendedLesson() { return dueLessons()[0] || LESSONS.find(l => !progress.completed.includes(l.id)) || LESSONS[0]; }
const originalRenderProgress = renderProgress;
renderProgress = function() {
  originalRenderProgress();
  const due = dueLessons(), lesson = recommendedLesson(), record = progress.review[lesson.id];
  document.getElementById('review-count').textContent = due.length ? `${due.length} 句待复习` : '本机智能安排';
  document.getElementById('review-title').textContent = due.length ? `今天复习「${lesson.title}」` :
    progress.completed.length === LESSONS.length ? '今天的复习已完成' : `先学「${lesson.title}」`;
  document.getElementById('review-reason').textContent = due.length ?
    (record?.mistakes ? `这句曾答错 ${record.mistakes} 次，今天到复习时间。` : '这句已到复习时间，花 3 分钟巩固一下。') :
    progress.completed.length === LESSONS.length ? '所有句子都在复习计划中，今天可以自由练习。' : '完成这句后，学习助手会按答题情况安排复习。';
  document.getElementById('review-button').textContent = due.length ? '开始复习 →' : '开始学习 →';
  document.querySelectorAll('.lesson-row').forEach(row => {
    const id = row.dataset.lesson, badge = row.querySelector('.status');
    if (badge && due.some(l => l.id === id)) badge.textContent = '↻ 待复习';
  });
};
const originalCheckAnswer = checkAnswer;
checkAnswer = function() {
  if (currentLesson && selected !== null && selected !== currentLesson.answer) {
    const record = progress.review[currentLesson.id] || {mistakes:0,intervalDays:0};
    record.mistakes = (Number(record.mistakes) || 0) + 1;
    record.dueDate = reviewDay();
    progress.review[currentLesson.id] = record;
    hadWrongAnswer = true;
    saveProgress();
  }
  originalCheckAnswer();
};
const originalFinishLesson = finishLesson;
finishLesson = function() {
  if (!currentLesson) return;
  const id = currentLesson.id, wasComplete = progress.completed.includes(id);
  const record = progress.review[id] || {mistakes:0,intervalDays:0};
  record.intervalDays = hadWrongAnswer ? 1 : Math.min(Math.max(1, Number(record.intervalDays) || 0) * 2, 14);
  record.dueDate = reviewDay(record.intervalDays);
  record.lastPracticed = reviewDay();
  progress.review[id] = record;
  if (wasComplete && !progress.days.includes(reviewDay())) progress.days.push(reviewDay());
  originalFinishLesson();
  saveProgress();
  if (wasComplete) toast(`复习完成，下次 ${record.intervalDays} 天后。`);
};
function speechResult(message) {
  const element = document.getElementById('speech-result');
  if (element) element.textContent = message;
  else toast(message);
}
function normalizePhrase(text) {
  return String(text).normalize('NFKC').replace(/[\s，。！？、,.!?]/g,'').replace(/飯/g,'饭').replace(/咗/g,'左');
}
window.onSpeechRecognitionResult = function(transcript) {
  if (!transcript) { speechResult('没有获得识别文字，可能已取消或语音服务未听清。'); return; }
  if (!currentLesson) return;
  const same = normalizePhrase(transcript) === normalizePhrase(currentLesson.phrase);
  speechResult(`识别到：「${transcript}」。${same ? '文字与词卡一致，可以继续练习。' : '与词卡文字有差异，请对照词卡再试；也可能是转写方式或识别误差。'}此结果不代表发音质量。`);
};
window.onSpeechRecognitionUnavailable = function(message) {
  speechResult(message || '设备没有可用的语音识别服务。');
};
let activeRecognition = null;
function startSpeechPractice() {
  if (!currentLesson) return;
  speechResult('正在等待语音识别，请说出词卡上的句子…');
  if (window.AndroidBridge) { window.AndroidBridge.startSpeechPractice(currentLesson.phrase); return; }
  const Recognition = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Recognition) { speechResult('当前浏览器没有可用的语音识别服务。请用安卓安装版体验，或换支持语音识别的浏览器。'); return; }
  if (activeRecognition) activeRecognition.abort();
  const recognition = new Recognition();
  activeRecognition = recognition;
  recognition.lang = 'zh-HK';
  recognition.interimResults = false;
  recognition.maxAlternatives = 1;
  recognition.onresult = event => window.onSpeechRecognitionResult(event.results[0][0].transcript);
  recognition.onerror = event => speechResult(`语音识别未完成：${event.error}。请检查语音服务与网络后重试。`);
  recognition.onend = () => { if (activeRecognition === recognition) activeRecognition = null; };
  try { recognition.start(); } catch { speechResult('语音识别未能启动，请稍后重试。'); }
}
const originalRenderLesson = renderLesson;
renderLesson = function() {
  originalRenderLesson();
  if (!currentLesson) return;
  if (step === 0) {
    const box = document.createElement('div');
    box.className = 'speech-practice';
    box.innerHTML = '<div class="speech-heading"><strong>✦ AI 跟读核对</strong><span>语音转写</span></div><p>说出词卡上的句子，查看识别文字。转写结果不是发音分数。</p><button class="btn btn-outline" id="recognize-button">🎙 开始说一句</button><div class="speech-result" id="speech-result" aria-live="polite">语音识别由手机或浏览器的语音服务提供，可能需要联网；点击后才会启动。</div>';
    document.querySelector('#lesson-body .lesson-actions').before(box);
    document.getElementById('recognize-button').addEventListener('click', startSpeechPractice);
  } else if (step === 2 && progress.completed.includes(currentLesson.id)) {
    document.querySelector('.finish-card').innerHTML = '<span>复习完成</span><strong>✓ 已巩固</strong>';
    document.querySelector('.lesson-content>p').textContent = '今天又练习了这句乡音，学习助手会安排下次复习。';
  }
};
document.getElementById('review-button').addEventListener('click', () => openLesson(recommendedLesson().id));
renderProgress();
