// Question pool x2 (Tom, 2 Dec 2026), batch 3: animals, nature and science. Format: see q-people.js.
var Q = window.Q || (window.Q = []);

Q.push({ id: 'monkey-ape', q: 'סוג של קוף',
  a: `גורילה|gorilla:20;שימפנזה|chimpanzee:20;אורנגאוטן|orangutan:12;בבון|baboon:10;מקוק|macaque:4;קוף עכביש|spider monkey:4;קפוצ׳ין|capuchin:4;גיבון|gibbon:5;מנדריל|mandrill:4;בונובו|bonobo:3;למור|lemur:4;מרמוסט|marmoset:2;קוף שאגן|howler monkey:2;קוף חוטם|proboscis monkey:1;קוף סנאי|squirrel monkey:2;טמרין|tamarin:1;קולובוס|colobus:1;ורווט|vervet:1;קוף יפני|snow monkey:2;רזוס|rhesus:2;גלגו|bushbaby:0.5;טרסיר|tarsier:1` });



Q.push({ id: 'snake-type', q: 'סוג של נחש',
  a: `קוברה|cobra:20;פיתון|python:18;אנקונדה|anaconda:15;צפע|צפע ארץ ישראלי|viper:12;ממבה|ממבה שחורה|black mamba:10;בואה|boa:6;רעשן|rattlesnake:8;שחור זנב:3;עין חתול:1;זעמן|whip snake:2;אפעה|saw-scaled viper:3;נחש מים:2;נחש תירס|corn snake:2;טייפן|taipan:2;נחש קורל|coral snake:2;מלך הנחשים|king cobra:3;עכן:1;שפיפון:2;נחש ים|sea snake:2;צפעון:1;קרקש|krait:1;בומסלנג|boomslang:1;נחש חלב|milk snake:1;פתן:1` });



Q.push({ id: 'rodent', q: 'מכרסם',
  a: `עכבר|mouse:20;חולדה|rat:15;סנאי|squirrel:12;אוגר|hamster:12;שרקן|guinea pig:8;בונה|beaver:8;דורבן|porcupine:6;גרביל|gerbil:4;צ׳ינצ׳ילה|chinchilla:4;מרמיטה|marmot:3;קפיברה|capybara:5;סנאי ערבות|prairie dog:2;חולד|mole rat:1;למינג|lemming:2;נוטריה|nutria:2;מושק|muskrat:1;דגו|degu:1;יערון|dormouse:1;ירבוע|jerboa:1;קוצן|spiny mouse:1;פסמון|sand rat:1;צ׳יפמאנק|chipmunk:3` });



Q.push({ id: 'endangered-animal', q: 'חיה בסכנת הכחדה',
  a: `פנדה|panda:15;נמר בנגלי|נמר|tiger:12;קרנף|rhinoceros:12;גורילה|gorilla:10;אורנגאוטן|orangutan:8;פיל|elephant:8;לווייתן כחול|blue whale:5;דוב קוטב|polar bear:8;צב ים|sea turtle:6;נמר שלג|snow leopard:4;צ׳יטה|cheetah:4;נמר ערבות|leopard:3;אקסולוטל|axolotl:2;ואקיטה|vaquita:2;קאקאפו|kakapo:1;פנגולין|pangolin:3;קונדור|condor:2;כריש לווייתן|whale shark:2;שימפנזה|chimpanzee:3;בונובו|bonobo:1;למור|lemur:2;דוגונג|dugong:1;פרת ים|manatee:2;נשר|griffon vulture:2;בז אדום:1;צבי ישראלי:1;חתול חול:1;פנדה אדומה|red panda:2;כוח קומודו|komodo:1;דבורים|bees:2;גמל דו דבשתי|bactrian camel:1;סייגה|saiga:0.5` });



