// Question pool x2 (Tom, 2 Dec 2026), batch 6: daily life. Format: see q-people.js.
var Q = window.Q || (window.Q = []);

Q.push({ id: 'household-chore', q: 'מטלה או עבודה בבית',
  a: `שטיפת כלים|כלים|dishes:20;כביסה|laundry:18;שטיפת רצפה|ספונג׳ה|mopping:15;שאיבת אבק|vacuuming:12;בישול|cooking:10;טאטוא|sweeping:10;קיפול כביסה|folding:8;גיהוץ|ironing:8;הוצאת זבל|זבל|trash:10;ניקוי אבק|dusting:6;סידור החדר|tidying:6;ניקוי שירותים|toilets:6;ניקוי חלונות|windows:5;עריכת שולחן|setting the table:4;סידור מיטה|making the bed:5;תליית כביסה|hanging laundry:5;קניות|shopping:5;השקיית עציצים|watering:4;החלפת מצעים|sheets:4;ניקוי מקרר|fridge:3;ניקוי תנור|oven:2;טיפול בכלב|הוצאת הכלב|dog walking:4;כיסוח דשא|mowing:3;ניקוי מקלחת|bathroom:3;ניקיון לפסח|ניקיון פסח:3;החלפת נורה|light bulb:2;תיקונים|repairs:2;שטיפת רכב|car wash:2;סידור ארון|closet:2` });



Q.push({ id: 'hobby', q: 'תחביב',
  a: `קריאה|reading:15;ציור|painting:12;מוזיקה|music:8;נגינה|playing an instrument:8;בישול|cooking:10;אפייה|baking:8;צילום|photography:8;ספורט|sport:8;ריצה|running:6;טיולים|hiking:8;גינון|gardening:6;סריגה|knitting:5;תפירה|sewing:4;משחקי מחשב|gaming:8;שחמט|chess:5;דיג|fishing:5;ריקוד|dancing:6;שירה|singing:5;כתיבה|writing:5;יוגה|yoga:4;רכיבה על אופניים|cycling:5;שחייה|swimming:4;אסיפת בולים|stamps:4;איסוף מטבעות|coins:2;פאזלים|puzzles:4;לגו|lego:3;צפייה בסרטים|movies:4;סדרות|tv series:3;טיסנים|model airplanes:2;צפרות|birdwatching:2;קרמיקה|ceramics:3;יצירה|crafts:4;רקמה|embroidery:2;צלילה|diving:2;גלישה|surfing:2;קמפינג|camping:3;טיפוס|climbing:2;לימוד שפות|languages:2;מדיטציה|meditation:2;נגרות|woodworking:2;קליגרפיה|calligraphy:1;אוריגמי|origami:2;קוסמות|magic:1;סודוקו|sudoku:2;תשבצים|crosswords:2;משחקי קופסה|board games:2;פודקאסטים|podcasts:1` });



Q.push({ id: 'party-item', q: 'משהו שיש במסיבה או ביום הולדת',
  a: `בלונים|balloons:20;עוגה|cake:18;נרות|candles:10;מתנות|presents:12;מוזיקה|music:10;כובעי מסיבה|party hats:6;שתייה|drinks:6;חטיפים|snacks:6;קונפטי|confetti:5;ממתקים|candy:6;במבה:3;ביסלי:2;שירים|songs:2;ריקודים|dancing:5;די ג׳יי|dj:4;קישוטים|decorations:6;פיצה|pizza:4;שקיות הפתעה|goody bags:4;מפית|napkins:2;צלחות חד פעמיות|paper plates:3;כוסות|cups:2;משרוקיות|party blowers:3;פיניאטה|pinata:3;כרטיס ברכה|card:3;משחקים|games:4;קוסם|magician:3;ליצן|clown:3;מתנפחים|bouncy castle:3;שלט יום הולדת|banner:3;כתר|crown:2;חברים|friends:3;צלם|photographer:1;גלידה|ice cream:3;זיקוקים|fireworks:2;שמפניה|champagne:2` });



Q.push({ id: 'school-item', q: 'ציוד לבית הספר',
  a: `קלמר|pencil case:15;עיפרון|pencil:15;עט|pen:12;מחברת|notebook:15;תיק|ילקוט|backpack:15;מחק|eraser:10;סרגל|ruler:8;מחדד|sharpener:8;ספר|book:8;טושים|markers:6;צבעים|crayons:6;מספריים|scissors:6;דבק|glue:6;מחשבון|calculator:6;יומן|diary:4;קלסר|binder:4;טיפקס|tipex:3;מרקר זוהר|highlighter:3;מחוגה|compass:3;מד זווית|protractor:2;בקבוק מים|water bottle:4;קופסת אוכל|lunch box:5;כריכה|כריכות|book covers:3;מדבקות|stickers:2;תלבושת אחידה|uniform:3;מחשב נייד|laptop:3;טאבלט|tablet:2;דפדפת|notepad:2;בריסטול|poster board:1;אוזניות|headphones:1;עפרונות צבעוניים|colored pencils:3;גיר|chalk:1;לוח|board:1;תיקייה|folder:3` });



Q.push({ id: 'beach-item', q: 'מה לוקחים לים',
  a: `מגבת|towel:20;קרם הגנה|sunscreen:18;בגד ים|swimsuit:15;משקפי שמש|sunglasses:10;שמשייה|umbrella:12;כובע|hat:8;מטקות|matkot:12;מים|water:8;צידנית|cooler:8;כיסא ים|chair:6;מחצלת|mat:6;כפכפים|flip flops:6;אבטיח|watermelon:5;גלשן|surfboard:4;כדור|ball:4;דלי ועת|bucket and spade:5;מצופים|floaties:4;מסכה ושנורקל|snorkel:4;ספר|book:3;רמקול|speaker:3;חטיפים|snacks:3;סנדוויצ׳ים|sandwiches:3;גלגל ים|swim ring:4;נעלי מים|water shoes:2;בגדים להחלפה:2;פירות:2;שקית לבגדים רטובים:1;ארטיק|popsicle:2;פריסבי|frisbee:2;ערסל|hammock:1;אוהל צל|beach tent:2` });



