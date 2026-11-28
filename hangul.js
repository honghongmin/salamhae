/* 살람해 — 레벨 0 (한글) 10일 + 레벨테스트
   HG0 day: {day, t:[아랍어 제목, 영어 제목], letters:[{c, rom, ar(비슷한 소리), tip:[아랍어, 영어]}], words:[[한국어, rom, 아랍 글자 발음, 뜻ar, 뜻en]]}
   아랍어는 Claude 작성 — 공개 전 원어민 검수 필요 */
window.SH=window.SH||{};
SH.HG0=[
{day:1,t:["الحروف المتحركة الأساسية","Basic vowels"],letters:[
 {c:"ㅏ",rom:"a",ar:"آ",tip:["افتح فمك واسعًا كما في «بابا».","Open your mouth wide, like 'father'."]},
 {c:"ㅓ",rom:"eo",ar:"أَو (مفتوحة)",tip:["غير موجود في العربية: افتح الفم قليلًا ولا تدوّر الشفتين.","Not in Arabic: mouth half open, lips NOT rounded."]},
 {c:"ㅗ",rom:"o",ar:"أو",tip:["دوّر شفتيك كأنك تقول «يوم».","Round your lips, like 'yōm'."]},
 {c:"ㅜ",rom:"u",ar:"أُو",tip:["مثل «نور»، والشفتان إلى الأمام أكثر.","Like 'nūr', push the lips forward."]},
 {c:"ㅡ",rom:"eu",ar:"إُ (بدون تدوير)",tip:["غير موجود في العربية: ابتسم وقل «أُ» بشفتين مسطحتين.","Not in Arabic: smile and say 'u' with flat lips."]},
 {c:"ㅣ",rom:"i",ar:"إي",tip:["مثل الياء في «دين».","Like 'ee' in 'see'."]},
 {c:"ㅇ",rom:"-",ar:"(صامت)",tip:["في أول المقطع لا صوت له، يحمل الحرف المتحرك فقط: 아 = آ.","At the start of a block it is silent: 아 = a."]}
],words:[
 ["아이","ai","آي","طفل","child"],
 ["오이","oi","أوي","خيار","cucumber"],
 ["이","i","إي","اثنان / سنّ","two / tooth"],
 ["오","o","أو","خمسة","five"],
 ["우아","ua","أووا","واو! / أنيق","wow / elegant"]
]},
{day:2,t:["حروف جديدة: ㄱ ㄴ ㄷ ㄹ","New letters: ㄱ ㄴ ㄷ ㄹ"],letters:[
 {c:"ㄱ",rom:"g/k",ar:"ك / غ",tip:["في البداية بين ك و g بدون هواء، وبين حرفين متحركين يقترب من g (مثل ج المصرية).","Between k and g, no puff of air; between vowels it sounds like g."]},
 {c:"ㄴ",rom:"n",ar:"ن",tip:["مثل النون تمامًا.","Exactly like Arabic ن."]},
 {c:"ㄷ",rom:"d/t",ar:"د / ت",tip:["بين د و ت بدون هواء.","Between d and t, no puff of air."]},
 {c:"ㄹ",rom:"r/l",ar:"ر / ل",tip:["بين حرفين متحركين راء خفيفة جدًا (ضربة واحدة)، وفي آخر المقطع لام.","Between vowels a light r (one tap); at the end, l."]}
],words:[
 ["나","na","نا","أنا (غير رسمي)","I / me (casual)"],
 ["누나","nuna","نونا","أخت كبرى (للذكر)","older sister (said by a male)"],
 ["다리","dari","داري","ساق / جسر","leg / bridge"],
 ["나라","nara","نارا","دولة / بلد","country"],
 ["고기","gogi","كوغي","لحم","meat"]
]},
{day:3,t:["حروف جديدة: ㅁ ㅂ ㅅ ㅇ","New letters: ㅁ ㅂ ㅅ ㅇ"],letters:[
 {c:"ㅁ",rom:"m",ar:"م",tip:["مثل الميم تمامًا.","Exactly like Arabic م."]},
 {c:"ㅂ",rom:"b/p",ar:"ب",tip:["مثل الباء لكن أخف، بدون هواء.","Like ب but lighter, no puff of air."]},
 {c:"ㅅ",rom:"s",ar:"س (قبل ㅣ: ش)",tip:["سين، لكن مع ㅣ تصبح قريبة من الشين: 시 = شي.","Like s; before ㅣ it sounds like 'sh': 시 = shi."]},
 {c:"ㅇ",rom:"ng",ar:"نغ",tip:["في آخر المقطع صوت «نغ» من الأنف، مثل «أنيونغ».","At the end of a block it is 'ng', like in 'anyeong'."]}
],words:[
 ["바다","bada","بادا","بحر","sea"],
 ["나무","namu","نامو","شجرة","tree"],
 ["머리","meori","موري","رأس / شعر","head / hair"],
 ["가수","gasu","كاسو","مغنٍّ","singer"],
 ["소리","sori","سوري","صوت","sound"]
]},
{day:4,t:["حروف جديدة: ㅈ ㅊ ㅋ ㅌ ㅍ ㅎ","New letters: ㅈ ㅊ ㅋ ㅌ ㅍ ㅎ"],letters:[
 {c:"ㅈ",rom:"j",ar:"ج",tip:["مثل الجيم الخفيفة «دج».","Like a soft 'j'."]},
 {c:"ㅊ",rom:"ch",ar:"تش",tip:["مثل ㅈ لكن مع نفخة هواء: «تش».","Like ㅈ with a puff of air: 'ch'."]},
 {c:"ㅋ",rom:"k",ar:"ك (مع هواء)",tip:["كاف قوية مع هواء، ضع يدك أمام فمك لتشعر به.","Strong k with air; feel it with your hand."]},
 {c:"ㅌ",rom:"t",ar:"ت (مع هواء)",tip:["تاء قوية مع هواء.","Strong t with a puff of air."]},
 {c:"ㅍ",rom:"p",ar:"پ",tip:["ليس في العربية! أغلق الشفتين كالباء ثم افتحهما بنفخة هواء قوية.","Not in Arabic! Close lips like ب, then pop them open with air."]},
 {c:"ㅎ",rom:"h",ar:"هـ",tip:["مثل الهاء.","Like Arabic هـ."]}
],words:[
 ["커피","keopi","كوپي","قهوة","coffee"],
 ["피자","pija","پيجا","بيتزا","pizza"],
 ["치마","chima","تشيما","تنورة","skirt"],
 ["하나","hana","هانا","واحد","one"],
 ["토마토","tomato","توماتو","طماطم","tomato"]
]},
{day:5,t:["حروف جديدة: ㅑ ㅕ ㅛ ㅠ ㅐ ㅔ","New letters: ㅑ ㅕ ㅛ ㅠ ㅐ ㅔ"],letters:[
 {c:"ㅑ",rom:"ya",ar:"يا",tip:["ㅏ مع خط إضافي = «يا».","ㅏ + one more stroke = 'ya'."]},
 {c:"ㅕ",rom:"yeo",ar:"يَو (مفتوحة)",tip:["ㅓ مع «ي» في البداية.","ㅓ with a 'y' in front."]},
 {c:"ㅛ",rom:"yo",ar:"يو",tip:["ㅗ مع «ي»: يو.","ㅗ with 'y': yo."]},
 {c:"ㅠ",rom:"yu",ar:"يُو",tip:["ㅜ مع «ي»: يُو.","ㅜ with 'y': yu."]},
 {c:"ㅐ",rom:"ae",ar:"إي (مفتوحة)",tip:["صوت «إيه» مثل «e» في «bed».","An 'e' sound like in 'bed'."]},
 {c:"ㅔ",rom:"e",ar:"إي",tip:["اليوم ينطق تقريبًا مثل ㅐ، لا تقلق.","Today it sounds almost the same as ㅐ."]}
],words:[
 ["우유","uyu","أويو","حليب","milk"],
 ["여자","yeoja","يوجا","امرأة / بنت","woman / girl"],
 ["요리","yori","يوري","طبخ","cooking"],
 ["노래","norae","نوري","أغنية","song"],
 ["카메라","kamera","كاميرا","كاميرا","camera"]
]},
{day:6,t:["الحروف المشدّدة","Tense consonants"],letters:[
 {c:"ㄲ",rom:"kk",ar:"كّ (قريب من ق)",tip:["كاف مشدّدة بدون هواء، الحلق مشدود.","A tight k with no air; tense throat."]},
 {c:"ㄸ",rom:"tt",ar:"تّ (قريب من ط)",tip:["تاء مشدّدة قوية، تشبه الطاء قليلًا.","A tight t; a bit like Arabic ط."]},
 {c:"ㅃ",rom:"pp",ar:"بّ",tip:["باء مشدّدة قوية بدون هواء.","A tight b/p with no air."]},
 {c:"ㅆ",rom:"ss",ar:"سّ (قريب من ص)",tip:["سين قوية، تشبه الصاد قليلًا.","A strong s; a bit like Arabic ص."]},
 {c:"ㅉ",rom:"jj",ar:"جّ",tip:["جيم مشدّدة بدون هواء.","A tight j with no air."]},
 {c:"ㄱㅋㄲ",rom:"g·k·kk",ar:"ك · كه · كّ",tip:["ㄱ خفيف، ㅋ مع هواء، ㄲ مشدود. استمع جيدًا للفرق!","ㄱ soft, ㅋ with air, ㄲ tight. Listen for the difference!"]}
],words:[
 ["오빠","oppa","أوبّا","أخ كبير (للأنثى)","older brother (said by a female)"],
 ["아빠","appa","أبّا","بابا","dad"],
 ["토끼","tokki","توكّي","أرنب","rabbit"],
 ["아저씨","ajeossi","أجوشّي","عمّو (رجل في منتصف العمر)","mister / middle-aged man"],
 ["가짜","gajja","كاجّا","مزيّف","fake"]
]},
{day:7,t:["الحرف الأخير ١: ㄴ ㅁ ㅇ ㄹ","Final consonants 1"],letters:[
 {c:"ㄴ받침",rom:"-n",ar:"ـن",tip:["الحرف تحت المقطع اسمه «받침». ㄴ في الأسفل = نون: 안 = آن.","A consonant at the bottom is 'batchim'. ㄴ = n: 안 = an."]},
 {c:"ㅁ받침",rom:"-m",ar:"ـم",tip:["أغلق الشفتين في النهاية: 엄 = أوم.","Close your lips at the end: 엄 = eom."]},
 {c:"ㅇ받침",rom:"-ng",ar:"ـنغ",tip:["صوت من الأنف بدون «غ» واضحة: 강 = كانغ.","A nasal sound, no clear g: 강 = gang."]},
 {c:"ㄹ받침",rom:"-l",ar:"ـل",tip:["في الأسفل تصبح لامًا: 서울 = سيول.","At the bottom it becomes l: 서울 = Seoul."]}
],words:[
 ["엄마","eomma","أومّا","ماما","mom"],
 ["사랑","sarang","سارانغ","حبّ","love"],
 ["서울","seoul","سيول","سيول","Seoul"],
 ["라면","ramyeon","راميون","راميون (نودلز)","ramyeon (instant noodles)"],
 ["친구","chingu","تشينغو","صديق","friend"]
]},
{day:8,t:["الحرف الأخير ٢: ㄱ ㄷ ㅂ","Final consonants 2"],letters:[
 {c:"ㄱ받침",rom:"-k",ar:"ـك (مكتومة)",tip:["أوقف الصوت في الحلق بدون إطلاق هواء: 국 = كوك.","Stop the sound without releasing air: 국 = guk."]},
 {c:"ㄷ받침",rom:"-t",ar:"ـت (مكتومة)",tip:["اللسان يلمس خلف الأسنان ويتوقف: 곧 = كوت.","Tongue touches behind the teeth and stops."]},
 {c:"ㅂ받침",rom:"-p",ar:"ـب (مكتومة)",tip:["أغلق الشفتين وتوقف: 밥 = باب.","Close your lips and stop: 밥 = bap."]},
 {c:"대표음",rom:"k·t·p",ar:"٧ أصوات فقط",tip:["في الأسفل كل الحروف تُنطق بسبعة أصوات فقط: ㄱ ㄴ ㄷ ㄹ ㅁ ㅂ ㅇ.","At the bottom, all letters reduce to 7 sounds."]}
],words:[
 ["한국","hanguk","هانغوك","كوريا","Korea"],
 ["밥","bap","باب","أرز / وجبة","rice / meal"],
 ["김밥","gimbap","كيمباب","كيمباب (لفائف الأرز)","gimbap (rice rolls)"],
 ["학교","hakgyo","هاكيو","مدرسة","school"],
 ["맛","mat","مات","طعم","taste"]
]},
{day:9,t:["الحروف المركّبة","Combined vowels"],letters:[
 {c:"ㅘ",rom:"wa",ar:"وا",tip:["ㅗ + ㅏ = وا.","ㅗ + ㅏ = wa."]},
 {c:"ㅝ",rom:"wo",ar:"وو",tip:["ㅜ + ㅓ = وو.","ㅜ + ㅓ = wo."]},
 {c:"ㅚ",rom:"oe",ar:"وي",tip:["ㅗ + ㅣ، يُنطق اليوم «وي».","ㅗ + ㅣ, sounds like 'we' today."]},
 {c:"ㅟ",rom:"wi",ar:"وي",tip:["ㅜ + ㅣ = وي.","ㅜ + ㅣ = wi."]},
 {c:"ㅢ",rom:"ui",ar:"أُي",tip:["ㅡ + ㅣ: قل ㅡ ثم ㅣ بسرعة.","ㅡ + ㅣ: say ㅡ then ㅣ quickly."]}
],words:[
 ["사과","sagwa","ساغوا","تفاح / اعتذار","apple / apology"],
 ["뭐","mwo","موو","ماذا؟","what?"],
 ["회사","hoesa","هويسا","شركة","company"],
 ["의자","uija","أويجا","كرسي","chair"],
 ["화이팅","hwaiting","هوايتينغ","فايتينغ! (بالتوفيق)","Fighting! (you can do it)"]
]},
{day:10,t:["مراجعة: أسماء وعناوين","Review: names and titles"],letters:[
 {c:"ㅅ받침",rom:"-t",ar:"ـت",tip:["ㅅ في الأسفل تُنطق «ت»: 맛 = مات.","ㅅ at the bottom sounds like t."]},
 {c:"ㅈ·ㅊ받침",rom:"-t",ar:"ـت",tip:["ㅈ و ㅊ في الأسفل أيضًا «ت».","ㅈ and ㅊ at the bottom also sound like t."]},
 {c:"연음",rom:"liaison",ar:"الوصل",tip:["إذا جاء بعد الحرف الأخير ㅇ، ينتقل الصوت: 한국어 = هانغوغو.","If ㅇ follows, the sound moves over: 한국어 = han-gu-geo."]}
],words:[
 ["안녕하세요","annyeonghaseyo","أنيونغ هاسيو","مرحبًا","hello"],
 ["감사합니다","gamsahamnida","كامسا هامنيدا","شكرًا","thank you"],
 ["방탄소년단","bangtansonyeondan","بانغتان سونيوندان","بي تي إس (BTS)","BTS"],
 ["블랙핑크","beullaekpingkeu","بلاك پينك","بلاك بينك","BLACKPINK"],
 ["오징어 게임","ojingeo geim","أوجينغو غيم","لعبة الحبار","Squid Game"]
]}
];