Q.push({ id: 'nocturnal-animal', q: 'חיה פעילה בלילה',
  a: `ינשוף|owl:25;עטלף|bat:20;קיפוד|hedgehog:8;דורבן|porcupine:5;שועל|fox:6;תן|jackal:5;צבוע|hyena:5;גחלילית|firefly:4;עש|moth:4;יתוש|mosquito:4;ג׳וק|cockroach:4;חתול|cat:4;גקו|שממית|gecko:4;רקון|raccoon:3;אופוסום|opossum:2;זאב|wolf:3;גירית|badger:2;לורי|loris:1;טרסיר|tarsier:1;אוכל נמלים|aardvark:2;קיווי|kiwi:1;עכבר|mouse:3;חולדה|rat:2;גלגו|bushbaby:1;תנשמת|barn owl:2;צרצר|cricket:2;עקרב|scorpion:2` });



Q.push({ id: 'animal-sound', q: 'קול שחיה משמיעה (נביחה, ציוץ...)',
  a: `נביחה|נובח|bark:20;מיאו|יללה של חתול|meow:15;געייה|moo:12;ציוץ|tweet:10;שאגה|roar:10;צהלה|neigh:8;קרקור|קרקור של צפרדע|croak:8;קריאת תרנגול|קוקוריקו:8;זמזום|buzz:8;שריקה|hiss|לחישה:6;נעירה|bray:5;נהימה|growl:5;יללה|howl:6;גרגור|purr:5;פעייה|baa:6;קרקור של עורב|caw:3;חריקה:2;צריחה|screech:3;צפצוף|squeak:4;נקישה|קרקוש:1;שירה|song:2;צקצוק:1;נחרה|snort:2;קוקו:2;צרצור|chirp:4;רטינה:2;חרחור:1` });



Q.push({ id: 'baby-animal', q: 'שם של גור של חיה (עגל, סייח...)',
  a: `גור|puppy:20;עגל|calf:15;סייח|foal:10;טלה|lamb:12;גדי|kid:10;אפרוח|chick:12;גוזל|fledgling:8;ראשן|tadpole:6;זחל|larva|caterpillar:6;כלבלב:5;חתלתול|kitten:8;ברווזון|duckling:5;עופר|fawn:5;עיר|young donkey:2;בכר|young camel:2;חזרזיר|piglet:5;אווזון:1;שפנון:1;ארנבון|bunny:3;דובון|cub:3;כפיר|young lion:4;ולד:1` });



Q.push({ id: 'australia-animal', q: 'חיה שחיה באוסטרליה',
  a: `קנגורו|kangaroo:30;קואלה|koala:25;ברווזן|platypus:10;אמו|emu:8;ומבט|wombat:6;דינגו|dingo:6;שד טסמני|tasmanian devil:6;קיפודן|echidna:5;וולבי|wallaby:5;קוקבורה|kookaburra:3;קזואר|cassowary:3;קרוקודיל|crocodile:4;כריש לבן|great white:2;טייפן|taipan:2;קוקה|quokka:3;פוסום|possum:3;דרקון מזוקן|bearded dragon:2;קקדו|cockatoo:3;תוכי:2;גלאה|galah:1;סנאי מעופף|sugar glider:2;נמבט|numbat:1;ביליבי|bilby:1;מדוזה קופסה|box jellyfish:1` });



Q.push({ id: 'arctic-animal', q: 'חיה שחיה בקוטב או בקור',
  a: `דוב קוטב|polar bear:25;פינגווין|penguin:25;כלב ים|seal:12;ניבתן|walrus:10;שועל ארקטי|arctic fox:6;אייל צפוני|reindeer|caribou:8;זאב ארקטי|arctic wolf:4;ארנבת ארקטית|arctic hare:3;ינשוף שלג|snowy owl:3;נרוול|narwhal:4;בלוגה|beluga:3;אורקה|orca:3;פינגווין קיסרי|emperor penguin:3;שור מושק|musk ox:3;למינג|lemming:2;נמר שלג|snow leopard:2;יאק|yak:2;כלב האסקי|husky:2;ממותה|mammoth:1;פאפין|puffin:2;סמור|ermine:1` });