Q.push({ id: 'gift-idea', q: 'רעיון למתנה',
  a: `פרחים|flowers:15;שוקולד|chocolate:12;ספר|book:12;בושם|perfume:10;תכשיט|jewelry:10;שעון|watch:8;שובר|gift card|תו קנייה:10;בגדים|clothes:6;יין|wine:6;צעצוע|toy:6;כסף|money:6;צ׳ק:2;כרטיסים להופעה|concert tickets:4;חופשה|vacation:3;טלפון|phone:4;אוזניות|headphones:5;משחק|game:4;תמונה ממוסגרת|framed photo:3;אלבום|album:3;ספא|spa:4;ארוחה במסעדה|dinner:3;עציץ|plant:3;כרית|pillow:1;כוס|mug:2;נרות|candles:2;ארנק|wallet:3;תיק|bag:3;משקפי שמש:2;בובה|doll:2;לגו|lego:3;מחשב:1;טאבלט:1;שמיכה:1;סלסלת שי|gift basket:2;מכתב|letter:2;כרטיס ברכה|card:2;חוויה|experience:3;צמיד|bracelet:3;שרשרת|necklace:3` });



Q.push({ id: 'keyboard-key', q: 'מקש במקלדת המחשב',
  a: `אנטר|enter:20;רווח|space:18;שיפט|shift:12;קונטרול|ctrl|control:12;אלט|alt:10;טאב|tab:10;אסקייפ|esc|escape:10;באקספייס|backspace:10;דליט|delete|del:8;קפס לוק|caps lock:8;חיצים|arrows:6;F1|אף 1:4;הום|home:3;אנד|end:3;פייג׳ אפ|page up:3;פייג׳ דאון|page down:3;אינסרט|insert:3;פרינט סקרין|print screen:3;חלונות|windows key:4;קומנד|command|cmd:3;אופשן|option:1;נאם לוק|num lock:2;פאוז|pause:1;סקרול לוק|scroll lock:1;fn|פאנקשן:2;F5|אף 5:2;F11:1;F12:1;שטרודל:2;סולמית|#:1;נקודה|dot:1;פסיק|comma:1` });



Q.push({ id: 'economics-term', q: 'מושג בכלכלה',
  a: `אינפלציה|inflation:15;ריבית|interest:15;מס|tax:10;מע״מ|vat:8;תקציב|budget:8;גירעון|deficit:6;תמ״ג|gdp:8;מניה|stock:8;בורסה|stock exchange:8;אג״ח|bond:5;דיבידנד|dividend:4;מיתון|recession:6;ביקוש|demand:5;היצע|supply:5;שוק|market:4;מונופול|monopoly:4;הפרטה|privatization:3;יוקר המחיה|cost of living:5;משכנתא|mortgage:6;הלוואה|loan:6;אשראי|credit:5;שער חליפין|exchange rate:5;דולר|dollar:3;מדד|index:5;מדד המחירים לצרכן|cpi:3;אבטלה|unemployment:5;שכר מינימום|minimum wage:4;פנסיה|pension:4;קרן השתלמות|study fund:3;רווח|profit:4;הפסד|loss:3;השקעה|investment:4;חיסכון|savings:4;קריפטו|ביטקוין|bitcoin:4;בנק מרכזי|central bank:3;בנק ישראל|bank of israel:3;הון|capital:2;נכס|asset:2;חוב|debt:4;פשיטת רגל|bankruptcy:3;יצוא|export:3;יבוא|import:3;גלובליזציה|globalization:2;קפיטליזם|capitalism:2;סוציאליזם|socialism:2;סובסידיה|subsidy:2;מכס|customs:2;אופציות|options:1;קרן נאמנות|mutual fund:1;S&P 500|אס אנד פי:2` });



Q.push({ id: 'shop-type', q: 'סוג של חנות',
  a: `סופרמרקט|supermarket:15;מכולת|grocery:12;בית מרקחת|pharmacy:10;חנות בגדים|clothing store:10;חנות נעליים|shoe store:8;מאפייה|bakery:8;קצביה|butcher:6;חנות ספרים|bookstore:6;חנות צעצועים|toy store:6;חנות פרחים|florist:6;חנות חשמל|electronics:6;חנות תכשיטים|jewelry store:5;אופטיקה|optician:5;חנות כלי בית|housewares:3;חנות ירקות|ירקן|greengrocer:5;פיצוציה|kiosk:6;חנות טלפונים|phone store:3;חנות ספורט|sports store:3;חנות חיות|pet store:4;חנות רהיטים|furniture store:4;חנות משקאות|liquor store:3;חנות יד שנייה|thrift:3;חנות מתנות|gift shop:3;חנות מוזיקה|music store:2;חנות אופניים|bike shop:2;מספרה|barber:3;מכבסה|laundromat:2;חומרי בניין|hardware:3;חנות כלבו|department store:2;ממתקייה|candy store:3;חנות דגים|fishmonger:2;חנות תבלינים|spice shop:2;חנות טבע|health food:2;חנות מחשבים|computer store:2;חנות צילום|photo:1` });