/* 레벨테스트
   LTH: 한글 확인 4문제 — 소리를 듣고 맞는 글자 고르기 {ko, o:[4개]}
   LT: 15문제 (레벨1·2·3 각 5) — 한국어를 보고 아랍어 뜻 고르기 {l, ko, o:[[ar,en]×4], a} */
SH.LTH=[
 {ko:"나무",o:["나무","너무","누나","마무"]},
 {ko:"커피",o:["거피","커피","코피","커비"]},
 {ko:"사랑",o:["사람","사랑","서랑","사란"]},
 {ko:"친구",o:["진구","친구","친고","친거"]}
];
SH.LT=[
 {l:1,ko:"감사합니다",o:[["شكرًا","Thank you"],["آسف","Sorry"],["مرحبًا","Hello"],["وداعًا","Goodbye"]],a:0},
 {l:1,ko:"얼마예요?",o:[["أين هو؟","Where is it?"],["كم السعر؟","How much is it?"],["ما هذا؟","What is this?"],["متى؟","When?"]],a:1},
 {l:1,ko:"맛있어요",o:[["إنه حار","It's spicy"],["أنا جائع","I'm hungry"],["إنه لذيذ","It's delicious"],["إنه غالٍ","It's expensive"]],a:2},
 {l:1,ko:"보고 싶어요",o:[["أريد أن أرى","I want to see it"],["اشتقت إليك","I miss you"],["أحبك","I love you"],["انتظرني","Wait for me"]],a:1},
 {l:1,ko:"오른쪽으로 가세요",o:[["اذهب يسارًا","Go left"],["اذهب مباشرة","Go straight"],["اذهب يمينًا","Go right"],["ارجع","Go back"]],a:2},
 {l:2,ko:"어제 친구를 만났어요",o:[["سأقابل صديقي غدًا","I'll meet my friend tomorrow"],["قابلت صديقي أمس","I met my friend yesterday"],["صديقي مشغول اليوم","My friend is busy today"],["أنتظر صديقي","I'm waiting for my friend"]],a:1},
 {l:2,ko:"늦어서 미안해",o:[["آسف على التأخير","Sorry I'm late"],["لا تتأخر","Don't be late"],["أنا في الطريق","I'm on my way"],["انتظرتك طويلًا","I waited long"]],a:0},
 {l:2,ko:"포장해 주세요",o:[["سآكل هنا","I'll eat here"],["الحساب من فضلك","The bill, please"],["للأخذ من فضلك","To go, please"],["المزيد من فضلك","More, please"]],a:2},
 {l:2,ko:"말도 안 돼!",o:[["مستحيل! / لا يُصدَّق","No way!"],["تكلم ببطء","Speak slowly"],["لا أعرف","I don't know"],["هذا صحيح","That's right"]],a:0},
 {l:2,ko:"다음 역에서 갈아타세요",o:[["انزل هنا","Get off here"],["بدّل القطار في المحطة القادمة","Transfer at the next station"],["المحطة بعيدة","The station is far"],["القطار متأخر","The train is late"]],a:1},
 {l:3,ko:"이 드라마 완전 고구마야",o:[["المسلسل ممل ومحبط جدًا","This drama is so frustrating"],["المسلسل عن البطاطا","The drama is about potatoes"],["المسلسل ممتع جدًا","This drama is super fun"],["المسلسل قصير","The drama is short"]],a:0},
 {l:3,ko:"내 최애는 정국이야",o:[["أكره جونغكوك","I hate Jungkook"],["مفضّلي هو جونغكوك","My bias is Jungkook"],["قابلت جونغكوك","I met Jungkook"],["جونغكوك صديقي","Jungkook is my friend"]],a:1},
 {l:3,ko:"친구한테 바람맞았어",o:[["صديقي أعطاني هدية","My friend gave me a gift"],["الجو عاصف مع صديقي","It's windy with my friend"],["صديقي لم يأتِ إلى الموعد","My friend stood me up"],["تشاجرت مع صديقي","I fought with my friend"]],a:2},
 {l:3,ko:"갑자기 현타 왔어",o:[["فجأة شعرت بالفراغ وصدمة الواقع","Suddenly reality hit me"],["فجأة جاء الضيف","Suddenly a guest came"],["فجأة ضحكت كثيرًا","I suddenly laughed a lot"],["فجأة نمت","I suddenly fell asleep"]],a:0},
 {l:3,ko:"이 집 가성비 최고다",o:[["هذا البيت كبير جدًا","This house is very big"],["هذا المكان يستحق سعره جدًا","This place is great value for money"],["هذا المكان غالٍ جدًا","This place is very expensive"],["هذا المكان مغلق","This place is closed"]],a:1}
];