Q.push({ id: 'desert-animal', q: 'חיה שחיה במדבר',
  a: `גמל|camel:25;עקרב|scorpion:12;נחש|snake:8;לטאה|lizard:6;יעל|ibex:10;צבי|gazelle:8;שועל פנק|פנק|fennec:6;חרדון|agama:4;צפע|viper:4;ראם|oryx:4;יען|ostrich:4;נשר|vulture:3;חיפושית|beetle:2;שפן סלע|hyrax:3;צבוע|hyena:3;קרקל|caracal:2;ירבוע|jerboa:2;פסמון|sand rat:2;חרדון צב|uromastyx:2;כוח|monitor lizard:2;רואדרנר|roadrunner:1;מפלצת הגילה|gila monster:1;מירקט|meerkat:2;קויוטי|coyote:2;חתול חולות|sand cat:2;צב מדבר:1;ארבה|locust:2` });



Q.push({ id: 'jungle-animal', q: 'חיה שחיה בג׳ונגל או ביער גשם',
  a: `קוף|monkey:15;נמר|tiger:12;יגואר|jaguar:10;תוכי|parrot:10;טוקן|toucan:6;עצלן|sloth:8;גורילה|gorilla:8;אורנגאוטן|orangutan:6;נחש|snake:5;אנקונדה|anaconda:5;צפרדע|frog:5;צפרדע חץ רעל|poison dart frog:3;פיל|elephant:4;פנתר|panther:5;תנין|crocodile:3;קמליאון|זיקית|chameleon:4;לטאה:2;קפיברה|capybara:3;טפיר|tapir:3;ארה|מקאו|macaw:4;עכביש|tarantula:3;פרפר|butterfly:2;נמלים|ants:2;שימפנזה|chimpanzee:4;אוקאפי|okapi:1;נמלתן|anteater:2;קוטי|coati:1;פירנה|piranha:2;איגואנה|iguana:2;למור|lemur:2` });



Q.push({ id: 'poisonous-animal', q: 'חיה ארסית או רעילה',
  a: `נחש|snake:15;עקרב|scorpion:15;צפע|viper:10;קוברה|cobra:10;עכביש|spider:8;אלמנה שחורה|black widow:8;טרנטולה|tarantula:4;מדוזה|jellyfish:8;צפרדע חץ רעל|poison dart frog:5;דג פוגו|pufferfish:5;תמנון כחול טבעות|blue-ringed octopus:3;ממבה|mamba:4;דבורה|bee:4;צרעה|wasp:5;נמלת אש|fire ant:3;מרבה רגליים|centipede:3;דג אבן|stonefish:2;טריגון|stingray:2;ברווזן|platypus:1;מפלצת הגילה|gila monster:1;קונוס|cone snail:1;שושנת ים|sea anemone:1;עקרב צהוב:2;טייפן|taipan:2;נחש ים|sea snake:1;סלמנדרה|salamander:1;קרפדה|toad:2;עכביש נזיר|brown recluse:1` });



Q.push({ id: 'bird-of-prey', q: 'עוף דורס',
  a: `נשר|vulture|griffon:20;עיט|eagle:20;בז|falcon:15;נץ|hawk:12;ינשוף|owl:12;דיה|kite:5;עקב|buzzard:4;עיט זהוב|golden eagle:4;עיט לבן ראש|bald eagle:4;קונדור|condor:5;שלך|osprey:2;בז נודד|peregrine:3;בז אדום|lesser kestrel:2;זרון|harrier:1;תנשמת|barn owl:3;אוח|eagle owl:2;כוס|little owl:1;שעיר|long-eared owl:0.5;רחם|egyptian vulture:1;פרס|bearded vulture|lammergeier:1;עוף המזכיר|secretary bird:1;קרקרה|caracara:0.5;הרפיה|harpy eagle:1` });