Q.push({ id: 'building-type', q: 'סוג של מבנה או בניין',
  a: `בית|house:15;בניין דירות|apartment building:10;גורד שחקים|skyscraper:10;וילה|villa:8;ארמון|palace:8;טירה|castle:8;בית ספר|school:6;בית חולים|hospital:6;בית כנסת|synagogue:6;כנסייה|church:5;מסגד|mosque:5;מקדש|temple:4;קניון|mall:5;מגדל|tower:6;צריף|hut:5;אוהל|tent:4;בקתה|cabin:5;מחסן|warehouse:4;מפעל|factory:4;משרד|office:3;אצטדיון|stadium:4;תיאטרון|theater:3;מוזיאון|museum:3;ספרייה|library:3;מלון|hotel:4;מגדלור|lighthouse:4;גשר|bridge:3;מבצר|fortress:4;חווה|farm:3;אסם|barn:2;פנטהאוז|penthouse:3;קוטג׳|cottage:4;דופלקס|duplex:2;בית פרטי|private house:3;קרוואן|caravan:3;מבנה יביל|caravilla:1;סככה|shed:2;בונקר|bunker:2;מקלט|shelter:3;תחנת דלק|gas station:2;תחנת רכבת|train station:2;שדה תעופה|airport:2;פירמידה|pyramid:3;איגלו|igloo:3;סוכה|sukkah:2` });



Q.push({ id: 'material', q: 'חומר שממנו עושים דברים',
  a: `עץ|wood:20;פלסטיק|plastic:18;מתכת|metal:12;ברזל|iron:10;זכוכית|glass:12;נייר|paper:10;בד|fabric:8;עור|leather:6;גומי|rubber:8;אבן|stone:6;בטון|concrete:8;קרטון|cardboard:6;אלומיניום|aluminum:5;פלדה|steel:6;כותנה|cotton:4;חרסינה|porcelain:3;חימר|clay:4;זהב|gold:3;כסף|silver:2;נחושת|copper:3;שיש|marble:3;קרמיקה|ceramic:4;צמר|wool:3;משי|silk:2;ניילון|nylon:3;קלקר|styrofoam:3;סיליקון|silicone:3;שעווה|wax:2;במבוק|bamboo:2;סיבי פחמן|carbon fiber:1;גבס|plaster:2;לבנים|brick:3;אספלט|asphalt:2;ויניל|vinyl:1;שעם|cork:2;קש|straw:2;אקריליק|acrylic:1` });



Q.push({ id: 'container', q: 'כלי קיבול (משהו ששמים בו דברים)',
  a: `קופסה|box:15;בקבוק|bottle:15;שקית|bag:12;סל|basket:10;צנצנת|jar:10;כוס|cup:8;דלי|bucket:8;ארגז|crate:8;קערה|bowl:6;סיר|pot:6;מזוודה|suitcase:6;ארון|closet:5;מגירה|drawer:5;פח|bin:5;חבית|barrel:5;כד|jug:5;קנקן|pitcher:4;ארנק|wallet:4;קלמר|pencil case:3;מעטפה|envelope:4;תרמיל|backpack:4;צידנית|cooler:3;שק|sack:4;מיכל|container|tank:4;פחית|can:4;קופסת שימורים|tin:3;תיבה|chest:3;קופסת נעליים|shoebox:2;כספת|safe:3;ספל|mug:2;צלוחית|flask:2;קופסת קרטון:2;קופת חיסכון|piggy bank:2;אגרטל|vase:2` });



Q.push({ id: 'personality-trait', q: 'תכונת אופי',
  a: `נדיב|נדיבות|generous:10;עקשן|stubborn:10;חכם|smart:8;מצחיק|funny:8;ביישן|shy:8;אמיץ|brave:8;עצלן|lazy:8;חרוץ|hardworking:6;אדיב|kind:6;סבלני|patient:6;קמצן|stingy:6;שקרן|liar:3;ישר|honest:6;נאמן|loyal:5;אכפתי|caring:5;אנוכי|selfish:5;יהיר|arrogant:5;צנוע|modest:5;רגיש|sensitive:5;חברותי|social:5;מופנם|introvert:4;מוחצן|extrovert:3;אופטימי|optimistic:5;פסימי|pessimistic:4;סקרן|curious:5;יצירתי|creative:5;אחראי|responsible:5;מסודר|organized:4;מבולגן|messy:4;פזיז|impulsive:3;רגוע|calm:4;עצבני|nervous:4;שאפתן|ambitious:4;תמים|naive:3;ערמומי|sly:3;קנאי|jealous:3;חצוף|rude:4;מנומס|polite:4;שמח|happy:3;עליז|cheerful:3;רציני|serious:3;נחוש|determined:3;החלטי|decisive:2;הססן|hesitant:2;אמפתי|empathetic:3;ותרן|lenient:2;פרפקציוניסט|perfectionist:3;בטוח בעצמו|confident:3;רכלן|gossip:2;מתנשא|condescending:2;ספונטני|spontaneous:2;פתוח|open-minded:2` });



Q.push({ id: 'road-sign', q: 'תמרור או סימון בכביש',
  a: `עצור|stop:20;תן זכות קדימה|yield:12;אין כניסה|no entry:12;מעבר חצייה|crosswalk:10;רמזור|traffic light:10;הגבלת מהירות|speed limit:10;אין חנייה|no parking:8;כיכר|roundabout:6;חד סטרי|one way:6;פנייה ימינה|right turn:4;פנייה שמאלה:3;אסור לפנות פרסה|no u-turn:4;אסור לעקוף|no overtaking:4;פס הפרדה|lane line:3;קו רציף|solid line:3;במפר|speed bump:4;עבודות בכביש|road work:4;זהירות ילדים|children:4;מעבר רכבת|railroad crossing:3;כביש חלקלק|slippery:2;עקומה חדה|sharp curve:2;חנייה|parking:4;תחנת אוטובוס|bus stop:3;נת״צ|bus lane:3;מסלול אופניים|bike lane:2;שוליים|shoulder:2;אבנים צהוב שחור|curb:1;אדום לבן|no parking curb:2;כחול לבן|paid parking:2;הולכי רגל|pedestrians:2;זהירות בעלי חיים|animals:2;ירידה תלולה|steep:1;מחלף|interchange:1;רחוב ללא מוצא|dead end:3;אזור מגורים|residential:1;גבול גובה|height limit:1` });



