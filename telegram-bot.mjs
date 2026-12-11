const token = String(process.env.TELEGRAM_BOT_TOKEN || '').trim();
const siteUrl = String(process.env.ECOFOOD_PUBLIC_URL || 'https://23b55631-netizen.github.io/EcoFood.atu/').trim();

if (!token) {
  console.error('TELEGRAM_BOT_TOKEN is missing. Add the fresh BotFather token to .env.');
  process.exit(1);
}

const apiUrl = `https://api.telegram.org/bot${token}`;
const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
const preferredLanguages = new Map();
const calculatorSessions = new Map();
const feedbackSessions = new Set();
const feedbackChatId = String(process.env.TELEGRAM_FEEDBACK_CHAT_ID || '').trim();
const wasteFacts = [
  {key:'packaging',kk:'Орама қалдықтары',ru:'Упаковка',en:'Packaging',aliases:['орама','упаковка','packaging'],unit:'kg',method:'recycling',factor:.9,recyclable:true},
  {key:'meat-bones',kk:'Ет сүйектері',ru:'Кости мяса',en:'Meat bones',aliases:['ет сүйектері','мясные кости','кости мяса','meat bones'],unit:'kg',method:'msw',factor:3.4,recyclable:false},
  {key:'fish-bones',kk:'Балық сүйектері',ru:'Кости рыбы',en:'Fish bones',aliases:['балық сүйектері','рыбные кости','кости рыбы','fish bones'],unit:'kg',method:'msw',factor:3.1,recyclable:false},
  {key:'egg-shells',kk:'Жұмыртқа қабығы',ru:'Яичная скорлупа',en:'Eggshells',aliases:['жұмыртқа қабығы','яичная скорлупа','яйца','eggshell','egg shell'],unit:'kg',method:'compost',factor:.7,recyclable:true},
  {key:'sucrose',kk:'Сахароза',ru:'Сахароза',en:'Sucrose',aliases:['сахароза','sucrose'],unit:'kg',method:'msw',factor:1.2,recyclable:false},
  {key:'pet-bottle',kk:'ПЭТ-бөтелке',ru:'ПЭТ-бутылка',en:'PET bottle',aliases:['пэт-бөтелке','пэт бутылка','пэт-бутылка','пэт бутылки','pet bottle','pet-бутыл'],unit:'kg',method:'recycling',factor:1.8,recyclable:true},
  {key:'glass-bottle',kk:'Шыны бөтелке',ru:'Стеклянная бутылка',en:'Glass bottle',aliases:['шыны бөтелке','стеклянная бутылка','glass bottle'],unit:'kg',method:'recycling',factor:.5,recyclable:true},
  {key:'bakery-samples',kk:'Нан-тоқаш өнімдерінің үлгілері',ru:'Образцы хлебобулочных изделий',en:'Bakery samples',aliases:['нан-тоқаш','хлебобулоч','bakery sample'],unit:'kg',method:'compost',factor:2.1,recyclable:true},
  {key:'confectionery-samples',kk:'Кондитерлік өнімдердің үлгілері',ru:'Образцы кондитерских изделий',en:'Confectionery samples',aliases:['кондитерлік','кондитерск','confectionery'],unit:'kg',method:'compost',factor:2.4,recyclable:true},
  {key:'fruit-veg',kk:'Жеміс-көкөніс қалдықтары',ru:'Фруктово-овощные отходы',en:'Fruit and vegetable waste',aliases:['жеміс-көкөніс','фруктово-овощ','fruit and vegetable'],unit:'kg',method:'compost',factor:1.8,recyclable:true},
  {key:'aluminium',kk:'Алюминий банкалар',ru:'Алюминиевые банки',en:'Aluminium cans',aliases:['алюминий','алюминиев','aluminium','aluminum'],unit:'kg',method:'recycling',factor:.7,recyclable:true},
  {key:'vegetable-peels',kk:'Көкөніс қабықтары',ru:'Овощные очистки',en:'Vegetable peels',aliases:['көкөніс қабық','овощные очист','vegetable peel'],unit:'kg',method:'compost',factor:1.8,recyclable:true},
  {key:'meat-trimmings',kk:'Ет өнімдерінің кесінділері',ru:'Обрезки мяса',en:'Meat trimmings',aliases:['ет кесінді','мясные обрез','обрезки мяса','meat trimming'],unit:'kg',method:'msw',factor:5.6,recyclable:false},
  {key:'plate-waste',kk:'Залдан шыққан тағам қалдықтары',ru:'Остатки еды из зала',en:'Plate waste',aliases:['залдан шыққан','остатки еды из зала','plate waste','plate leftovers'],unit:'kg',method:'msw',factor:2.5,recyclable:false},
  {key:'unsold',kk:'Сатылмаған өнім',ru:'Непроданные продукты',en:'Unsold food',aliases:['сатылмаған','непродан','unsold food'],unit:'kg',method:'donation',factor:2.7,recyclable:true},
  {key:'used-oil',kk:'Пайдаланылған май',ru:'Отработанное масло',en:'Used oil',aliases:['пайдаланылған май','отработанное масло','used oil','waste oil'],unit:'l',method:'special',factor:3,recyclable:true},
  {key:'cardboard',kk:'Картон ыдыс',ru:'Картонная тара',en:'Cardboard',aliases:['картон','картонная тара','cardboard'],unit:'kg',method:'recycling',factor:.6,recyclable:true},
  {key:'coffee-grounds',kk:'Кофе сығындысы',ru:'Кофейная гуща',en:'Coffee grounds',aliases:['кофе сығынды','кофейная гущ','coffee ground'],unit:'kg',method:'compost',factor:1.5,recyclable:true},
  {key:'food-waste',kk:'Тамақ қалдықтары',ru:'Пищевые отходы',en:'Food waste',aliases:['тамақ қалдық','пищевые отход','food waste'],unit:'kg',method:'msw',factor:2.5,recyclable:false}
];
const disposalNames = {
  kk:{recycling:'Қайта өңдеу',compost:'Компост',msw:'ҚТҚ шығару',donation:'Артық тағамды беру',special:'Арнайы жинау'},
  ru:{recycling:'Переработка',compost:'Компостирование',msw:'Вывоз ТКО',donation:'Передача излишков еды',special:'Специальный сбор'},
  en:{recycling:'Recycling',compost:'Composting',msw:'Municipal solid-waste collection',donation:'Donation of surplus food',special:'Special collection'}
};
const orgFacts = [
  {key:'tpp',aliases:['тпп','tpp'],label:{kk:'ТПП кафедрасы',ru:'Кафедра ТПП',en:'TPP department'},deadline:7,frequency:{kk:'ай сайын',ru:'ежемесячно',en:'monthly'},waste:['packaging','meat-bones','fish-bones'],location:'TPP-01'},
  {key:'txpp',aliases:['тхипп','тхипп','txpp','txhpp'],label:{kk:'ТХиПП кафедрасы',ru:'Кафедра ТХиПП',en:'TXPP department'},deadline:7,frequency:{kk:'ай сайын',ru:'ежемесячно',en:'monthly'},waste:['egg-shells','sucrose','pet-bottle','glass-bottle','bakery-samples','confectionery-samples','fruit-veg','aluminium'],location:'TXPP-01'},
  {key:'inn',aliases:['atu inn','ату инн','қонақ үй','гостиниц','hotel'],label:{kk:'ATU INN оқу-қонақ үй кешені',ru:'Учебно-гостиничный комплекс ATU INN',en:'ATU INN training hotel'},deadline:7,frequency:{kk:'ай сайын',ru:'ежемесячно',en:'monthly'},waste:['vegetable-peels','meat-trimmings','plate-waste','unsold','used-oil','cardboard'],location:'INN-01'},
  {key:'cafe',aliases:['canella','кофейня','кофехана','coffee shop','coffee point','кафе'],label:{kk:'ATU кофеханасы (Canella)',ru:'Кофейня ATU (Canella)',en:'ATU coffee shop (Canella)'},deadline:5,frequency:{kk:'ай сайын',ru:'ежемесячно',en:'monthly'},waste:['coffee-grounds','cardboard','food-waste'],location:'CAFE-01'},
  {key:'isk',aliases:['искандер','is kander','iskander','столовая','асхана','canteen'],label:{kk:'1–2-корпустар асханасы (Искандер)',ru:'Столовые корпусов 1–2 (Искандер)',en:'Buildings 1–2 canteens (Iskander)'},deadline:5,frequency:{kk:'күндік және айлық',ru:'ежедневно и ежемесячно',en:'daily and monthly'},waste:['vegetable-peels','meat-trimmings','plate-waste','unsold','used-oil','cardboard'],location:'ISK-01 / ISK-02'}
];
let running = true;
process.on('SIGINT', () => { running = false; console.log('\nStopping EcoFood Help Bot…'); });
process.on('SIGTERM', () => { running = false; });