Q.push({ id: 'physics-term', q: 'מושג בפיזיקה',
  a: `כוח הכבידה|כבידה|gravity:20;תאוצה|acceleration:10;מהירות|velocity|speed:10;אנרגיה|energy:12;מסה|mass:10;כוח|force:8;תנע|momentum:6;חיכוך|friction:6;אטום|atom:6;אלקטרון|electron:6;פרוטון|proton:4;נויטרון|neutron:4;תורת היחסות|relativity:6;קוונטים|מכניקת הקוונטים|quantum:5;אור|light:4;גל|wave:4;תדר|frequency:4;מגנטיות|magnetism:4;חשמל|electricity:4;זרם|current:3;מתח|voltage:3;התנגדות|resistance:2;לחץ|pressure:3;טמפרטורה|temperature:3;חום|heat:2;אנטרופיה|entropy:2;כוח צנטריפוגלי|centrifugal:2;תנועה|motion:2;חוקי ניוטון|newton:3;E=mc2|אי שווה אם סי בריבוע:2;חור שחור|black hole:3;המפץ הגדול|big bang:2;פוטון|photon:2;קוורק|quark:1;בוזון היגס|higgs:1;רדיואקטיביות|radioactivity:2;ביקוע|fission:1;היתוך|fusion:1;צפיפות|density:2;ציפה|buoyancy:1;עבודה|work:1;הספק|power:1;מנוף|lever:1;אינרציה|inertia:2;שבירת אור|refraction:1;החזרה|reflection:1;תהודה|resonance:1;חומר אפל|dark matter:1` });



Q.push({ id: 'chemistry-term', q: 'מושג בכימיה',
  a: `אטום|atom:15;מולקולה|molecule:12;יסוד|element:8;תרכובת|compound:6;חומצה|acid:10;בסיס|base:6;pH|פי אייץ׳|ph:6;תגובה כימית|reaction:6;הטבלה המחזורית|periodic table:8;אלקטרון|electron:5;יון|ion:5;קשר כימי|bond:4;קשר קוולנטי|covalent:2;קשר יוני|ionic:2;זרז|catalyst:3;חמצון|oxidation:4;חיזור|reduction:2;מול|mole:3;תמיסה|solution:4;ממס|solvent:2;מומס|solute:1;ריכוז|concentration:2;איזוטופ|isotope:2;פולימר|polymer:2;אורגני|organic:2;פחמימן|hydrocarbon:2;אלכוהול|alcohol:1;אסטר|ester:0.5;נוסחה כימית|formula:3;H2O|מים:3;אנרגיית שפעול:0.5;מצב צבירה|state of matter:3;אידוי|evaporation:2;התעבות|condensation:2;שיקוע|precipitate:1;טיטרציה|titration:1;ערכיות|valence:1;אלקטרוליזה|electrolysis:1;גז אציל|noble gas:1;מתכת|metal:1;מעבדה|lab:1` });



Q.push({ id: 'biology-term', q: 'מושג בביולוגיה',
  a: `תא|cell:15;DNA|די אן איי|דנ״א:15;גן|gene:10;אבולוציה|evolution:8;פוטוסינתזה|photosynthesis:8;חלבון|protein:5;כרומוזום|chromosome:6;גרעין התא|nucleus:5;מיטוכונדריה|mitochondria:6;חיידק|bacteria:6;וירוס|virus:6;אנזים|enzyme:4;הורמון|hormone:4;תורשה|heredity:4;מוטציה|mutation:4;ברירה טבעית|natural selection:4;מערכת חיסון|immune system:4;נוגדן|antibody:3;RNA|אר אן איי:3;מיטוזה|mitosis:3;מיוזה|meiosis:2;ממברנה|קרום התא|membrane:2;רקמה|tissue:2;איבר|organ:1;אורגניזם|organism:2;מערכת אקולוגית|ecosystem:3;שרשרת מזון|food chain:3;כלורופיל|chlorophyll:2;נשימה תאית|respiration:2;תא גזע|stem cell:2;ריבוזום|ribosome:1;עובר|embryo:1;הפריה|fertilization:2;מין|species:2;מטבוליזם|metabolism:2;הומאוסטזיס|homeostasis:1;סימביוזה|symbiosis:1;טפיל|parasite:1;פרוקריוט:0.5;אאוקריוט:0.5` });