Q.push({ id: 'il-transport-company', q: 'חברת תחבורה ציבורית בישראל',
  a: `אגד|egged:25;דן|dan:15;רכבת ישראל|israel railways:15;מטרופולין|metropoline:8;קווים|kavim:8;אפיקים|afikim:6;סופרבוס|superbus:6;נתיב אקספרס|nateev express:5;אקסטרה|extra:4;גלים|galim:3;אלקטרה אפיקים|electra afikim:3;בית שמש אקספרס|beit shemesh express:3;תנופה|tnufa:2;הרכבת הקלה|light rail|רכבת קלה:6;הקו האדום|red line:3;סיטיפס|citypass:3;נת״ע|nta:2;גט|gett:2;יאנגו|yango:2;אגד תעבורה|egged taavura:2;דן בדרום|dan badarom:2;אופניים שיתופיים|תל אופן|tel-o-fun:2;בירד|bird:1;ליים|lime:1;שרות|מונית שירות|sherut:4` });



Q.push({ id: 'il-telecom', q: 'חברת סלולר, אינטרנט או תקשורת בישראל',
  a: `סלקום|cellcom:20;פרטנר|partner:20;פלאפון|pelephone:18;בזק|bezeq:15;הוט|hot:12;yes|יס:10;גולן טלקום|golan telecom:10;רמי לוי תקשורת|rami levy:8;012 סמייל|012:5;014 בזק בינלאומי|bezeq international:5;019|019 מובייל:5;הוט מובייל|hot mobile:6;אורנג׳|orange:6;מירס|mirs:3;בזק בינלאומי:2;נטוויז׳ן|netvision:3;אקספון|xphone:3;וויקום|wecom:2;IBC|אי בי סי|unlimited:2;פרי טלקום|free telecom:2;אינטרנט רימון|rimon:2` });



Q.push({ id: 'holiday-destination', q: 'יעד חופשה פופולרי לישראלים בחו״ל',
  a: `יוון|greece:15;קפריסין|cyprus:12;תאילנד|thailand:12;לונדון|london:10;פריז|paris:10;ניו יורק|new york:10;רומא|rome:8;ברצלונה|barcelona:8;אמסטרדם|amsterdam:6;בודפשט|budapest:6;פראג|prague:6;ברלין|berlin:6;דובאי|dubai:8;רודוס|rhodes:6;כרתים|crete:4;איטליה|italy:6;ספרד|spain:4;טורקיה|turkey:4;אנטליה|antalya:3;סיני|sinai:5;וינה|vienna:4;בטומי|batumi|גאורגיה|georgia:5;רומניה|romania:3;בולגריה|bulgaria:3;מונטנגרו|montenegro:2;קרואטיה|croatia:3;פורטוגל|portugal:3;ליסבון|lisbon:3;מילאנו|milan:3;שווייץ|switzerland:3;האלפים|alps:2;הודו|india:4;יפן|japan:3;דרום אמריקה|south america:4;ארצות הברית|usa:4;לאס וגאס|las vegas:2;מיאמי|miami:2;זנזיבר|zanzibar:3;סיישל|seychelles:2;המלדיביים|maldives:3;מרוקו|morocco:3;קפדוקיה:1;מקסיקו:1;וייטנאם|vietnam:2;בנגקוק|bangkok:3;קוסמוי|koh samui:2;סלובניה:1;סרביה:1` });



Q.push({ id: 'hotel-chain', q: 'רשת מלונות',
  a: `הילטון|hilton:20;מריוט|marriott:15;שרתון|sheraton:12;הולידיי אין|holiday inn:10;אינטרקונטיננטל|intercontinental:8;ראדיסון|radisson:6;הייאט|hyatt:6;פור סיזנס|four seasons:6;ריץ קרלטון|ritz-carlton:5;דן|dan hotels:8;פתאל|fattal:8;ישרוטל|isrotel:8;לאונרדו|leonardo:6;אסטרל|astral:4;פרימה|prima:4;בראון|brown:3;אטלס|atlas:4;רימונים|rimonim:3;נובוטל|novotel:4;איביס|ibis:5;בסט ווסטרן|best western:5;אקור|accor:3;קראון פלאזה|crowne plaza:4;וולדורף אסטוריה|waldorf:3;סנט רג׳יס|st regis:2;מנדרין אוריינטל|mandarin oriental:2;שנגרי לה|shangri-la:2;פנינסולה|peninsula:1;סופיטל|sofitel:3;הרודס|herods:3;ענבל|inbal:2;מלון המלך דוד|king david:4;רויאל ביץ׳|royal beach:2;אכסניות|hi hostels:1;אירביאנבי|airbnb:2` });