async function telegram(method, payload = {}) {
  const response = await fetch(`${apiUrl}/${method}`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const result = await response.json();
  if (!response.ok || !result.ok) throw new Error(`Telegram ${method} failed: ${result.description || response.status}`);
  return result.result;
}

const say = {
  kk:{guide:'Есеп беру қадамдары:\n1. Ұйым аккаунтымен кіріп, өз формаңызды ашыңыз.\n2. Өлшеу күнін, қалдық түрін, мөлшерін және кәдеге жарату тәсілін енгізіңіз.\n3. Қажет болса фото қосыңыз; орынды QR арқылы таңдауға болады.\n4. Деректі жоба ретінде сақтауға немесе жіберуге болады. Жоба тексеруге түспейді.\n5. Жіберілген есеп тексеріледі; қабылданады немесе пікірмен қайтарылады. Қайтарылса, түзетіп қайта жіберіңіз.',calcPrompt:'Қалдық түрі мен мөлшерін кг-мен бірге жазыңыз. Мысалы: «көкөніс қабығы, 4 кг». Есеп сайттағы санат коэффициенттерімен берілетін MVP бағасы болады.',calcNeedType:'Қай қалдық екенін жазыңыз. Мысалы: «кофе сығындысы, 2 кг».',calcNeedQuantity:'Қанша кг екенін жазыңыз. Есептеу үшін масса кг болуы керек.',calcOil:'Пайдаланылған май сайтта литрмен тіркеледі. CO₂e формуласы массаға арналған, сондықтан литрді кг-ға өз бетіңізше ауыстырып есептемеймін.',calcBad:'Мөлшерді санмен және кг түрінде жазыңыз, мысалы: «5 кг».',calcResult:(w,q,c,water)=>`MVP бағалауы — ${w.kk}, ${q} кг:\n• CO₂e: шамамен ${c.toFixed(2)} кг (санат коэффициенті ${w.factor})\n• Су ізі: ${water.toFixed(0)} л (160 л/кг)\nБұл ресми аудиттен өткен ATU көрсеткіші емес.`,feedbackButton:'Жауап көмектеспеді',feedbackPrompt:'Қандай сұраққа жауап таба алмадыңыз? Бір хабарлама етіп жазыңыз. Егер пікір арнасы орнатылмаса, ол бот іске қосылған терминал журналында сақталады.',feedbackThanks:'Рақмет! Пікір бот журналында белгіленді.'},
  ru:{guide:'Как отправить отчёт:\n1. Войдите под аккаунтом организации и откройте её форму.\n2. Укажите дату измерения, категорию отходов, количество и способ утилизации.\n3. При необходимости добавьте фото; место можно выбрать по QR.\n4. Сохраните черновик или отправьте отчёт. Черновик не поступает на проверку.\n5. Отправленный отчёт проверят и примут либо вернут с комментарием. Исправленный отчёт можно отправить повторно.',calcPrompt:'Напишите категорию отхода и массу в кг. Например: «кофейная гуща, 4 кг». Это будет оценка MVP по коэффициентам категорий на сайте.',calcNeedType:'Укажите вид отхода. Например: «кофейная гуща, 2 кг».',calcNeedQuantity:'Укажите массу в кг. Для расчёта нужна масса именно в килограммах.',calcOil:'Отработанное масло на сайте вводится в литрах. Формула CO₂e рассчитана по массе, поэтому не буду переводить литры в кг без подтверждённой плотности.',calcBad:'Введите число и массу в кг, например «5 кг».',calcResult:(w,q,c,water)=>`Оценка MVP — ${w.ru}, ${q} кг:\n• CO₂e: около ${c.toFixed(2)} кг (коэффициент категории ${w.factor})\n• Водный след: ${water.toFixed(0)} л (160 л/кг)\nЭто не прошедший аудит показатель ATU.`,feedbackButton:'Ответ не помог',feedbackPrompt:'Какой вопрос остался без ответа? Напишите его одним сообщением. Если канал отзывов не настроен, отзыв будет записан в журнал терминала, где запущен бот.',feedbackThanks:'Спасибо! Отзыв отмечен в журнале бота.'},
  en:{guide:'Report steps:\n1. Sign in with your organization account and open its form.\n2. Enter the measurement date, waste category, quantity, and disposal method.\n3. Add a photo if needed; select the location by QR.\n4. Save a draft or submit the report. Drafts are not sent for review.\n5. A submitted report is reviewed and approved or returned with a comment. Correct returned reports and resubmit.',calcPrompt:'Send the waste category and mass in kg, for example: “coffee grounds, 4 kg”. This is an MVP estimate using the site’s category factors.',calcNeedType:'Name the waste category, for example: “coffee grounds, 2 kg”.',calcNeedQuantity:'Enter the mass in kg. This calculator requires mass in kilograms.',calcOil:'Used oil is entered in litres on the site. The CO₂e formula uses mass, so I will not convert litres to kg without a verified density.',calcBad:'Enter a number and mass in kg, for example “5 kg”.',calcResult:(w,q,c,water)=>`MVP estimate — ${w.en}, ${q} kg:\n• CO₂e: about ${c.toFixed(2)} kg (category factor ${w.factor})\n• Water footprint: ${water.toFixed(0)} L (160 L/kg)\nThis is not an audited ATU result.`,feedbackButton:'This did not help',feedbackPrompt:'What question was not answered? Send it as one message. If no feedback destination is configured, the comment is recorded in the terminal log where the bot runs.',feedbackThanks:'Thank you. The feedback has been noted in the bot log.'}
};

function findWasteFact(text) {
  const s=String(text).toLowerCase();
  return wasteFacts.find(item=>item.aliases.some(alias=>s.includes(alias)));
}

function findOrgFact(text) {
  const s=String(text).toLowerCase();
  return orgFacts.find(item=>item.aliases.some(alias=>s.includes(alias)));
}

function wasteReply(item,language) {
  const label=item[language];
  const unit=item.unit==='l'?(language==='ru'?'л':language==='en'?'L':'л'):(language==='en'?'kg':'кг');
  const recyclable=language==='ru'?(item.recyclable?'Да':'Нет'):language==='en'?(item.recyclable?'Yes':'No'):(item.recyclable?'Иә':'Жоқ');
  const factor=language==='ru'?'Оценочный коэффициент':language==='en'?'MVP factor':'MVP коэффициенті';
  const rec=language==='ru'?'Подходит для переработки':language==='en'?'Marked recyclable':'Қайта өңдеуге жарамды';
  return `${label}\n• Единица: ${unit}\n• Способ по умолчанию: ${disposalNames[language][item.method]}\n• ${rec}: ${recyclable}\n• ${factor}: ${item.factor}.`;
}

function organizationReply(item,language) {
  const categoryList=item.waste.map(key=>{const w=wasteFacts.find(value=>value.key===key);return w?.[language]}).filter(Boolean).join(', ');
  const deadline=language==='kk'?`айдың ${item.deadline}-іне дейін`:language==='ru'?`до ${item.deadline}-го числа месяца`:`by the ${item.deadline}th of the month`;
  return `${item.label[language]}\n• Есеп: ${item.frequency[language]}; тапсыру мерзімі — ${deadline}.\n• Санаттар: ${categoryList}.`;
}

function impactCalculation(text,previousWaste) {
  const waste=findWasteFact(text)||previousWaste;
  const match=String(text).match(/(?:^|\s)(\d+(?:[.,]\d+)?)(?:\s*(?:кг|kg|kgs))?\b/i);
  const quantity=match?Number(match[1].replace(',','.')):null;
  return {waste,quantity};
}

function feedbackKeyboard(language) {
  return {inline_keyboard:[[{text:say[language].feedbackButton,callback_data:'feedback:open'}]]};
}

function feedbackPromptText(language) {
  if (!feedbackChatId) return say[language].feedbackPrompt;
  return language==='ru'?'Напишите, что не получилось найти. Ваш отзыв будет передан команде EcoFood ATU.':language==='en'?'Tell us what information was missing. Your feedback will be sent to the EcoFood ATU team.':'Қандай ақпарат жетіспегенін жазыңыз. Пікір EcoFood ATU тобына жіберіледі.';
}

async function recordFeedback(chatId,text) {
  if (feedbackChatId) {
    try { await telegram('sendMessage',{chat_id:feedbackChatId,text:`EcoFood FAQ feedback (Telegram chat ${chatId}):\n${text}`}); }
    catch (error) { console.error(`Could not forward feedback: ${error.message}`); console.log(`[EcoFood feedback chat ${chatId}] ${text}`); }
  } else console.log(`[EcoFood feedback chat ${chatId}] ${text}`);
}

function answer(text, language) {
  const lang = language === 'ru' ? 'ru' : language === 'en' ? 'en' : 'kk';
  const replies = {
    kk: {
      welcome: 'Сәлем! Мен EcoFood ATU сайты бойынша көмекшімін. Есеп беру, QR-орындар, есеп мәртебелері, ұйымдар немесе аналитика туралы сұраңыз.',
      languagePrompt: 'Жауап тілін таңдаңыз: қазақша, русский или English.',
      help: 'Сайттың функциялары, ұйым үлгілері, қалдықтар, есеп тапсыру және ESG бағалауы туралы жауап беремін. Қосымша: /guide, /calc, /lang, /menu.',
      report: 'Сайтқа кіріп, өз ұйымыңыздың шаблонын таңдаңыз. Өлшеу күнін, қалдық санатын, мөлшерін (кг немесе л) және кәдеге жарату тәсілін енгізіңіз. Жобаны сақтау оны жібермейді — есепті жіберу батырмасын басу керек.',
      qr: 'Есеп формасында QR-кодты сканерлеп, жинау орнын таңдауға болады. Камера істемесе, QR-дегі орынды қолмен таңдаңыз немесе кодты енгізіңіз.',
      workflow: 'Есеп мәртебелері: жоба → жіберілді → тексеруде → қабылданды немесе қайтарылды. Қайтарылған есептегі пікірді қарап, түзетіп қайта жіберіңіз.',
      organizations: 'Жүйеде ТПП, ТХиПП, ATU INN, ATU кофеханасы және 1–2-корпустар асханасы бар. Ұйымыңызға берілген аккаунтпен кіріңіз.',
      waste: 'Қалдық санаттары ұйым шаблонына байланысты. Формадан сәйкес санатты, өлшем бірлігін (кг/л) және кәдеге жарату тәсілін таңдаңыз.',
      analytics: 'Басқару тақтасында есептер динамикасын, ұйымдар мен кезеңдерді салыстыруды және ESG көрсеткіштерін көруге болады. Қолда бар экспорт функцияларымен Excel немесе PDF жүктеңіз.',
      account: 'Сайтқа ұйымыңыз берген аккаунтпен кіріңіз. Құпиясөз немесе рұқсат мәселесі болса, ұйым әкімшісіне хабарласыңыз. Құпиясөзді осы ботқа жібермеңіз.',
      features: 'EcoFood ATU — университеттегі тамақ қалдықтарын тіркеу, тексеру, есеп беру және ESG-талдау жүйесі. Негізгі бөлімдер: есеп формалары, QR/мобильді енгізу, тексеру барысы, ұйымдар мен рөлдер, есептер және аналитика.',
      templates: 'Ұйым үлгілері:\n• ТПП: ай сайын — орама, ет сүйектері, балық сүйектері.\n• ТХиПП: ай сайын — жұмыртқа қабығы, сахароза, ПЭТ, шыны, нан-тоқаш және кондитерлік үлгілер, жеміс-көкөніс, алюминий.\n• ATU INN: ай сайын — көкөніс қабығы, ет кесінділері, залдан қалған тағам, сатылмаған өнім, май, картон.\n• Canella кофеханасы: ай сайын — кофе сығындысы, картон, тамақ қалдықтары.\n• Искандер асханасы: күндік және айлық — ATU INN тізіміндегі санаттар.',
      deadlines: 'Есеп тапсырудың жүйедегі мерзімі: ТПП, ТХиПП және ATU INN — айдың 7-сіне дейін; ATU кофеханасы мен Искандер асханасы — айдың 5-іне дейін.',
      roles: 'Рөлдер: жауапты тұлға өз ұйымының есебін жасайды және қайта жібереді; тексеруші есепті қарайды, пікір жазады, қабылдайды не қайтарады; әкімші ұйымдарды, пайдаланушыларды және анықтамалықтарды басқарады; басшылық есептер мен аналитиканы тек оқиды.',
      methods: 'Кәдеге жарату тәсілдері: ҚТҚ шығару, қоқыс жәшігі арқылы ҚТҚ шығару, қайта өңдеу, компост, арнайы жинау және артық тағамды беру. Қолжетімді тәсіл ұйым мен қалдық санатына байланысты.',
      locations: 'Жинау нүктелері: ТПП және ТХиПП — Б корпусындағы оқу зертханасы; ATU INN — қонақ үй асханасы; Canella — кофе-бар; Искандер — 1 және 2-корпус асханалары. Мекенжай анықтамалығында Фуркат көшесі, 348/4 және ATU кампусы көрсетілген. QR таңдалған ұйым мен орынды формаға автоматты енгізеді.',
      catalog: 'Жүйедегі 19 санат: орама қалдықтары, ет сүйектері, балық сүйектері, жұмыртқа қабығы, сахароза, ПЭТ-бөтелке, шыны бөтелке, нан-тоқаш үлгілері, кондитерлік үлгілер, жеміс-көкөніс қалдықтары, алюминий банкалар, көкөніс қабықтары, ет кесінділері, залдан шыққан тағам, сатылмаған өнім, пайдаланылған май, картон, кофе сығындысы және тамақ қалдықтары. Көбі кг-мен, пайдаланылған май литрмен енгізіледі; нақты тізім ұйым шаблонына тәуелді.',
      export: 'Есептер бөлімінде сүзілген тізілімді Excel-үйлесімді файлға немесе PDF-ке шығаруға болады. PDF үшін басып шығару терезесінде «PDF ретінде сақтау» таңдаңыз. Жиынтық тізілімге тек қабылданған есептер қосылады.',
      esg: 'Аналитика нақты қабылданған есептерден құралады: CO₂e = Σ(кг × қалдық коэффициенті), су ізі = кг × 160 л, құн = кг × енгізілген ₸/кг бағасы. Бұл — MVP бағалауы, ресми аудиттен өткен ATU көрсеткіші емес; коэффициенттерді ресми ESG есебіне дейін ATU бекітуі керек.',
      reduction: 'Қалдықты азайту мақсаты бастапқы және ағымдағы мәнмен, мақсат пайызымен есептеледі. Себептер: артық өндіру, порция қалдығы, жарамдылық мерзімінің өтуі және дайындау кезіндегі қалдық. Бұл деректер ұсыныстарды түсіндіруге көмектеседі; сайтта енгізілген мәндердің негізінде есептеледі.',
      sources: 'Сайт әдістеме үшін EPA WARM, FAO Food Wastage Footprint және БҰҰ-ның ТДМ 12 дереккөздеріне сілтеме береді. ESG коэффициенттері MVP бағасы, оларды ресми есепке дейін ATU бекітуі қажет.',
      privacy: 'Бот тек жалпы анықтама береді және сайт аккаунттарына, есептерге немесе құпиясөздерге қосылмаған. GitHub Pages демосында дерек сол браузерде сақталады; серверлік нұсқада дерек сервердегі JSON қоймасына жазылады.',
      site: `Сайтқа осы жерден кіріңіз: ${siteUrl}`,
      fallback: 'Бұл сұраққа дайын анықтамамда жауап жоқ. /help жіберіңіз немесе есеп, QR, мәртебе, ұйым, қалдық санаты не аналитика туралы сұраңыз.'
    },
    ru: {
      welcome: 'Здравствуйте! Я помощник по сайту EcoFood ATU. Спрашивайте про отчёты, QR-локации, статусы, организации или аналитику.',
      languagePrompt: 'Выберите язык ответов: қазақша, русский или English.',
      help: 'Отвечаю о функциях сайта, формах организаций, отходах, отчётах и ESG-оценках. Дополнительно: /guide, /calc, /lang, /menu.',
      report: 'Откройте сайт и выберите шаблон своей организации. Укажите дату измерения, категорию отходов, количество (кг или л) и способ утилизации. Сохранённый черновик ещё не отправлен — нажмите кнопку отправки отчёта.',
      qr: 'В форме отчёта можно отсканировать QR-код и выбрать место сбора. Если камера не работает, выберите локацию вручную или введите код.',
      workflow: 'Статусы отчёта: черновик → отправлен → на проверке → принят или возвращён. Если отчёт вернули, прочитайте комментарий, исправьте данные и отправьте снова.',
      organizations: 'В системе есть ТПП, ТХиПП, ATU INN, кофейня ATU и столовые корпусов 1–2. Войдите под аккаунтом, выданным вашей организации.',
      waste: 'Категории отходов зависят от шаблона организации. В форме выберите подходящую категорию, единицу измерения (кг/л) и способ утилизации.',
      analytics: 'На панели аналитики доступны динамика отчётов, сравнение организаций и периодов, а также ESG-показатели. Данные можно выгрузить в Excel или PDF.',
      account: 'Войдите на сайт под аккаунтом, выданным вашей организации. По вопросам пароля или доступа обратитесь к администратору организации. Не отправляйте пароль боту.',
      features: 'EcoFood ATU — система регистрации, проверки и анализа пищевых отходов университета. Разделы: формы отчётов, мобильный ввод и QR, проверка, организации и роли, отчётность и ESG-аналитика.',
      templates: 'Шаблоны организаций:\n• ТПП: ежемесячно — упаковка, кости мяса и рыбы.\n• ТХиПП: ежемесячно — яичная скорлупа, сахароза, ПЭТ, стекло, образцы хлебобулочных и кондитерских изделий, фрукты и овощи, алюминий.\n• ATU INN: ежемесячно — овощные очистки, обрезки мяса, остатки из зала, непроданные продукты, масло, картон.\n• Кофейня Canella: ежемесячно — кофейная гуща, картон, пищевые отходы.\n• Столовая Искандер: ежедневно и ежемесячно — категории ATU INN.',
      deadlines: 'Сроки сдачи в системе: ТПП, ТХиПП и ATU INN — до 7-го числа месяца; кофейня ATU и столовая Искандер — до 5-го числа.',
      roles: 'Роли: ответственный сотрудник создаёт отчёты своей организации и отправляет их повторно; проверяющий рассматривает отчёт, комментирует, принимает или возвращает; администратор управляет организациями, пользователями и справочниками; руководство только просматривает отчёты и аналитику.',
      methods: 'Способы утилизации: вывоз ТКО, вывоз ТКО через мусорный контейнер, переработка, компостирование, специальный сбор и передача излишков еды. Доступные варианты зависят от организации и категории отхода.',
      locations: 'Точки сбора: ТПП и ТХиПП — учебная лаборатория в корпусе Б; ATU INN — кухня отеля; Canella — кофе-бар; Искандер — столовые корпусов 1 и 2. В справочнике указаны адрес Фуркат, 348/4 и кампус ATU. QR автоматически подставляет организацию и локацию в форму.',
      catalog: 'В системе 19 категорий: упаковка, кости мяса, кости рыбы, яичная скорлупа, сахароза, ПЭТ-бутылки, стеклянные бутылки, образцы хлебобулочных изделий, образцы кондитерских изделий, фруктово-овощные отходы, алюминиевые банки, овощные очистки, обрезки мяса, остатки еды из зала, непроданные продукты, отработанное масло, картон, кофейная гуща и пищевые отходы. Обычно вводятся кг; масло — литрами. Список зависит от шаблона организации.',
      export: 'В разделе отчётов отфильтрованный реестр можно выгрузить в Excel-совместимый файл или PDF. Для PDF выберите «Сохранить как PDF» в окне печати. В сводный реестр входят только принятые отчёты.',
      esg: 'Аналитика рассчитывается по принятым отчётам: CO₂e = Σ(кг × коэффициент категории), водный след = кг × 160 л, стоимость = кг × введённая цена ₸/кг. Это оценка MVP, а не прошедший аудит показатель ATU. Коэффициенты нужно утвердить до официальной ESG-отчётности.',
      reduction: 'Цель сокращения отходов рассчитывается по исходному и текущему значениям и целевому проценту. Причины отходов: перепроизводство, остатки порций, истечение срока годности и отходы подготовки. Панель использует введённые на сайте данные.',
      sources: 'В разделе методики сайт ссылается на EPA WARM, FAO Food Wastage Footprint и ЦУР ООН 12. Коэффициенты ESG являются оценками MVP и требуют утверждения ATU до официальной отчётности.',
      privacy: 'Бот даёт только общую справку и не подключён к аккаунтам, отчётам или паролям сайта. В демо на GitHub Pages данные хранятся в браузере; серверная версия записывает их в JSON-хранилище на сервере.',
      site: `Откройте сайт: ${siteUrl}`,
      fallback: 'В моей справке нет точного ответа. Отправьте /help или спросите про отчёт, QR, статус, организации, категории отходов или аналитику.'
    },
    en: {
      welcome: 'Hello! I’m the EcoFood ATU website helper. Ask about reports, QR locations, review statuses, organizations, or analytics.',
      languagePrompt: 'Choose reply language: қазақша, русский or English.',
      help: 'I answer questions about site features, organization forms, waste, reports, and ESG estimates. More: /guide, /calc, /lang, /menu.',
      report: 'Open the site and choose your organization’s form. Enter the measurement date, waste category, quantity (kg or l), and disposal method. Saving a draft does not submit it; press the Submit button.',
      qr: 'In the report form, scan a QR code to select a collection location. If the camera is unavailable, choose the location manually or enter its code.',
      workflow: 'Report statuses: draft → submitted → under review → approved or returned. If returned, read the reviewer comment, correct the report, and resubmit it.',
      organizations: 'The system includes TPP, TXPP, ATU INN, the ATU coffee shop, and cafeterias in buildings 1–2. Sign in with the account issued for your organization.',
      waste: 'Waste categories depend on your organization’s form. Select the matching category, unit (kg/l), and disposal method in the report form.',
      analytics: 'The dashboard shows report trends, organization and period comparisons, and ESG indicators. Available reports can be exported to Excel or PDF.',
      account: 'Sign in with the account issued by your organization. Contact your organization administrator about password or access issues. Never send your password to this bot.',
      features: 'EcoFood ATU is a university food-waste registration, review, reporting, and ESG analytics system. Sections include report forms, mobile and QR entry, review workflow, organizations and roles, reporting, and analytics.',
      templates: 'Organization forms:\n• TPP: monthly — packaging, meat bones, fish bones.\n• TXPP: monthly — eggshells, sucrose, PET, glass, bakery and confectionery samples, fruit and vegetables, aluminium.\n• ATU INN: monthly — vegetable peels, meat trimmings, plate waste, unsold food, used oil, cardboard.\n• Canella coffee shop: monthly — coffee grounds, cardboard, food waste.\n• Iskander canteen: daily and monthly — the ATU INN categories.',
      deadlines: 'Configured reporting deadlines: TPP, TXPP, and ATU INN by the 7th of each month; the ATU coffee shop and Iskander canteen by the 5th.',
      roles: 'Roles: organization operators create and resubmit their reports; reviewers inspect, comment, approve, or return reports; administrators manage organizations, users, and reference lists; leadership has read-only access to reports and analytics.',
      methods: 'Disposal methods: municipal solid-waste collection, bin collection, recycling, composting, special collection, and donation of surplus food. Options depend on the organization and waste category.',
      locations: 'Collection points: TPP and TXPP use the teaching laboratory in Building B; ATU INN uses the hotel kitchen; Canella uses the coffee bar; Iskander uses cafeterias in buildings 1 and 2. The directory lists Furkat 348/4 and the ATU campus. A QR code pre-fills the organization and location in the form.',
      catalog: 'The system lists 19 categories: packaging, meat bones, fish bones, eggshells, sucrose, PET bottles, glass bottles, bakery samples, confectionery samples, fruit and vegetable waste, aluminium cans, vegetable peels, meat trimmings, plate waste, unsold food, used oil, cardboard, coffee grounds, and food waste. Most are entered in kg; used oil in litres. The organization form controls which categories are available.',
      export: 'In Reports, the filtered registry can be exported as an Excel-compatible file or PDF. For PDF, choose “Save as PDF” in the print dialog. Consolidated reporting includes approved reports only.',
      esg: 'Analytics use approved reports: CO₂e = Σ(kg × category factor), water footprint = kg × 160 L, and value = kg × entered price per kg in ₸. These are MVP estimates, not audited ATU results; ATU must approve factors before official ESG reporting.',
      reduction: 'Waste-reduction goals use baseline, current value, and a target percentage. Recorded causes include overproduction, portion leftovers, expired products, and preparation waste. The dashboard is based on values entered on the site.',
      sources: 'The methodology section links to EPA WARM, FAO Food Wastage Footprint, and UN SDG 12. ESG factors are MVP estimates and require ATU approval before official reporting.',
      privacy: 'The bot provides general help only and is not connected to website accounts, reports, or passwords. The GitHub Pages demo stores data in that browser; the server version stores it in server-side JSON.',
      site: `Open the site: ${siteUrl}`,
      fallback: 'I don’t have a precise answer in my help guide. Send /help or ask about reports, QR, status, organizations, waste categories, or analytics.'
    }
  };

  const s = text.trim().toLowerCase();
  const org=findOrgFact(s);
  if (org) return organizationReply(org,lang);
  const specificWaste=findWasteFact(s);
  if (specificWaste) return wasteReply(specificWaste,lang);
  let key = 'fallback';
  if (/^\/(start)(?:@\w+)?(?:\s|$)/.test(s)) key = 'welcome';
  else if (/^\/lang(?:@\w+)?(?:\s|$)/.test(s)) key = 'languagePrompt';
  else if (/^\/guide(?:@\w+)?(?:\s|$)/.test(s) || /step by step|пошаг|как заполнить отчет|қалай есеп берем/.test(s)) return say[lang].guide;
  else if (/^\/site(?:@\w+)?(?:\s|$)/.test(s) || /ссылка на сайт|сілтеме|site link|open the site|сайт адрес/.test(s)) key = 'site';
  else if (/^\/(about|features)(?:@\w+)?(?:\s|$)/.test(s) || /what is ecofood|что такое ecofood|ecofood деген не|сайт туралы|about the site|сайт не істейді/.test(s)) key = 'features';
  else if (/^\/templates(?:@\w+)?(?:\s|$)/.test(s) || /шаблон|template|форма организации|ұйым формасы/.test(s)) key = 'templates';
  else if (/^\/deadlines(?:@\w+)?(?:\s|$)/.test(s) || /deadline|срок сдачи|мерзім|дедлайн|қай күнге|до какого числа/.test(s)) key = 'deadlines';
  else if (/^\/roles(?:@\w+)?(?:\s|$)/.test(s) || /роль|рөл|права пользователя|user role|роли пользователей/.test(s)) key = 'roles';
  else if (/^\/locations(?:@\w+)?(?:\s|$)/.test(s) || /локац|орналас|мекенжай|где находится|where is|collection point|қай жерде/.test(s)) key = 'locations';
  else if (/^\/esg(?:@\w+)?(?:\s|$)/.test(s) || /co₂|co2|углерод|су ізі|водный след|эмисси|esg|методик|формула/.test(s)) key = 'esg';
  else if (/^\/reduction(?:@\w+)?(?:\s|$)/.test(s) || /азайту мақсаты|сокращени|reduce|reduction|waste reason|себеп отход|причин отход|қалдық себеб/.test(s)) key = 'reduction';
  else if (/^\/sources(?:@\w+)?(?:\s|$)/.test(s) || /epa|fao|sdg|тдм|дереккөз|источник|source/.test(s)) key = 'sources';
  else if (/^\/privacy(?:@\w+)?(?:\s|$)/.test(s) || /хран|сақтал|данные|деректер|privacy|безопасност|пароль бот|бот подключен/.test(s)) key = 'privacy';
  else if (/^\/export(?:@\w+)?(?:\s|$)/.test(s) || /excel|pdf|экспорт|выгруз|export|жүктеп алу/.test(s)) key = 'export';
  else if (/^\/methods(?:@\w+)?(?:\s|$)/.test(s) || /способ утилизац|disposal method|кәдеге жарату тәсіл|компост|қайта өңдеу/.test(s)) key = 'methods';
  else if (/^\/catalog(?:@\w+)?(?:\s|$)/.test(s) || /список категори|перечень отход|қандай қалдық|what waste|какие отходы|19 катег/.test(s)) key = 'catalog';
  else if (/^\/help(?:@\w+)?(?:\s|$)/.test(s) || /көмек|помощ|help|что умеет|не умеет/.test(s)) key = 'help';
  else if (/^\/(report)(?:@\w+)?(?:\s|$)/.test(s) || /есеп|отч[её]т|report|submit|форма|форманы/.test(s)) key = 'report';
  else if (/^\/qr(?:@\w+)?(?:\s|$)/.test(s) || /qr|qr-код|qr код|qr-код|локац|место сбора|орын таңдау|камера/.test(s)) key = 'qr';
  else if (/^\/workflow(?:@\w+)?(?:\s|$)/.test(s) || /мәртеб|статус|workflow|провер|қайтарыл|қабылдан|approved|returned/.test(s)) key = 'workflow';
  else if (/^\/organizations(?:@\w+)?(?:\s|$)/.test(s) || /ұйым|организац|organization|подраздел|бөлім/.test(s)) key = 'organizations';
  else if (/^\/analytics(?:@\w+)?(?:\s|$)/.test(s) || /аналит|көрсеткіш|показател/.test(s)) key = 'analytics';
  else if (/^\/waste(?:@\w+)?(?:\s|$)/.test(s) || /қалдық|отход|waste|recycl|утилизац|кәдеге|категор|категори/.test(s)) key = 'waste';
  else if (/парол|құпиясөз|аккаунт|войти|вход|логин|login|доступ/.test(s)) key = 'account';
  return replies[lang][key];
}

const ui = {
  kk: {languagePrompt:'Тілді таңдаңыз:', languageSet:'Тіл қазақшаға ауыстырылды.', menu:'Тақырыпты таңдаңыз:', report:'Есеп', qr:'QR орын', workflow:'Мәртебе', organizations:'Ұйымдар', waste:'Қалдықтар', analytics:'Аналитика', account:'Кіру', language:'Тіл', help:'Анықтама',templates:'Үлгілер',deadlines:'Мерзімдер',roles:'Рөлдер',esg:'ESG әдісі',export:'Экспорт',privacy:'Деректер',features:'Сайт мүмкіндіктері',locations:'Жинау орындары',reduction:'Азайту мақсаты',sources:'Әдістеме деректері',guide:'Қадамдық нұсқау',calculator:'ESG калькулятор',feedback:'Кері байланыс'},
  ru: {languagePrompt:'Выберите язык:', languageSet:'Язык переключён на русский.', menu:'Выберите тему:', report:'Отчёт', qr:'QR-локация', workflow:'Статусы', organizations:'Организации', waste:'Отходы', analytics:'Аналитика', account:'Вход', language:'Язык', help:'Помощь',templates:'Шаблоны',deadlines:'Сроки',roles:'Роли',esg:'Метод ESG',export:'Экспорт',privacy:'Данные',features:'О сайте',locations:'Точки сбора',reduction:'Сокращение отходов',sources:'Источники',guide:'Как отправить отчёт',calculator:'ESG-калькулятор',feedback:'Обратная связь'},
  en: {languagePrompt:'Choose a language:', languageSet:'Language changed to English.', menu:'Choose a topic:', report:'Report', qr:'QR location', workflow:'Statuses', organizations:'Organizations', waste:'Waste', analytics:'Analytics', account:'Sign in', language:'Language', help:'Help',templates:'Forms',deadlines:'Deadlines',roles:'Roles',esg:'ESG method',export:'Export',privacy:'Data',features:'About site',locations:'Collection points',reduction:'Waste reduction',sources:'Sources',guide:'Report guide',calculator:'ESG calculator',feedback:'Feedback'}
};

function topicKeyboard(language) {
  const t = ui[language];
  return { inline_keyboard: [
    [{text:t.features,callback_data:'topic:features'},{text:t.report,callback_data:'topic:report'}],
    [{text:t.templates,callback_data:'topic:templates'},{text:t.qr,callback_data:'topic:qr'}],
    [{text:t.workflow,callback_data:'topic:workflow'},{text:t.organizations,callback_data:'topic:organizations'}],
    [{text:t.deadlines,callback_data:'topic:deadlines'},{text:t.roles,callback_data:'topic:roles'}],
    [{text:t.locations,callback_data:'topic:locations'},{text:t.reduction,callback_data:'topic:reduction'}],
    [{text:t.waste,callback_data:'topic:catalog'},{text:t.analytics,callback_data:'topic:analytics'}],
    [{text:t.esg,callback_data:'topic:esg'},{text:t.sources,callback_data:'topic:sources'}],
    [{text:t.export,callback_data:'topic:export'},{text:t.privacy,callback_data:'topic:privacy'}],
    [{text:t.account,callback_data:'topic:account'},{text:t.language,callback_data:'topic:language'}],
    [{text:t.guide,callback_data:'topic:guide'},{text:t.calculator,callback_data:'topic:calculator'}],
    [{text:t.feedback,callback_data:'feedback:open'}],
    [{text:t.help,callback_data:'topic:help'}],
  ]};
}

function languageKeyboard(language) {
  return { inline_keyboard: [[
    {text:'Қазақша',callback_data:'lang:kk'},
    {text:'Русский',callback_data:'lang:ru'},
    {text:'English',callback_data:'lang:en'}
  ]]};
}

function detectLanguage(text, fallback) {
  const s = text.toLowerCase();
  if (/[әіңғүұқөһ]/.test(s) || /\b(сәлем|есеп|ұйым|қалдық|тіл|көмек)\b/.test(s)) return 'kk';
  if (/[а-яё]/i.test(s) || /\b(привет|отч[её]т|организац|помощь|статус|язык)\b/.test(s)) return 'ru';
  if (/\b(hello|help|report|organization|status|language|waste|analytics|login)\b/i.test(s)) return 'en';
  return fallback;
}

async function sendMessage(chatId, text, replyMarkup) {
  const payload = {chat_id:chatId,text,disable_web_page_preview:true};
  if (replyMarkup) payload.reply_markup = replyMarkup;
  await telegram('sendMessage', payload);
}

async function acknowledgeCallback(callbackId, text) {
  try {
    await telegram('answerCallbackQuery', {callback_query_id:callbackId,...(text?{text}:{})});
  } catch (error) {
    // Telegram expires callback queries quickly; queued clicks can be stale after a restart.
    if (/query is too old|query ID is invalid/i.test(error.message)) return false;
    throw error;
  }
  return true;
}

async function handleUpdate(update) {
  if (update.callback_query) {
    const callback = update.callback_query;
    const chatId = callback.message?.chat?.id;
    if (!chatId) return;
    const choice = String(callback.data || '');
    const callbackLanguage=preferredLanguages.get(String(chatId)) || (String(callback.from?.language_code||'').startsWith('ru')?'ru':String(callback.from?.language_code||'').startsWith('en')?'en':'kk');
    if (choice === 'feedback:open') {
      feedbackSessions.add(String(chatId));
      await acknowledgeCallback(callback.id);
      await sendMessage(chatId,feedbackPromptText(callbackLanguage));
      return;
    }
    if (choice === 'topic:calculator') {
      calculatorSessions.set(String(chatId),{waste:null});
      await acknowledgeCallback(callback.id);
      await sendMessage(chatId,say[callbackLanguage].calcPrompt,feedbackKeyboard(callbackLanguage));
      return;
    }
    if (choice.startsWith('lang:')) {
      const language = choice.slice(5);
      if (!['kk','ru','en'].includes(language)) return;
      preferredLanguages.set(String(chatId), language);
      await acknowledgeCallback(callback.id,ui[language].languageSet);
      await sendMessage(chatId,`${ui[language].menu}\n\n${answer('/start',language)}`,topicKeyboard(language));
      return;
    }
    if (choice === 'topic:language') {
      const language = preferredLanguages.get(String(chatId)) || detectLanguage('', callback.from?.language_code?.slice(0,2) || 'kk');
      await acknowledgeCallback(callback.id);
      await sendMessage(chatId,ui[language].languagePrompt,languageKeyboard(language));
      return;
    }
    if (choice.startsWith('topic:')) {
      const language = preferredLanguages.get(String(chatId)) || (String(callback.from?.language_code||'').startsWith('ru')?'ru':String(callback.from?.language_code||'').startsWith('en')?'en':'kk');
      const topic = choice.slice(6);
      await acknowledgeCallback(callback.id);
      await sendMessage(chatId,`${answer(`/${topic}`,language)}\n\n${ui[language].menu}`,topicKeyboard(language));
    }
    return;
  }

  const message = update.message;
  if (message?.chat?.type !== 'private' || !message.chat.id || typeof message.text !== 'string') return;
  const text = message.text.trim().slice(0,1000);
  if (!text) return;
  const chatKey = String(message.chat.id);
  const platformLanguage = String(message.from?.language_code || '').slice(0,2).toLowerCase();
  let language = preferredLanguages.get(chatKey) || (['kk','ru','en'].includes(platformLanguage)?platformLanguage:'kk');
  language = detectLanguage(text,language);
  if (!preferredLanguages.has(chatKey)) preferredLanguages.set(chatKey,language);
  if (feedbackSessions.has(chatKey)) {
    feedbackSessions.delete(chatKey);
    if (/парол|password|токен|token|құпиясөз/i.test(text)) {
      await sendMessage(message.chat.id,language==='ru'?'Не отправляйте пароли, токены или другие секреты боту. Отзыв не сохранён.':language==='en'?'Do not send passwords, tokens, or other secrets to the bot. The feedback was not saved.':'Құпиясөзді, токенді немесе басқа құпия деректі ботқа жібермеңіз. Пікір сақталмады.');
      return;
    }
    await recordFeedback(chatKey,text);
    await sendMessage(message.chat.id,say[language].feedbackThanks);
    return;
  }
  if (/^\/cancel(?:@\w+)?(?:\s|$)/i.test(text)) {
    calculatorSessions.delete(chatKey);
    await sendMessage(message.chat.id,language==='ru'?'Расчёт отменён.':language==='en'?'Calculation cancelled.':'Есептеу тоқтатылды.');
    return;
  }
  if (/^\/calc(?:@\w+)?(?:\s|$)/i.test(text) || /калькулятор|calculate impact|есептеп бер co2|посчитай co2/i.test(text)) {
    const parsed=impactCalculation(text,null);
    if (parsed.waste && parsed.quantity) {
      calculatorSessions.delete(chatKey);
      if (parsed.waste.unit==='l') await sendMessage(message.chat.id,say[language].calcOil,feedbackKeyboard(language));
      else await sendMessage(message.chat.id,say[language].calcResult(parsed.waste,parsed.quantity,parsed.quantity*parsed.waste.factor,parsed.quantity*160),feedbackKeyboard(language));
    } else {
      calculatorSessions.set(chatKey,{waste:parsed.waste||null});
      await sendMessage(message.chat.id,parsed.waste?say[language].calcNeedQuantity:say[language].calcPrompt,feedbackKeyboard(language));
    }
    return;
  }
  if (calculatorSessions.has(chatKey)) {
    const session=calculatorSessions.get(chatKey);
    const parsed=impactCalculation(text,session.waste);
    if (!parsed.waste) {
      await sendMessage(message.chat.id,say[language].calcNeedType,feedbackKeyboard(language));
      return;
    }
    if (parsed.waste.unit==='l') {
      calculatorSessions.delete(chatKey);
      await sendMessage(message.chat.id,say[language].calcOil,feedbackKeyboard(language));
      return;
    }
    if (!parsed.quantity || parsed.quantity<=0 || !Number.isFinite(parsed.quantity)) {
      calculatorSessions.set(chatKey,{waste:parsed.waste});
      await sendMessage(message.chat.id,say[language].calcNeedQuantity,feedbackKeyboard(language));
      return;
    }
    calculatorSessions.delete(chatKey);
    await sendMessage(message.chat.id,say[language].calcResult(parsed.waste,parsed.quantity,parsed.quantity*parsed.waste.factor,parsed.quantity*160),feedbackKeyboard(language));
    return;
  }
  if (/^\/feedback(?:@\w+)?(?:\s|$)/i.test(text)) {
    feedbackSessions.add(chatKey);
    await sendMessage(message.chat.id,feedbackPromptText(language));
    return;
  }
  if (/^\/lang(?:@\w+)?(?:\s|$)/i.test(text)) {
    await sendMessage(message.chat.id,ui[language].languagePrompt,languageKeyboard(language));
    return;
  }
  const isStart = /^\/start(?:@\w+)?(?:\s|$)/i.test(text);
  const isMenu = /^\/menu(?:@\w+)?(?:\s|$)/i.test(text);
  await sendMessage(message.chat.id,isMenu?`${ui[language].menu}\n\n${answer('/help',language)}`:answer(text,language),isStart||isMenu?topicKeyboard(language):feedbackKeyboard(language));
}

const commandSets = {
  kk: [
    ['start','Ботты бастау'],['help','Көмек'],['menu','Тақырыптар мәзірі'],['lang','Жауап тілін таңдау'],
    ['features','Сайт мүмкіндіктері'],['guide','Есеп жіберу қадамдары'],['report','Есеп толтыру'],['templates','Ұйым формалары'],['qr','QR орнын таңдау'],
    ['workflow','Есеп мәртебесі'],['organizations','Ұйымдар'],['deadlines','Есеп мерзімдері'],['roles','Рөлдер'],
    ['waste','Қалдық санаттары'],['catalog','Қалдықтар тізімі'],['methods','Кәдеге жарату тәсілдері'],
    ['analytics','Аналитика'],['esg','ESG есептеу әдісі'],['calc','ESG калькулятор'],['sources','Әдістеме деректері'],['reduction','Азайту мақсаты'],['locations','Жинау нүктелері'],['export','Excel және PDF'],['privacy','Деректер туралы'],['feedback','Кері байланыс'],['account','Кіру және рұқсат'],['site','Сайт сілтемесі']
  ],
  ru: [
    ['start','Запустить помощника'],['help','Справка'],['menu','Меню тем'],['lang','Выбрать язык ответов'],
    ['features','Возможности сайта'],['guide','Пошаговая отправка отчёта'],['report','Как заполнить отчёт'],['templates','Формы организаций'],['qr','Выбрать место по QR'],
    ['workflow','Статусы отчёта'],['organizations','Организации'],['deadlines','Сроки отчётов'],['roles','Роли пользователей'],
    ['waste','Категории отходов'],['catalog','Полный список отходов'],['methods','Способы утилизации'],
    ['analytics','Аналитика'],['esg','Метод расчёта ESG'],['calc','ESG-калькулятор'],['sources','Источники методики'],['reduction','Сокращение отходов'],['locations','Точки сбора'],['export','Excel и PDF'],['privacy','Данные и хранение'],['feedback','Обратная связь'],['account','Вход и доступ'],['site','Ссылка на сайт']
  ],
  en: [
    ['start','Start the assistant'],['help','Help'],['menu','Topic menu'],['lang','Choose reply language'],
    ['features','Website features'],['guide','Report submission steps'],['report','How to submit a report'],['templates','Organization forms'],['qr','Choose location by QR'],
    ['workflow','Report statuses'],['organizations','Organizations'],['deadlines','Reporting deadlines'],['roles','User roles'],
    ['waste','Waste categories'],['catalog','Full waste list'],['methods','Disposal methods'],
    ['analytics','Analytics'],['esg','ESG calculation method'],['calc','ESG calculator'],['sources','Method sources'],['reduction','Waste reduction'],['locations','Collection points'],['export','Excel and PDF'],['privacy','Data and storage'],['feedback','Feedback'],['account','Sign in and access'],['site','Website link']
  ]
};

async function registerCommands() {
  for (const [language, commands] of Object.entries(commandSets)) {
    await telegram('setMyCommands', {
      language_code: language,
      commands: commands.map(([command,description]) => ({command,description}))
    });
  }
}

async function main() {
  // Long polling and webhooks cannot run at the same time; remove any old webhook.
  await telegram('deleteWebhook', { drop_pending_updates: false });
  await registerCommands();
  console.log('EcoFood Help Bot is running. Press Ctrl+C to stop.');
  let offset = 0;
  while (running) {
    try {
      const updates = await telegram('getUpdates', { offset, timeout: 30, allowed_updates: ['message','callback_query'] });
      for (const update of updates) {
        offset = update.update_id + 1;
        await handleUpdate(update);
      }
    } catch (error) {
      console.error(`${error.message}. Retrying in 5 seconds.`);
      await sleep(5000);
    }
  }
}

main().catch(error => {
  console.error(error.message);
  process.exitCode = 1;
});