Q.push({ id: 'constellation', q: 'קבוצת כוכבים או כוכב מפורסם בשמיים',
  a: `העגלה הגדולה|העגלה|big dipper:20;אוריון|orion:15;כוכב הצפון|polaris:12;הדובה הגדולה|ursa major:6;הדובה הקטנה|ursa minor:4;קסיופאה|cassiopeia:4;צלב הדרום|southern cross:4;שביל החלב|milky way:6;סיריוס|sirius:5;בטלגז|betelgeuse:3;כימה|pleiades:4;וגה|vega:2;אלפא קנטאורי|alpha centauri:2;ריגל|rigel:1;ארקטורוס|arcturus:1;אנטארס|antares:1;אנדרומדה|andromeda:3;פגסוס|pegasus:2;דרקו|draco:1;ליירה|lyra:1;ציגנוס|הברבור|cygnus:1;השמש|sun:3;מזל עקרב|scorpius:2;מזל אריה|leo:2;מזל תאומים|gemini:2;חגורת אוריון:2;אלדברן|aldebaran:1;קנופוס|canopus:1;פרוקיון|procyon:0.5;דנב|deneb:0.5;אלטאיר|altair:0.5` });



Q.push({ id: 'space-moon', q: 'ירח במערכת השמש',
  a: `הירח|moon:25;פובוס|phobos:8;דימוס|deimos:6;אירופה|europa:8;גנימד|ganymede:6;איו|io:6;קליסטו|callisto:5;טיטאן|titan:8;אנקלדוס|enceladus:4;טריטון|triton:4;כרון|charon:4;מימאס|mimas:2;ריאה|rhea:1;יאפטוס|iapetus:1;דיונה|dione:1;תטיס|tethys:1;מירנדה|miranda:2;טיטניה|titania:1;אוברון|oberon:1;אריאל|ariel:1;אומבריאל|umbriel:0.5;פרוטאוס|proteus:0.5;נרייד|nereid:0.5;הייפריון|hyperion:0.5;אמלתאה|amalthea:0.5` });



Q.push({ id: 'spacecraft', q: 'חללית, טלסקופ חלל או משימת חלל',
  a: `אפולו 11|אפולו|apollo:20;ספוטניק|sputnik:10;ג׳יימס ווב|webb:8;האבל|hubble:10;ויאג׳ר|voyager:8;תחנת החלל הבינלאומית|iss|תחנת החלל:10;קולומביה|columbia:8;צ׳לנג׳ר|challenger:5;מעבורת החלל|space shuttle:6;בראשית|beresheet:8;קיוריוסיטי|curiosity:4;פרסוורנס|perseverance:4;ספיריט|spirit:2;אופורטיוניטי|opportunity:2;ניו הורייזנס|new horizons:2;קאסיני|cassini:2;ג׳ונו|juno:1;רוזטה|rosetta:1;ארטמיס|artemis:4;סויוז|soyuz:3;וסטוק|vostok:2;מיר|mir:3;דרגון|crew dragon:3;סטארשיפ|starship:3;פלקון|falcon:2;גלילאו|galileo:1;קפלר|kepler:2;פיוניר|pioneer:1;ויקינג|viking:1;אינג׳נואיטי|ingenuity:2;אופק|ofek:3;עמוס|amos:2;צ׳נדריאן|chandrayaan:1;טיאנגונג|tiangong:1;לונה|luna:1` });