Q.push({ id: 'world-airport', q: 'שדה תעופה מפורסם',
  a: `נתב״ג|בן גוריון|ben gurion:25;הית׳רו|heathrow:12;JFK|ג׳יי אף קיי:12;שארל דה גול|charles de gaulle:8;סכיפהול|schiphol:6;פרנקפורט|frankfurt:6;דובאי|dxb:6;רמון|ramon airport:8;אילת|eilat airport:3;שדה דב|sde dov:4;חיפה|haifa airport:3;לוטון|luton:4;גטוויק|gatwick:3;איסטנבול|istanbul airport:4;אתונה|athens:3;לרנקה|larnaca:6;מינכן|munich:3;ציריך|zurich:3;LAX|אל איי איקס:4;או׳הר|o'hare:3;צ׳אנגי|changi:3;נריטה|narita:2;הנדה|haneda:1;פיומיצ׳ינו|fiumicino:2;מלפנסה|malpensa:2;ברג׳אס|barajas:2;אל פראט|el prat:1;בודפשט|budapest:1;וינה|vienna:1;אטטורק|ataturk:2;לה גוארדיה|laguardia:1;ניוארק|newark:2;מוסקבה שרמטייבו|sheremetyevo:1;בנגקוק סוברנבומי|suvarnabhumi:1;הרצליה|herzliya airport:1;עטרות|atarot:1` });



Q.push({ id: 'pet-name', q: 'שם נפוץ לכלב או לחתול',
  a: `רקס|rex:12;לוקי|loki:6;מקס|max:10;בל|bell:6;לאקי|lucky:8;ג׳וני|johnny:4;שוקו|shoko:8;טופי|toffee:6;מיצי|mitzi:10;בוני|bonnie:4;ריי|ray:3;באדי|buddy:5;לולה|lola:5;לוסי|lucy:5;שמש|shemesh:5;מוקה|mocha:4;בייגלה|beigele:4;פיצי|pitzi:4;צ׳ארלי|charlie:6;בונבון|bonbon:4;לילי|lily:4;ג׳ינג׳י|ginger:6;בוב|bob:3;סימבה|simba:6;נלה|nala:4;מרשמלו|marshmallow:3;שוקולד|chocolate:3;קוקי|cookie:4;פלאפי|fluffy:4;גאיה|gaia:3;מיקי|miki:3;טוטו|toto:3;טייגר|tiger:3;ריקי|ricky:2;פיפי|fifi:2;רוקי|rocky:4;בובי|bobby:3;שלגייה|shilgiya:2;קיטי|kitty:4;סנופי|snoopy:2;גרפילד|garfield:2;פוצי|pootzi:3;מישמש|mishmish:3;טייסון|tyson:2;ליבי|libi:2;נוגה|noga:2;זאוס|zeus:2;בלו|blue:2;מאיה|maya:2;קוקו|coco:4` });



Q.push({ id: 'nickname', q: 'כינוי חיבה (מותק, חמוד...)',
  a: `מותק|motek:20;חמוד|חמודה|cute:12;נשמה|neshama:12;אהוב|אהובה|love:10;בובה|buba:8;יקירי|yakiri:8;חיים שלי|my life:8;כפרה|kapara:8;מאמי|mami:10;בייבי|baby:8;חומד|chomed:4;יפה שלי|my beautiful:5;מלאך|angel:4;אוצר|treasure:6;ממי|memi:3;פוצי|pootzi:4;דובי|teddy:5;מתוק|sweet:6;חתול|חתולה|kitten:4;פרח|flower:2;נסיכה|princess:6;מלך|king:3;גבר|gever:2;אחי|bro:4;חביבי|habibi:5;ילד|kid:1;צדיק|tzadik:3;זהב|gold:2;שמש|sunshine:2;לב שלי|my heart:3;גוזל|chick:3` });



Q.push({ id: 'hello-language', q: 'איך אומרים ״שלום״ בשפה אחרת',
  a: `הלו|hello:20;היי|hi:8;בונז׳ור|bonjour:15;אולה|hola:15;צ׳או|ciao:12;מרחבא|אהלן|marhaba:10;נמסטה|namaste:8;קוניצ׳יווה|konnichiwa:10;גוטן טאג|guten tag:8;סלאם|salaam:8;זדרבסטבויטה|zdravstvuyte|פריבייט|privet:8;ני האו|ni hao:8;אלוהה|aloha:8;אנייונג|annyeong|annyeonghaseyo:5;יאסו|yassou|kalimera:5;אוי|oi:2;ג׳מבו|jambo:4;סאוואדי|sawasdee:3;הוי|hej:3;גוד מורגן|god morgen:2;סאלוט|salut:4;שין צ׳או|xin chao:2;זדרבו|zdravo:2;כיף חאלק|kif halak:2;מרהבה בטורקית|merhaba:4;גוטן מורגן|guten morgen:3;בון ז׳ורנו|buongiorno:4;בואנוס דיאס|buenos dias:4` });



Q.push({ id: 'office-software', q: 'תוכנה או אפליקציה לעבודה',
  a: `וורד|word:20;אקסל|excel:20;פאוורפוינט|powerpoint:15;אאוטלוק|outlook:10;זום|zoom:10;טימס|teams:8;גוגל דוקס|google docs:8;גוגל שיטס|google sheets:6;ג׳ימייל|gmail:6;סלאק|slack:6;פוטושופ|photoshop:8;אילוסטרייטור|illustrator:3;אקרובט|acrobat|pdf:4;קנבה|canva:5;נושן|notion:4;טרלו|trello:3;ג׳ירה|jira:4;מאנדיי|monday:5;סיילספורס|salesforce:3;SAP|סאפ:2;צ׳אט ג׳י פי טי|chatgpt:5;אופיס|office:5;וואן נוט|onenote:2;דרופבוקס|dropbox:3;גוגל דרייב|google drive:4;פיגמה|figma:3;אוטוקד|autocad:3;VS קוד|vs code:3;גיטהאב|github:2;שרפוינט|sharepoint:2;סקייפ|skype:3;וובקס|webex:1;אסנה|asana:2;פריורטי|priority:2;חשבשבת|hashavshevet:2;קלוד|claude:2;קופיילוט|copilot:2` });