Q.push({ id: 'astronaut', q: 'אסטרונאוט או קוסמונאוט',
  a: `ניל ארמסטרונג|ארמסטרונג|armstrong:25;יורי גגארין|גגארין|gagarin:20;אילן רמון|ramon:20;באז אולדרין|aldrin:12;איתן סטיבה|stibbe:10;ולנטינה טרשקובה|tereshkova:4;מייקל קולינס|collins:3;ג׳ון גלן|glenn:3;סאלי רייד|sally ride:3;כריס הדפילד|hadfield:2;אלן שפרד|shepard:2;קריסטה מקוליף|mcauliffe:2;קלפנה צ׳אולה|chawla:2;ג׳ים לאבל|lovell:2;יוג׳ין סרנן|cernan:1;סקוט קלי|scott kelly:1;מארק קלי|mark kelly:1;פגי ויטסון|whitson:1;תומאס פסקה|pesquet:1;מאי ג׳מיסון|jemison:1;אלכסיי לאונוב|leonov:1;ויליאם שאטנר|shatner:0.5;ג׳ון יאנג|john young:0.5;פיט קונרד|conrad:0.5` });



Q.push({ id: 'computer-term', q: 'מושג מעולם המחשבים',
  a: `תוכנה|software:12;חומרה|hardware:10;מעבד|cpu|processor:10;זיכרון|memory|ram:10;קובץ|file:8;תיקייה|folder:6;אינטרנט|internet:8;דפדפן|browser:6;וירוס|virus:6;סיסמה|password:6;אלגוריתם|algorithm:6;באג|bug:6;קוד|code:6;אפליקציה|app:5;ענן|cloud:5;שרת|server:5;מסד נתונים|database:5;רשת|network:4;פיקסל|pixel:4;בייט|byte:4;ביט|bit:3;מערכת הפעלה|operating system:4;עכבר|mouse:3;מקלדת|keyboard:3;הורדה|download:3;העלאה|upload:2;גיבוי|backup:3;האקר|hacker:4;פריצה|hack:2;סייבר|cyber:3;בינה מלאכותית|ai:4;מנוע חיפוש|search engine:2;אתר|website:2;כתובת IP|ip:3;wifi|ויי פיי|וויפי:4;בלוטות׳|bluetooth:2;usb|יו אס בי:2;עדכון|update:2;התקנה|install:2;קורס|crash:2;פורמט|format:1;צילום מסך|screenshot:2;קוקי|cookie:2;ספאם|spam:2;פישינג|phishing:2;הצפנה|encryption:2;API|איי פי איי:2;פיירוול|firewall:2` });



Q.push({ id: 'ai-term', q: 'מושג מעולם הבינה המלאכותית',
  a: `בינה מלאכותית|ai:15;למידת מכונה|machine learning:12;רשת נוירונים|neural network:10;צ׳אטבוט|chatbot:8;ChatGPT|צ׳אט ג׳י פי טי:10;מודל שפה|llm:8;למידה עמוקה|deep learning:8;פרומפט|prompt:8;אלגוריתם|algorithm:5;נתונים|data:5;אימון|training:4;טרנספורמר|transformer:3;הזיה|hallucination:3;טוקן|token:3;GPU|כרטיס מסך:3;Claude|קלוד:3;Gemini|ג׳מיני:3;סוכן|agent:3;רובוט|robot:3;ראייה ממוחשבת|computer vision:2;עיבוד שפה טבעית|nlp:2;דיפ פייק|deepfake:3;בינה מלאכותית יוצרת|generative ai:3;פרמטרים|parameters:2;מבחן טיורינג|turing test:2;Midjourney|מידג׳רני:2;OpenAI|אופן איי איי:2;אנתרופיק|anthropic:2;כוונון|fine tuning:1;embedding|הטמעה:1;למידה מחוזקת|reinforcement learning:1;AGI|בינה כללית:1;Copilot|קופיילוט:1;Siri|סירי:1;אלקסה|alexa:1` });