Q.push({ id: 'operating-system', q: 'מערכת הפעלה',
  a: `ווינדוס|windows:30;אנדרואיד|android:20;iOS|איי או אס:15;מק|macos:15;לינוקס|linux:12;אובונטו|ubuntu:5;כרום OS|chrome os:3;דוס|dos|ms-dos:4;יוניקס|unix:3;iPadOS:1;watchOS:1;ווינדוס XP|windows xp:3;ווינדוס 11|windows 11:2;ווינדוס 10|windows 10:2;ווינדוס 7|windows 7:2;ווינדוס 95|windows 95:2;ווינדוס ויסטה|vista:1;דביאן|debian:2;פדורה|fedora:1;רד האט|red hat:2;סימביאן|symbian:2;בלקברי OS|blackberry:1;HarmonyOS|הרמוני:1;סולאריס|solaris:1;פרי BSD|freebsd:1;מינט|linux mint:1;ארץ׳|arch:1;קאלי|kali:1` });



Q.push({ id: 'file-type', q: 'סוג קובץ (סיומת)',
  a: `PDF|פי די אף:20;JPG|JPEG|ג׳פג:15;PNG|פי אן ג׳י:10;MP3|אם פי 3:12;MP4|אם פי 4:10;DOCX|DOC|וורד:10;XLSX|XLS|אקסל:8;TXT|טקסט:8;ZIP|זיפ:8;EXE|אקסה:6;GIF|גיף:8;HTML|אייץ׳ טי אם אל:5;CSV|סי אס וי:4;PPTX|PPT:5;RAR|ראר:3;WAV|וויב:3;AVI|איי וי איי:2;MOV|מוב:2;SVG:2;PSD:2;JSON|ג׳ייסון:3;XML:2;PY|פייתון:2;JS:2;CSS:1;APK:2;ISO:2;BMP:1;TIFF|TIF:1;HEIC:1;WEBP:1;MKV:2;FLAC:1;EPUB:1;DLL:1;BAT:1;SQL:1` });



Q.push({ id: 'watch-brand', q: 'מותג שעונים',
  a: `רולקס|rolex:25;קסיו|casio:15;סוואץ׳|swatch:10;אומגה|omega:10;טג הויאר|tag heuer:8;סייקו|seiko:8;אפל ווטש|apple watch:8;פוסיל|fossil:6;סיטיזן|citizen:6;טיסו|tissot:6;פטק פיליפ|patek philippe:4;ג׳י שוק|g-shock:5;ברייטלינג|breitling:4;אאודמר פיגה|audemars piguet:3;קרטייה|cartier:3;לונג׳ין|longines:3;הובלו|hublot:3;גארמין|garmin:5;טיימקס|timex:4;מייקל קורס|michael kors:3;גס|guess:3;דניאל וולינגטון|daniel wellington:3;סוויס ארמי|swiss army|victorinox:3;ראדו|rado:2;פאנראי|panerai:2;IWC:1;ריצ׳רד מיל|richard mille:2;סמסונג גלקסי ווטש|galaxy watch:2;פיטביט|fitbit:2;ארמני|armani:2` });



Q.push({ id: 'bag-type', q: 'סוג של תיק',
  a: `תרמיל|backpack:15;תיק צד|shoulder bag:10;מזוודה|suitcase:12;ארנק|wallet:8;תיק יד|handbag:10;פאוץ׳|פאוץ|pouch:6;קלאץ׳|clutch:6;תיק מחשב|laptop bag:6;תיק ספורט|gym bag:6;תיק בד|tote bag:6;פאני פאק|פאוץ׳ מותניים|fanny pack:6;קיטבג|kitbag:6;תיק טיולים:3;ילקוט|school bag:6;תיק איפור|makeup bag:3;תיק חוף|beach bag:3;תיק עור:2;תיק טרולי|trolley:4;מזוודה עלייה למטוס|carry-on:3;תיק מסמכים|briefcase:4;תיק החתלה|diaper bag:3;מנשא|carrier:1;תיק אוכל|lunch bag:2;סל קניות|shopping bag:3;תיק נסיעות|travel bag:2;צידנית|cooler bag:2;תיק כלים|tool bag:1;תיק תפילין:1;תיק אוכף|saddlebag:1` });



Q.push({ id: 'kids-activity', q: 'חוג לילדים',
  a: `כדורגל|football:15;כדורסל|basketball:12;בלט|ballet:12;שחייה|swimming:12;ג׳ודו|judo:10;קראטה|karate:8;התעמלות|gymnastics:8;מחול|dance:8;היפ הופ|hip hop:6;פסנתר|piano:8;גיטרה|guitar:6;תופים|drums:4;ציור|painting:6;קרמיקה|ceramics:4;תיאטרון|theater:6;שחמט|chess:6;רובוטיקה|robotics:6;תכנות|coding:4;טניס|tennis:5;רכיבה על סוסים|horse riding:3;טאקוונדו|taekwondo:4;קפוארה|capoeira:3;אקרובטיקה|acrobatics:3;צופים|scouts:4;מדעים|science:3;קוסמות|magic:2;בישול|cooking:3;יוגה|yoga:2;כדורעף|volleyball:3;מקהלה|choir:3;שירה|singing:3;אנגלית|english:3;צילום|photography:2;כינור|violin:3;חליל|flute:2;התעמלות אמנותית|rhythmic gymnastics:3;החלקה על הקרח|skating:2;טיפוס|climbing:3;קרב מגע|krav maga:3;סייף|fencing:2;גלישה|surfing:2;שייט|sailing:1` });



Q.push({ id: 'il-army-base', q: 'בסיס צבאי מוכר בישראל',
  a: `בקו״ם|בקום|bakum:15;תל השומר|tel hashomer:12;צריפין|tzrifin:10;הקריה|kirya:12;בה״ד 1|בהד 1:8;מחנה 80|מחנה שמונים:5;סיירים|sayarim:2;נבטים|nevatim:5;רמת דוד|ramat david:6;חצרים|hatzerim:6;תל נוף|tel nof:6;פלמחים|palmachim:5;חצור|hatzor:4;רמון|ramon:4;עובדה|ovda:3;שבטה|shivta:4;צאלים|tzeelim:5;אליקים|elyakim:4;שדה תימן|sde teiman:4;עיר הבה״דים|ir habahadim:5;גלילות|glilot:5;מחנה רבין|rabin base:3;נחשונים|nachshonim:3;זיקים|zikim:4;מחנה עופר|ofer:2;לטרון|latrun:4;בסיס חיל הים|haifa naval:3;עתלית|atlit:3;בית ליד|beit lid:3;שדה דב|sde dov:2;אדם|bsis adam:2;מחנה פילון|filon:2` });



Q.push({ id: 'official-document', q: 'מסמך רשמי',
  a: `תעודת זהות|ת״ז|id:20;דרכון|passport:18;רישיון נהיגה|driver's license:15;תעודת לידה|birth certificate:10;תעודת בגרות|bagrut:8;תעודת נישואין|marriage certificate:6;תלוש משכורת|pay slip:5;חוזה|contract:6;צוואה|will:5;ייפוי כוח|power of attorney:4;תעודת יושר|police clearance:4;רישיון רכב|vehicle license:4;טאבו|נסח טאבו|tabu:4;תעודת פטירה|death certificate:4;אשרה|ויזה|visa:6;קבלה|receipt:4;חשבונית|invoice:5;אישור מחלה|sick note:4;תעודה צבאית|military id:3;תעודת חוגר|hoger:3;כתובה|ketubah:3;תעודת גירושין|גט:2;תעודת סטודנט|student id:2;דיפלומה|diploma:3;תעודת הסמכה|certificate:2;אישור תושבות:2;טופס 106|106:3;שטר|deed:1;צ׳ק|check:2;ביטוח|insurance policy:2;מרשם|prescription:3;תעודת עולה|olim certificate:2;לייסה פסה|laissez passer:2` });



Q.push({ id: 'credit-card', q: 'כרטיס אשראי או חברת אשראי',
  a: `ויזה|visa:25;מאסטרקארד|mastercard:20;אמריקן אקספרס|אמקס|amex:12;ישראכרט|isracard:15;לאומי קארד|max|מקס:10;כאל|cal:10;דיינרס|diners:8;פייפאל|paypal:4;ביט|bit:4;אפל פיי|apple pay:3;גוגל פיי|google pay:2;פייבוקס|paybox:2;דיסקבר|discover:2;יוניון פיי|unionpay:1;JCB:1;כרטיס דביט|debit:2;כרטיס נטען|prepaid:2` });



Q.push({ id: 'symptom', q: 'תסמין של מחלה',
  a: `חום|fever:20;שיעול|cough:18;כאב ראש|headache:15;נזלת|runny nose:12;כאב גרון|sore throat:12;בחילה|nausea:10;הקאה|vomiting:8;שלשול|diarrhea:8;עייפות|fatigue:8;סחרחורת|dizziness:6;כאב בטן|stomachache:8;פריחה|rash:6;צמרמורת|chills:5;עיטוש|sneezing:6;קוצר נשימה|shortness of breath:5;כאבי שרירים|muscle pain:4;גירוד|itching:5;כאב|pain:3;נפיחות|swelling:3;אובדן טעם וריח|loss of taste:3;דופק מהיר|palpitations:2;הזעה|sweating:3;חולשה|weakness:4;אדמומיות|redness:2;כאב אוזניים|earache:3;כאב שיניים|toothache:2;בלבול|confusion:1;עצירות|constipation:2;צרבת|heartburn:2;חוסר תיאבון|loss of appetite:3;כאב חזה|chest pain:2;טשטוש ראייה|blurred vision:1;דימום|bleeding:1;נדודי שינה|insomnia:2;כאב גב|back pain:2;סתימה באף|congestion:3;צרידות|hoarseness:2` });



Q.push({ id: 'first-aid-item', q: 'פריט בערכת עזרה ראשונה',
  a: `פלסטר|plaster|band-aid:20;תחבושת|bandage:15;גזה|gauze:12;אקמול|paracetamol:8;יוד|polydine|פולידין:8;מספריים|scissors:6;פינצטה|tweezers:6;כפפות|gloves:6;מדחום|thermometer:8;משחה|ointment:5;אלכוהול|alcohol:5;מי חמצן|hydrogen peroxide:4;צמר גפן|cotton:5;חוסם עורקים|tourniquet:5;סד|splint:4;תחבושת אלסטית|elastic bandage:4;משולש|triangular bandage:3;שקית קרח|ice pack:4;מגבונים|wipes:3;אנטיהיסטמין|antihistamine:2;אפיפן|epipen:3;מסכת החייאה|cpr mask:2;שמיכה תרמית|space blanket:2;סיכות ביטחון|safety pins:2;תחבושת אישית|israeli bandage:3;מי מלח|saline:2;פנס|flashlight:1;מסכה|mask:2;משחה לכוויות|burn cream:3;סטריפס|steri-strips:1` });