Q.push({ id: 'vitamin-mineral', q: 'ויטמין או מינרל בתזונה',
  a: `ויטמין C|ויטמין סי:20;ויטמין D|ויטמין די:15;ברזל|iron:15;סידן|calcium:15;ויטמין B12|בי 12:12;ויטמין A|ויטמין איי:8;ויטמין E|ויטמין אי:6;ויטמין K|ויטמין קיי:4;אבץ|zinc:6;מגנזיום|magnesium:6;אשלגן|potassium:4;נתרן|sodium:3;חומצה פולית|folic acid:4;אומגה 3|omega 3:5;יוד|iodine:3;זרחן|phosphorus:2;סלניום|selenium:2;ויטמין B|ויטמין בי:4;B6|בי 6:2;ביוטין|biotin:2;נחושת|copper:1;כרום|chromium:1;מנגן|manganese:1;תיאמין|b1:1;ריבופלבין|b2:1;ניאצין|b3:1;פלואור|fluoride:1;כולין|choline:0.5` });



Q.push({ id: 'medicine', q: 'תרופה מוכרת (שם או סוג)',
  a: `אקמול|acamol|פרצטמול|paracetamol:25;אדוויל|advil|איבופרופן|ibuprofen:15;אספירין|aspirin:12;נורופן|nurofen:8;אנטיביוטיקה|antibiotics:8;אמוקסיצילין|amoxicillin:5;אופטלגין|optalgin:8;פניצילין|penicillin:5;אנטיהיסטמין|antihistamine:3;טלפסט|telfast:3;זירטק|zyrtec:2;ויטמינים:1;אינסולין|insulin:5;ונטולין|ventolin:3;סטרואידים|steroids:2;קורטיזון|cortisone:3;ריטלין|ritalin:4;פרוזק|prozac:3;ויאגרה|viagra:3;גלולות|גלולה|pill:3;מורפיום|morphine:2;אומפרדזול|לוסק|omeprazole:2;נוגדי חומצה:1;סירופ שיעול|cough syrup:2;טיפות אף:2;משחה|ointment:1;חיסון|vaccine:2;ליתיום|lithium:1;מטפורמין|metformin:1;סטטינים|statins:1;ליפיטור|lipitor:1;קומדין|coumadin:1;תמיפלו|tamiflu:1;זיתרומקס|azithromycin:1;קנאביס רפואי|cannabis:2` });



Q.push({ id: 'measuring-instrument', q: 'מכשיר מדידה',
  a: `מדחום|thermometer:20;סרגל|ruler:15;שעון|clock:10;משקל|scale:12;מטר|סרט מדידה|tape measure:8;מד לחץ דם|blood pressure monitor:5;ברומטר|barometer:4;מד מהירות|speedometer:6;מצפן|compass:4;מד גובה|altimeter:2;מד גשם|rain gauge:2;מד לחות|hygrometer:2;מד זווית|protractor:3;פלס|level:3;קליבר|caliper:2;מיקרומטר|micrometer:1;אמפרמטר|ammeter:1;וולטמטר|voltmeter:1;מולטימטר|multimeter:2;סייסמוגרף|seismograph:2;מד דלק|fuel gauge:2;מד מים|water meter:2;מד חשמל|electricity meter:2;שעון עצר|stopwatch:4;כוס מדידה|measuring cup:3;מד צעדים|pedometer:2;אוקסימטר|oximeter:1;גלוקומטר|glucometer:1;מד טווח לייזר|laser measure:1;מאזניים|balance:2;מד רוח|anemometer:1;טכומטר|tachometer:1;מנומטר|manometer:0.5` });



Q.push({ id: 'rock-mineral', q: 'סלע או מינרל',
  a: `גרניט|granite:15;שיש|marble:15;בזלת|basalt:12;אבן גיר|limestone:10;קוורץ|quartz:8;צור|flint:5;אבן חול|sandstone:6;גיר|chalk:5;דולומיט|dolomite:3;יהלום|diamond:4;גרפיט|graphite:3;פחם|coal:3;מלח|halite|salt:3;גבס|gypsum:3;טלק|talc:2;מיקה|mica:2;פצלת|shale:2;צפחה|slate:2;פומיס|pumice:2;אובסידיאן|obsidian:2;טוף|tuff:1;קלציט|calcite:1;פלדספר|feldspar:1;פיריט|pyrite:2;המטיט|hematite:1;אבן אילת|eilat stone:3;גרנט|garnet:1;אסבסט|asbestos:1;אמטיסט|amethyst:1;כורכר|kurkar:3;חמרה|hamra:1;חרסית|clay:1;בוקסיט|bauxite:0.5` });