Q.push({ id: 'diet-type', q: 'סוג של דיאטה או שיטת תזונה',
  a: `טבעונות|vegan:20;צמחונות|vegetarian:18;קטוגנית|קיטו|keto:15;פליאו|paleo:8;ים תיכונית|mediterranean:8;צום לסירוגין|intermittent fasting:8;דיאטה דלת פחמימות|low carb:8;ללא גלוטן|gluten free:6;דיאטת אטקינס|atkins:5;שומרי משקל|weight watchers:5;דיאטה דלת שומן|low fat:4;רו פוד|raw food:3;פסקטריאן|pescatarian:3;דיאטת מיצים|juice cleanse:3;צום|fasting:3;דאש|dash:2;דיאטה נוזלית:2;דיאטת חלבונים|high protein:3;דיאטת דוקאן|dukan:3;ספירת קלוריות|calorie counting:3;פלקסיטריאן|flexitarian:2;FODMAP|פודמאפ:2;מקרוביוטיקה|macrobiotic:1;זון|zone:1;סאות׳ ביץ׳|south beach:1;ניקוי רעלים|detox:2` });



Q.push({ id: 'playground-item', q: 'מתקן בגן שעשועים',
  a: `נדנדה|swing:20;מגלשה|slide:20;ארגז חול|sandbox:12;קרוסלה|merry-go-round:8;מתקן טיפוס|climbing frame:8;סולם|ladder:5;נדנדת שתיים|נדנדת קרש|seesaw:10;סולם קופים|monkey bars:6;רשת טיפוס|climbing net:5;קפיץ|spring rider:5;גשר|bridge:4;מנהרה|tunnel:4;אומגה|zipline:5;טרמפולינה|trampoline:4;בית עץ|treehouse:2;מתקני כושר|fitness equipment:3;ספסל|bench:3;ברזייה|water fountain:3;צל|shade:2;מזרקה|fountain:2;נדנדת קן|nest swing:3;עמוד כבאים|fire pole:2;קיר טיפוס|climbing wall:3;מגלשה מתפתלת|spiral slide:2;דשא|grass:1` });



Q.push({ id: 'craft-supply', q: 'חומר או כלי ליצירה',
  a: `דבק|glue:15;מספריים|scissors:15;נייר|paper:10;צבעים|paints:12;מכחול|brush:10;בריסטול|poster board:6;פלסטלינה|plasticine:8;צמר|yarn:5;חרוזים|beads:6;נצנצים|glitter:8;בצק משחק|play-doh:6;קרטון|cardboard:6;טושים|markers:6;עפרונות צבעוניים|colored pencils:6;גואש|gouache:3;צבעי מים|watercolors:5;צבעי אקריליק|acrylic:3;בד|fabric:3;חוט|thread:3;מחט|needle:3;אקדח דבק חם|glue gun:5;סלוטייפ|tape:5;נייר קרפ|crepe paper:3;נייר צבעוני|colored paper:5;מקלות ארטיק|popsicle sticks:4;פונפונים|pompoms:3;עיניים זזות|googly eyes:4;חימר|clay:4;גליל נייר טואלט|toilet roll:3;סרטים|ribbons:3;כפתורים|buttons:2;לבד|felt:3;קלקר|styrofoam:2;גיר|chalk:2;מדבקות|stickers:3;חותמות|stamps:2;עיתונים|newspaper:2` });



Q.push({ id: 'winter-thing', q: 'משהו שמזכיר חורף',
  a: `גשם|rain:20;מטרייה|umbrella:15;מעיל|coat:15;שלג|snow:12;קור|cold:10;סחלב|sahlab:8;מרק|soup:8;צעיף|scarf:8;כפפות|gloves:6;כובע גרב|beanie:6;תנור|heater:8;שמיכה|blanket:6;מגפיים|boots:6;שוקו חם|hot chocolate:6;שלולית|puddle:5;ברקים|lightning:4;רעמים|thunder:4;קרח|ice:4;סוודר|sweater:6;פוך|down jacket:5;איש שלג|snowman:5;חנוכה|hanukkah:5;סופגניות|sufganiyot:4;חרמון|hermon:4;מעיל גשם|raincoat:4;ערפל|fog:3;רוח|wind:3;צינון:4;שפעת|flu:4;חימום|heating:3;אח|fireplace:3;סקי|skiing:4;גרביים חמות|warm socks:2;תה|tea:3;קלמנטינות|clementines:2;תפוזים|oranges:2;כלניות|anemones:1;חג המולד|christmas:2;קומקום|kettle:2;סופה|storm:3` });



Q.push({ id: 'summer-thing', q: 'משהו שמזכיר קיץ',
  a: `ים|sea:20;שמש|sun:15;גלידה|ice cream:15;חופש|vacation:12;בריכה|pool:12;אבטיח|watermelon:12;חום|heat:10;בגד ים|swimsuit:8;קרם הגנה|sunscreen:8;מזגן|air conditioner:8;ארטיק|popsicle:8;משקפי שמש|sunglasses:6;כפכפים|flip flops:6;מטקות|matkot:6;קייטנה|day camp:6;מאוורר|fan:5;שמשייה|umbrella:4;לימונדה|lemonade:4;יתושים|mosquitoes:4;מסיבה|party:3;טיול|trip:4;קמפינג|camping:3;פסטיבל|festival:2;זיעה|sweat:4;ברד|granita:3;חוף|beach:6;גלישה|surfing:3;מים קרים|cold water:2;שרב|heatwave:4;חולצה קצרה|t-shirt:3;מכנסיים קצרים|shorts:3;סנדלים|sandals:3;צל|shade:2;מנגל|barbecue:4;אוגוסט|august:2;יולי|july:2;חופש גדול|summer vacation:6;בקבוק מים:2;מלון|melon:2;ענבים|grapes:2;אפרסקים|peaches:2;תירס|corn:2;שיזוף|tan:3` });