Q.push({ id: 'energy-source', q: 'מקור אנרגיה',
  a: `שמש|אנרגיה סולארית|solar:20;רוח|אנרגיית רוח|wind:15;נפט|oil:12;גז טבעי|natural gas:12;פחם|coal:12;גרעיני|אנרגיה גרעינית|nuclear:10;מים|אנרגיה הידרואלקטרית|hydro:8;גאותרמית|geothermal:4;ביומסה|biomass:3;סוללה|battery:3;מימן|hydrogen:3;גלים|wave:2;גאות ושפל|tidal:2;דלק|fuel:3;בנזין|gasoline:3;סולר|diesel:2;עץ|wood:2;אורניום|uranium:2;ביודיזל|biodiesel:1;אתנול|ethanol:1;היתוך גרעיני|fusion:1;חשמל|electricity:2;פאנלים סולאריים|solar panels:2;טורבינת רוח|wind turbine:2;דוד שמש:1` });



Q.push({ id: 'natural-disaster', q: 'אסון טבע',
  a: `רעידת אדמה|earthquake:25;צונאמי|tsunami:15;הוריקן|hurricane:10;טורנדו|tornado:10;שיטפון|flood:12;התפרצות הר געש|volcano:10;שריפה|שריפת יער|wildfire:8;בצורת|drought:6;מפולת|landslide:4;מפולת שלגים|avalanche:5;סופת חול|sandstorm:3;טייפון|typhoon:3;ציקלון|cyclone:3;סופת ברד|hail:2;גל חום|heatwave:3;סופת שלגים|blizzard:2;רעב|famine:1;מגפה|pandemic:2;מטאוריט|meteor:2;סופה|storm:2;שיטפון בזק|flash flood:2;בולען|sinkhole:2;ברק|lightning:1;סופת רעמים|thunderstorm:1` });



Q.push({ id: 'metal', q: 'מתכת',
  a: `ברזל|iron:20;זהב|gold:20;כסף|silver:15;נחושת|copper:12;אלומיניום|aluminum:10;פלדה|steel:10;פלטינה|platinum:6;עופרת|lead:6;בדיל|tin:4;אבץ|zinc:4;ניקל|nickel:4;טיטניום|titanium:5;ברונזה|bronze:4;פליז|brass:3;כספית|mercury:4;כרום|chromium:3;אורניום|uranium:2;ליתיום|lithium:3;נתרן|sodium:1;מגנזיום|magnesium:2;טונגסטן|וולפרם|tungsten:2;קובלט|cobalt:2;פלדת אל חלד|נירוסטה|stainless steel:3;מנגן|manganese:1;פלוטוניום|plutonium:1;פלדיום|palladium:1;אשלגן|potassium:1;סידן|calcium:1;בריליום|beryllium:0.5;ביסמוט|bismuth:0.5` });



Q.push({ id: 'computer-brand', q: 'מותג של מחשבים',
  a: `אפל|מק|apple|mac:20;דל|dell:15;HP|אייץ׳ פי:15;לנובו|lenovo:12;אסוס|asus:10;אייסר|acer:8;מיקרוסופט|microsoft|surface:6;סמסונג|samsung:4;IBM|איי בי אם:4;טושיבה|toshiba:4;סוני|sony|vaio:3;MSI|אם אס איי:3;רייזר|razer:2;אלינוור|alienware:2;שיאומי|xiaomi:1;LG|אל ג׳י:2;גוגל|chromebook:2;הואווי|huawei:1;קומודור|commodore:2;אטארי|atari:1;קומפאק|compaq:1;פוג׳יטסו|fujitsu:1;פנסוניק|panasonic:1` });
