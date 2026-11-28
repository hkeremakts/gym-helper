/* Built-in exercise catalog + search. Loaded before app.js; exposes window.GymCatalog.
   One entry per distinct exercise. Equipment variants are separate only when they are genuinely
   different movements (dumbbell vs cable lateral raise); other names, abbreviations, Turkish names
   and common misspellings go into the aliases so a search never shows the same exercise twice.

   Row: [id, kind, group, English name, Turkish name, 'alias|alias|…']
   kind: 0 = weight + reps, 1 = reps (optional added weight), 2 = time */
(function () {
  'use strict';

  var GROUPS = {
    ch: ['Chest', 'Göğüs'], bk: ['Back', 'Sırt'], sh: ['Shoulders', 'Omuz'], bi: ['Biceps', 'Biceps'],
    tr: ['Triceps', 'Triceps'], fa: ['Forearms & grip', 'Ön kol'], qd: ['Quads', 'Ön bacak'],
    hm: ['Hamstrings', 'Arka bacak'], gl: ['Glutes & hips', 'Kalça'], cv: ['Calves', 'Baldır'],
    ab: ['Core', 'Karın / core'], fb: ['Full body', 'Tüm vücut'], cl: ['Calisthenics', 'Kalistenik'],
    cd: ['Cardio & conditioning', 'Kardiyo']
  };

  var L = [
    // ---------------------------------------------------------------- chest
    ['bench-press', 0, 'ch', 'Bench press', 'Bench press', 'barbell bench press|flat bench|bp|bb bench|göğüs pres|düz bench'],
    ['incline-bench-press', 0, 'ch', 'Incline bench press', 'Incline bench press', 'incline barbell press|incline bp|eğimli bench|üst göğüs bench'],
    ['decline-bench-press', 0, 'ch', 'Decline bench press', 'Decline bench press', 'decline barbell press|decline bp|ters eğimli bench'],
    ['close-grip-bench-press', 0, 'tr', 'Close-grip bench press', 'Dar tutuş bench press', 'cgbp|close grip bench|narrow bench|dar bench'],
    ['dumbbell-bench-press', 0, 'ch', 'Dumbbell bench press', 'Dumbbell bench press', 'db bench|db press|dumbbell press|flat dumbbell press|dambıl bench'],
    ['incline-dumbbell-press', 0, 'ch', 'Incline dumbbell press', 'Incline dumbbell press', 'incline db press|incline dumbbell bench|eğimli dumbbell press|üst göğüs dumbbell'],
    ['decline-dumbbell-press', 0, 'ch', 'Decline dumbbell press', 'Decline dumbbell press', 'decline db press'],
    ['smith-bench-press', 0, 'ch', 'Smith machine bench press', 'Smith bench press', 'smith press|smith bench'],
    ['smith-incline-press', 0, 'ch', 'Smith machine incline press', 'Smith incline press', 'incline smith'],
    ['machine-chest-press', 0, 'ch', 'Machine chest press', 'Makine göğüs pres', 'chest press|seated chest press|hammer strength press|chest press machine'],
    ['incline-machine-press', 0, 'ch', 'Incline machine press', 'Eğimli makine pres', 'incline chest press machine'],
    ['pec-deck', 0, 'ch', 'Pec deck', 'Pec deck', 'machine fly|chest fly machine|butterfly|kelebek|makine fly'],
    ['cable-fly', 0, 'ch', 'Cable fly', 'Kablo fly', 'cable crossover|crossover|chest fly|cable chest fly|kablo crossover|kablo açış'],
    ['low-cable-fly', 0, 'ch', 'Low-to-high cable fly', 'Alttan kablo fly', 'low cable fly|upward cable fly|low to high fly'],
    ['high-cable-fly', 0, 'ch', 'High-to-low cable fly', 'Üstten kablo fly', 'high cable fly|downward cable fly|high to low fly'],
    ['dumbbell-fly', 0, 'ch', 'Dumbbell fly', 'Dumbbell fly', 'db fly|flat fly|dumbbell flye|dambıl açış'],
    ['incline-dumbbell-fly', 0, 'ch', 'Incline dumbbell fly', 'Eğimli dumbbell fly', 'incline db fly|incline flye'],
    ['dumbbell-pullover', 0, 'ch', 'Dumbbell pullover', 'Dumbbell pullover', 'pullover|db pullover'],
    ['floor-press', 0, 'ch', 'Floor press', 'Floor press', 'barbell floor press|dumbbell floor press'],
    ['landmine-press', 0, 'ch', 'Landmine press', 'Landmine press', 'landmine chest press'],
    ['svend-press', 0, 'ch', 'Svend press', 'Svend press', 'plate press|plate squeeze press'],

    // ---------------------------------------------------------------- back
    ['deadlift', 0, 'bk', 'Deadlift', 'Deadlift', 'conventional deadlift|dl|barbell deadlift|ölü kaldırma'],
    ['sumo-deadlift', 0, 'bk', 'Sumo deadlift', 'Sumo deadlift', 'sumo dl'],
    ['trap-bar-deadlift', 0, 'bk', 'Trap bar deadlift', 'Trap bar deadlift', 'hex bar deadlift|hex bar|trap bar dl'],
    ['rack-pull', 0, 'bk', 'Rack pull', 'Rack pull', 'block pull|partial deadlift'],
    ['barbell-row', 0, 'bk', 'Barbell row', 'Barbell row', 'bent over row|bb row|bent-over row|pendlay row|halter row|eğilerek row'],
    ['dumbbell-row', 0, 'bk', 'One-arm dumbbell row', 'Tek kol dumbbell row', 'db row|dumbbell row|single arm row|one arm row|tek kol row|dambıl row'],
    ['t-bar-row', 0, 'bk', 'T-bar row', 'T-bar row', 'tbar row|landmine row|t bar'],
    ['chest-supported-row', 0, 'bk', 'Chest-supported row', 'Göğüs destekli row', 'chest supported row|incline row|seal row|prone row|göğüs destekli'],
    ['seated-cable-row', 0, 'bk', 'Cable row', 'Kablo row', 'seated cable row|seated row|cable row|low row|kablo kürek|oturarak kablo çekiş|sırt kablo'],
    ['machine-row', 0, 'bk', 'Machine row', 'Makine row', 'seated machine row|hammer strength row|row machine|plate loaded row'],
    ['meadows-row', 0, 'bk', 'Meadows row', 'Meadows row', 'landmine one arm row'],
    ['lat-pulldown', 0, 'bk', 'Lat pulldown', 'Lat pulldown', 'pulldown|lat pull down|front pulldown|lat çekiş|önden çekiş'],
    ['wide-grip-lat-pulldown', 0, 'bk', 'Wide-grip lat pulldown', 'Geniş tutuş lat pulldown', 'wide pulldown|wide grip pulldown|geniş tutuş çekiş'],
    ['close-grip-lat-pulldown', 0, 'bk', 'Close-grip lat pulldown', 'Dar tutuş lat pulldown', 'close grip pulldown|v bar pulldown|narrow pulldown|dar tutuş çekiş'],
    ['single-arm-pulldown', 0, 'bk', 'Single-arm cable pulldown', 'Tek kol kablo pulldown', 'one arm pulldown|single arm lat pulldown'],
    ['straight-arm-pulldown', 0, 'bk', 'Straight-arm pulldown', 'Düz kol pulldown', 'straight arm pushdown|lat pushdown|cable pullover|düz kol çekiş'],
    ['machine-pullover', 0, 'bk', 'Machine pullover', 'Makine pullover', 'pullover machine'],
    ['assisted-pull-up', 1, 'bk', 'Assisted pull-up', 'Destekli barfiks', 'assisted pullup|machine assisted pull up|band assisted pull up|gravitron|destekli çekiş'],
    ['back-extension', 1, 'bk', 'Back extension', 'Back extension', 'hyperextension|hyper|45 degree back extension|bel ekstansiyonu|sırt ekstansiyon'],
    ['good-morning', 0, 'hm', 'Good morning', 'Good morning', 'barbell good morning|gm'],
    ['shrug', 0, 'bk', 'Barbell shrug', 'Barbell shrug', 'shrugs|bb shrug|trap shrug|omuz silkme'],
    ['dumbbell-shrug', 0, 'bk', 'Dumbbell shrug', 'Dumbbell shrug', 'db shrug|dambıl shrug'],
    ['inverted-row', 1, 'bk', 'Inverted row', 'Ters row', 'australian pull up|body row|bodyweight row|ring row|trx row|avustralya barfiksi'],

    // ---------------------------------------------------------------- shoulders
    ['overhead-press', 0, 'sh', 'Overhead press', 'Overhead press', 'ohp|military press|standing press|barbell shoulder press|strict press|askeri pres|ayakta omuz pres'],
    ['seated-barbell-press', 0, 'sh', 'Seated barbell shoulder press', 'Oturarak barbell omuz pres', 'seated military press|seated ohp'],
    ['dumbbell-shoulder-press', 0, 'sh', 'Dumbbell shoulder press', 'Dumbbell omuz pres', 'db shoulder press|seated dumbbell press|dumbbell overhead press|db ohp|omuz press|dumbell omuz press|oturarak dumbbell omuz press'],
    ['arnold-press', 0, 'sh', 'Arnold press', 'Arnold press', 'arnold dumbbell press'],
    ['machine-shoulder-press', 0, 'sh', 'Machine shoulder press', 'Makine omuz pres', 'shoulder press machine|seated shoulder press machine'],
    ['smith-shoulder-press', 0, 'sh', 'Smith machine shoulder press', 'Smith omuz pres', 'smith ohp|smith overhead press'],
    ['push-press', 0, 'sh', 'Push press', 'Push press', 'barbell push press'],
    ['landmine-shoulder-press', 0, 'sh', 'Landmine shoulder press', 'Landmine omuz pres', 'single arm landmine press'],
    ['dumbbell-lateral-raise', 0, 'sh', 'Dumbbell lateral raise', 'Dumbbell yana açış', 'lateral raise|side raise|side lateral raise|lat raise|db lateral raise|yana açış|yan açış|yana kaldırma|laterak raise'],
    ['cable-lateral-raise', 0, 'sh', 'Cable lateral raise', 'Kablo yana açış', 'cable side raise|single arm cable lateral|kablo lateral'],
    ['machine-lateral-raise', 0, 'sh', 'Machine lateral raise', 'Makine yana açış', 'lateral raise machine'],
    ['front-raise', 0, 'sh', 'Front raise', 'Öne kaldırma', 'dumbbell front raise|plate front raise|cable front raise|ön kaldırma|öne açış'],
    ['rear-delt-fly', 0, 'sh', 'Rear delt fly', 'Arka omuz fly', 'reverse fly|bent over reverse fly|rear delt raise|reverse pec deck|reverse machine fly|arka omuz açış'],
    ['cable-rear-delt-fly', 0, 'sh', 'Cable rear delt fly', 'Kablo arka omuz fly', 'cable reverse fly|reverse cable crossover'],
    ['face-pull', 0, 'sh', 'Face pull', 'Face pull', 'rope face pull|cable face pull|yüze çekiş'],
    ['upright-row', 0, 'sh', 'Upright row', 'Upright row', 'barbell upright row|dik çekiş|çeneye çekiş'],
    ['cable-upright-row', 0, 'sh', 'Cable upright row', 'Kablo upright row', 'kablo upright row|kablo upward row|cable upward row|rope upright row'],
    ['dumbbell-upright-row', 0, 'sh', 'Dumbbell upright row', 'Dumbbell upright row', 'db upright row'],
    ['y-raise', 0, 'sh', 'Y-raise', 'Y kaldırma', 'incline y raise|prone y raise'],
    ['band-pull-apart', 1, 'sh', 'Band pull-apart', 'Lastik açış', 'pull apart|band pull apart'],
    ['external-rotation', 0, 'sh', 'Cable external rotation', 'Kablo dış rotasyon', 'external rotation|rotator cuff|dış rotasyon|shoulder external rotation'],

    // ---------------------------------------------------------------- biceps
    ['barbell-curl', 0, 'bi', 'Barbell curl', 'Barbell curl', 'bb curl|standing barbell curl|straight bar curl|halter curl'],
    ['ez-bar-curl', 0, 'bi', 'EZ-bar curl', 'EZ bar curl', 'ez curl|e-z bar curl'],
    ['dumbbell-curl', 0, 'bi', 'Dumbbell curl', 'Dumbbell curl', 'db curl|dumbbell biceps curl|alternating curl|dumbell biceps curl|dambıl curl'],
    ['incline-dumbbell-curl', 0, 'bi', 'Incline dumbbell curl', 'Eğimli dumbbell curl', 'incline curl|incline db curl'],
    ['hammer-curl', 0, 'bi', 'Hammer curl', 'Hammer curl', 'db hammer curl|dumbbell hammer curl|neutral grip curl|çekiç curl'],
    ['cable-hammer-curl', 0, 'bi', 'Rope hammer curl', 'Halat hammer curl', 'cable hammer curl|rope curl'],
    ['cable-curl', 0, 'bi', 'Cable biceps curl', 'Kablo biceps curl', 'cable curl|straight bar cable curl|kablo curl|biceps curl'],
    ['preacher-curl', 0, 'bi', 'Preacher curl', 'Preacher curl', 'scott curl|ez preacher curl|dumbbell preacher curl|scott sehpası'],
    ['machine-preacher-curl', 0, 'bi', 'Machine preacher curl', 'Makine preacher curl', 'biceps machine|curl machine'],
    ['concentration-curl', 0, 'bi', 'Concentration curl', 'Konsantrasyon curl', 'seated concentration curl'],
    ['spider-curl', 0, 'bi', 'Spider curl', 'Spider curl', 'prone incline curl'],
    ['bayesian-curl', 0, 'bi', 'Bayesian cable curl', 'Bayesian kablo curl', 'behind the body cable curl|bayesian curl'],
    ['drag-curl', 0, 'bi', 'Drag curl', 'Drag curl', 'barbell drag curl'],
    ['reverse-curl', 0, 'fa', 'Reverse curl', 'Ters tutuş curl', 'reverse grip curl|ez reverse curl|ters curl'],

    // ---------------------------------------------------------------- triceps
    ['triceps-pushdown', 0, 'tr', 'Triceps pushdown', 'Triceps pushdown', 'pushdown|cable pushdown|bar pushdown|straight bar pushdown|v bar pushdown|triceps ext|tricep pushdown|kablo triceps|aşağı itiş'],
    ['rope-pushdown', 0, 'tr', 'Rope triceps extension', 'Halat triceps pushdown', 'rope pushdown|rope triceps pushdown|halat triceps ext|kablo halat triceps ext|halat pushdown'],
    ['overhead-cable-extension', 0, 'tr', 'Rope overhead triceps extension', 'Halat baş üstü triceps', 'overhead rope extension|overhead cable triceps extension|cable overhead extension|halat overhead triceps ext|overhead halat triceps ext'],
    ['overhead-dumbbell-extension', 0, 'tr', 'Overhead dumbbell extension', 'Baş üstü dumbbell triceps', 'dumbbell overhead triceps extension|french press|seated dumbbell extension|db overhead extension'],
    ['skull-crusher', 0, 'tr', 'Skull crusher', 'Skull crusher', 'lying triceps extension|ez bar skull crusher|lying extension|alın kırıcı'],
    ['dumbbell-kickback', 0, 'tr', 'Triceps kickback', 'Triceps kickback', 'kickback|db kickback|cable kickback|dumbbell kickback'],
    ['single-arm-pushdown', 0, 'tr', 'Single-arm cable pushdown', 'Tek kol kablo pushdown', 'one arm pushdown|reverse grip pushdown|single arm triceps extension'],
    ['jm-press', 0, 'tr', 'JM press', 'JM press', 'jm'],
    ['machine-triceps-extension', 0, 'tr', 'Machine triceps extension', 'Makine triceps', 'triceps machine|dip machine|seated dip machine'],

    // ---------------------------------------------------------------- forearms & grip
    ['wrist-curl', 0, 'fa', 'Wrist curl', 'Bilek curl', 'barbell wrist curl|forearm curl|bilek bükme'],
    ['reverse-wrist-curl', 0, 'fa', 'Reverse wrist curl', 'Ters bilek curl', 'wrist extension'],
    ['farmer-carry', 0, 'fa', 'Farmer carry', 'Farmer yürüyüşü', 'farmers walk|farmer walk|farmers carry|çiftçi yürüyüşü'],
    ['dead-hang', 2, 'fa', 'Dead hang', 'Barda asılma', 'bar hang|hang|asılma|barda asılı kalma'],
    ['plate-pinch', 2, 'fa', 'Plate pinch', 'Plaka sıkma', 'pinch grip hold'],

    // ---------------------------------------------------------------- quads
    ['back-squat', 0, 'qd', 'Back squat', 'Squat', 'squat|barbell squat|high bar squat|low bar squat|sq|çömelme|arka squat'],
    ['front-squat', 0, 'qd', 'Front squat', 'Front squat', 'barbell front squat|ön squat'],
    ['goblet-squat', 0, 'qd', 'Goblet squat', 'Goblet squat', 'dumbbell goblet squat|kettlebell goblet squat'],
    ['smith-squat', 0, 'qd', 'Smith machine squat', 'Smith squat', 'smith squat'],
    ['hack-squat', 0, 'qd', 'Hack squat', 'Hack squat', 'machine hack squat|hack machine'],
    ['pendulum-squat', 0, 'qd', 'Pendulum squat', 'Pendulum squat', 'pendulum'],
    ['leg-press', 0, 'qd', 'Leg press', 'Leg press', 'leg press machine|45 degree leg press|bacak pres'],
    ['belt-squat', 0, 'qd', 'Belt squat', 'Belt squat', 'belt squat machine'],
    ['bulgarian-split-squat', 0, 'qd', 'Bulgarian split squat', 'Bulgarian split squat', 'bss|rear foot elevated split squat|rfess|bulgar squat'],
    ['split-squat', 0, 'qd', 'Split squat', 'Split squat', 'static lunge|stationary lunge'],
    ['walking-lunge', 0, 'qd', 'Walking lunge', 'Yürüyerek lunge', 'lunges|dumbbell lunge|walking lunges|lunge|hamle'],
    ['reverse-lunge', 0, 'qd', 'Reverse lunge', 'Geri lunge', 'backward lunge|reverse lunges'],
    ['step-up', 0, 'qd', 'Step-up', 'Step-up', 'box step up|dumbbell step up|basamak çıkma'],
    ['leg-extension', 0, 'qd', 'Leg extension', 'Leg extension', 'quad extension|knee extension|bacak açma|ön bacak makinesi'],
    ['sissy-squat', 1, 'qd', 'Sissy squat', 'Sissy squat', 'sissy'],
    ['wall-sit', 2, 'qd', 'Wall sit', 'Duvar oturuşu', 'wall squat hold|duvarda oturma'],

    // ---------------------------------------------------------------- hamstrings
    ['romanian-deadlift', 0, 'hm', 'Romanian deadlift', 'Romanian deadlift', 'rdl|barbell rdl|romen deadlift|rumen deadlift'],
    ['dumbbell-rdl', 0, 'hm', 'Dumbbell Romanian deadlift', 'Dumbbell Romanian deadlift', 'db rdl|dumbbell rdl'],
    ['single-leg-rdl', 0, 'hm', 'Single-leg Romanian deadlift', 'Tek bacak RDL', 'single leg rdl|sl rdl|one leg rdl'],
    ['stiff-leg-deadlift', 0, 'hm', 'Stiff-leg deadlift', 'Stiff-leg deadlift', 'sldl|stiff legged deadlift|straight leg deadlift'],
    ['lying-leg-curl', 0, 'hm', 'Lying leg curl', 'Yatarak leg curl', 'prone leg curl|lying hamstring curl|leg curl|yatarak bacak bükme'],
    ['seated-leg-curl', 0, 'hm', 'Seated leg curl', 'Oturarak leg curl', 'seated hamstring curl|oturarak bacak bükme'],
    ['nordic-curl', 1, 'hm', 'Nordic hamstring curl', 'Nordic curl', 'nordic|nordics|nordic curl'],
    ['glute-ham-raise', 1, 'hm', 'Glute-ham raise', 'Glute-ham raise', 'ghr|ghd raise'],
    ['kettlebell-swing', 0, 'hm', 'Kettlebell swing', 'Kettlebell swing', 'kb swing|russian swing|american swing|swing'],

    // ---------------------------------------------------------------- glutes & hips
    ['hip-thrust', 0, 'gl', 'Hip thrust', 'Hip thrust', 'barbell hip thrust|glute bridge barbell|kalça itme'],
    ['machine-hip-thrust', 0, 'gl', 'Machine hip thrust', 'Makine hip thrust', 'hip thrust machine'],
    ['glute-bridge', 1, 'gl', 'Glute bridge', 'Glute bridge', 'bridge|floor bridge|kalça köprüsü|köprü'],
    ['single-leg-glute-bridge', 1, 'gl', 'Single-leg glute bridge', 'Tek bacak glute bridge', 'single leg bridge'],
    ['cable-kickback', 0, 'gl', 'Cable glute kickback', 'Kablo kalça kickback', 'glute kickback|donkey kick cable|kalça geri itiş'],
    ['hip-abduction', 0, 'gl', 'Hip abduction machine', 'Abductor makinesi', 'abduction|abductor|outer thigh machine|bacak açma makinesi'],
    ['hip-adduction', 0, 'gl', 'Hip adduction machine', 'Adductor makinesi', 'adduction|adductor|inner thigh machine|bacak kapama makinesi'],
    ['cable-pull-through', 0, 'gl', 'Cable pull-through', 'Kablo pull-through', 'pull through|pull-through'],
    ['frog-pump', 1, 'gl', 'Frog pump', 'Frog pump', 'frog pumps'],

    // ---------------------------------------------------------------- calves
    ['standing-calf-raise', 0, 'cv', 'Standing calf raise', 'Ayakta baldır kaldırma', 'calf raise|standing calf|calf machine|baldır|parmak ucu yükselme'],
    ['seated-calf-raise', 0, 'cv', 'Seated calf raise', 'Oturarak baldır kaldırma', 'seated calf'],
    ['leg-press-calf-raise', 0, 'cv', 'Leg press calf raise', 'Leg press baldır', 'calf press|leg press calves'],
    ['single-leg-calf-raise', 1, 'cv', 'Single-leg calf raise', 'Tek bacak baldır kaldırma', 'single leg calf raise|one leg calf raise'],
    ['tibialis-raise', 1, 'cv', 'Tibialis raise', 'Tibialis kaldırma', 'tib raise|toe raise'],

    // ---------------------------------------------------------------- core
    ['plank', 2, 'ab', 'Plank', 'Plank', 'front plank|forearm plank|plang'],
    ['side-plank', 2, 'ab', 'Side plank', 'Yan plank', 'lateral plank'],
    ['crunch', 1, 'ab', 'Crunch', 'Mekik', 'crunches|ab crunch|mekik çekme'],
    ['sit-up', 1, 'ab', 'Sit-up', 'Tam mekik', 'situp|sit ups'],
    ['cable-crunch', 0, 'ab', 'Cable crunch', 'Kablo mekik', 'kneeling cable crunch|rope crunch|kablo crunch'],
    ['machine-crunch', 0, 'ab', 'Machine crunch', 'Makine mekik', 'ab machine|crunch machine'],
    ['hanging-leg-raise', 1, 'ab', 'Hanging leg raise', 'Asılı bacak kaldırma', 'hanging leg raises|leg raise bar|bacaktan çekiş|leg raise – bacaktan çekiş|leg raise (straight legs)|straight leg raise'],
    ['hanging-knee-raise', 1, 'ab', 'Hanging knee raise', 'Asılı diz çekme', 'knee raise|hanging knee raises|dizden çekiş|leg raise – dizden çekiş|leg raise (knees)|diz çekme'],
    ['captains-chair-raise', 1, 'ab', "Captain's chair knee raise", 'Paralel barda diz çekme', 'captains chair|roman chair leg raise|vertical knee raise'],
    ['lying-leg-raise', 1, 'ab', 'Lying leg raise', 'Yatarak bacak kaldırma', 'floor leg raise|lying leg raises|yerde bacak kaldırma'],
    ['toes-to-bar', 1, 'ab', 'Toes-to-bar', 'Toes-to-bar', 'ttb|t2b|toes to bar'],
    ['ab-wheel', 1, 'ab', 'Ab wheel rollout', 'Ab wheel', 'ab roller|rollout|wheel rollout|tekerlek'],
    ['russian-twist', 1, 'ab', 'Russian twist', 'Russian twist', 'seated twist'],
    ['dead-bug', 1, 'ab', 'Dead bug', 'Dead bug', 'deadbug'],
    ['bird-dog', 1, 'ab', 'Bird dog', 'Bird dog', 'birddog'],
    ['hollow-hold', 2, 'ab', 'Hollow body hold', 'Hollow body', 'hollow hold|hollow body'],
    ['pallof-press', 0, 'ab', 'Pallof press', 'Pallof press', 'anti rotation press|pallof'],
    ['woodchopper', 0, 'ab', 'Cable woodchopper', 'Kablo oduncu', 'woodchop|wood chopper|cable chop'],
    ['bicycle-crunch', 1, 'ab', 'Bicycle crunch', 'Bisiklet mekik', 'bicycle crunches|bicycle'],
    ['mountain-climber', 1, 'ab', 'Mountain climber', 'Dağcı', 'mountain climbers|dağ tırmanışı'],
    ['v-up', 1, 'ab', 'V-up', 'V-up', 'v ups|jackknife|v sit up'],
    ['decline-crunch', 1, 'ab', 'Decline crunch', 'Eğimli mekik', 'decline sit up|decline bench crunch'],
    ['suitcase-carry', 0, 'ab', 'Suitcase carry', 'Tek el taşıma', 'one arm farmer carry|valiz taşıma'],

    // ---------------------------------------------------------------- full body / olympic
    ['power-clean', 0, 'fb', 'Power clean', 'Power clean', 'clean|hang clean'],
    ['clean-and-jerk', 0, 'fb', 'Clean and jerk', 'Silkme', 'c&j|clean & jerk|silkme'],
    ['snatch', 0, 'fb', 'Snatch', 'Koparma', 'power snatch|hang snatch|koparma'],
    ['thruster', 0, 'fb', 'Thruster', 'Thruster', 'barbell thruster|dumbbell thruster'],
    ['turkish-get-up', 0, 'fb', 'Turkish get-up', 'Turkish get-up', 'tgu|get up'],
    ['sled-push', 0, 'fb', 'Sled push', 'Kızak itme', 'prowler|prowler push|sled'],
    ['sled-pull', 0, 'fb', 'Sled pull', 'Kızak çekme', 'sled drag'],
    ['wall-ball', 0, 'fb', 'Wall ball', 'Wall ball', 'wall balls|wallball'],
    ['medicine-ball-slam', 0, 'fb', 'Medicine ball slam', 'Sağlık topu vurma', 'ball slam|slam ball|med ball slam'],
    ['burpee', 1, 'fb', 'Burpee', 'Burpee', 'burpees|burpi'],
    ['box-jump', 1, 'fb', 'Box jump', 'Kutuya sıçrama', 'box jumps|kutu atlama'],
    ['battle-ropes', 2, 'fb', 'Battle ropes', 'Savaş halatı', 'battle rope|rope waves|halat sallama'],
    ['tire-flip', 1, 'fb', 'Tire flip', 'Lastik çevirme', 'tyre flip'],

    // ---------------------------------------------------------------- calisthenics
    ['pull-up', 1, 'cl', 'Pull-up', 'Barfiks', 'pullup|pull ups|barfiks çekme|geniş barfiks|wide pull up'],
    ['chin-up', 1, 'cl', 'Chin-up', 'Ters tutuş barfiks', 'chinup|chin ups|underhand pull up|supinated pull up|ters barfiks'],
    ['neutral-grip-pull-up', 1, 'cl', 'Neutral-grip pull-up', 'Paralel tutuş barfiks', 'hammer pull up|neutral pull up|parallel grip pull up'],
    ['weighted-pull-up', 0, 'cl', 'Weighted pull-up', 'Ağırlıklı barfiks', 'weighted pullup|weighted chin up|ağırlıklı çekiş'],
    ['negative-pull-up', 1, 'cl', 'Negative pull-up', 'Negatif barfiks', 'eccentric pull up|pull up negative|negatif'],
    ['scapular-pull-up', 1, 'cl', 'Scapular pull-up', 'Skapular barfiks', 'scap pull up|scapula pull up|scap pulls'],
    ['archer-pull-up', 1, 'cl', 'Archer pull-up', 'Okçu barfiks', 'archer pullup|typewriter pull up'],
    ['one-arm-pull-up', 1, 'cl', 'One-arm pull-up', 'Tek kol barfiks', 'oap|one arm pullup|single arm pull up'],
    ['muscle-up', 1, 'cl', 'Muscle-up', 'Muscle-up', 'mu|bar muscle up|muscleup|kas çıkışı'],
    ['ring-muscle-up', 1, 'cl', 'Ring muscle-up', 'Halka muscle-up', 'ring mu'],
    ['push-up', 1, 'cl', 'Push-up', 'Şınav', 'pushup|push ups|press up|sinav|şınav çekme'],
    ['knee-push-up', 1, 'cl', 'Knee push-up', 'Diz üstü şınav', 'kneeling push up|girl push up|dizde şınav'],
    ['incline-push-up', 1, 'cl', 'Incline push-up', 'Eğimli şınav', 'elevated hands push up|incline pushup'],
    ['decline-push-up', 1, 'cl', 'Decline push-up', 'Ayaklar yüksekte şınav', 'feet elevated push up|decline pushup'],
    ['diamond-push-up', 1, 'cl', 'Diamond push-up', 'Elmas şınav', 'close grip push up|triangle push up|diamond pushup|dar şınav'],
    ['wide-push-up', 1, 'cl', 'Wide push-up', 'Geniş şınav', 'wide grip push up'],
    ['archer-push-up', 1, 'cl', 'Archer push-up', 'Okçu şınav', 'archer pushup'],
    ['pseudo-planche-push-up', 1, 'cl', 'Pseudo planche push-up', 'Pseudo planche şınav', 'ppp|pseudo planche pushup|pppu'],
    ['pike-push-up', 1, 'cl', 'Pike push-up', 'Pike şınav', 'pike pushup|pike press'],
    ['handstand-push-up', 1, 'cl', 'Handstand push-up', 'Amuda kalkarak şınav', 'hspu|wall handstand push up|amut şınav'],
    ['one-arm-push-up', 1, 'cl', 'One-arm push-up', 'Tek kol şınav', 'oapu|one arm pushup'],
    ['clap-push-up', 1, 'cl', 'Clap push-up', 'Alkışlı şınav', 'plyo push up|explosive push up|plyometric push up'],
    ['weighted-push-up', 0, 'cl', 'Weighted push-up', 'Ağırlıklı şınav', 'vest push up|plate push up'],
    ['dip', 1, 'cl', 'Dip', 'Dips', 'dips|parallel bar dip|chest dip|triceps dip|paralel bar|dip istasyonu'],
    ['weighted-dip', 0, 'cl', 'Weighted dip', 'Ağırlıklı dips', 'weighted dips'],
    ['bench-dip', 1, 'cl', 'Bench dip', 'Sehpa dips', 'chair dip|bench dips|sandalye dips'],
    ['ring-dip', 1, 'cl', 'Ring dip', 'Halka dips', 'ring dips'],
    ['assisted-dip', 1, 'cl', 'Assisted dip', 'Destekli dips', 'machine assisted dip|band assisted dip'],
    ['korean-dip', 1, 'cl', 'Korean dip', 'Korean dip', 'korean dips'],
    ['pistol-squat', 1, 'cl', 'Pistol squat', 'Tek bacak squat', 'pistol|single leg squat|pistols'],
    ['shrimp-squat', 1, 'cl', 'Shrimp squat', 'Shrimp squat', 'shrimp'],
    ['bodyweight-squat', 1, 'cl', 'Bodyweight squat', 'Vücut ağırlığı squat', 'air squat|bw squat|free squat|ağırlıksız squat'],
    ['jump-squat', 1, 'cl', 'Jump squat', 'Sıçramalı squat', 'squat jump|jumping squat'],
    ['cossack-squat', 1, 'cl', 'Cossack squat', 'Kazak squat', 'cossack'],
    ['skin-the-cat', 1, 'cl', 'Skin the cat', 'Skin the cat', 'german hang pass'],
    ['l-sit', 2, 'cl', 'L-sit', 'L-sit', 'lsit|l sit hold|parallettes l sit'],
    ['v-sit', 2, 'cl', 'V-sit', 'V-sit', 'vsit'],
    ['handstand', 2, 'cl', 'Handstand hold', 'Amut', 'handstand|freestanding handstand|wall handstand|amuda kalkma|hs'],
    ['crow-pose', 2, 'cl', 'Crow pose', 'Karga duruşu', 'crow|frog stand|kurbağa duruşu'],
    ['front-lever', 2, 'cl', 'Front lever', 'Front lever', 'fl|front lever hold'],
    ['tuck-front-lever', 2, 'cl', 'Tuck front lever', 'Tuck front lever', 'tuck fl|advanced tuck front lever'],
    ['front-lever-raise', 1, 'cl', 'Front lever raise', 'Front lever kaldırma', 'front lever raises|fl raise'],
    ['back-lever', 2, 'cl', 'Back lever', 'Back lever', 'bl|back lever hold|tuck back lever'],
    ['planche', 2, 'cl', 'Planche', 'Planş', 'full planche|straddle planche|planche hold'],
    ['tuck-planche', 2, 'cl', 'Tuck planche', 'Tuck planş', 'tuck planche|advanced tuck planche'],
    ['planche-lean', 2, 'cl', 'Planche lean', 'Planş eğilmesi', 'planche lean hold'],
    ['human-flag', 2, 'cl', 'Human flag', 'İnsan bayrağı', 'flag|insan bayrak'],
    ['dragon-flag', 1, 'cl', 'Dragon flag', 'Dragon flag', 'dragon flags|ejderha bayrağı'],
    ['support-hold', 2, 'cl', 'Support hold', 'Destek tutuşu', 'dip support hold|ring support|top of dip hold'],
    ['active-hang', 2, 'cl', 'Active hang', 'Aktif asılma', 'scapular hang|active bar hang'],
    ['bridge', 2, 'cl', 'Back bridge', 'Köprü (gymnastik)', 'wheel pose|full bridge|gymnastic bridge'],
    ['hanging-windshield-wiper', 1, 'cl', 'Hanging windshield wiper', 'Asılı silecek', 'windshield wipers|windshield wiper'],

    // ---------------------------------------------------------------- cardio & conditioning (time)
    ['treadmill', 2, 'cd', 'Treadmill', 'Koşu bandı', 'running|run|koşu|yürüyüş bandı|treadmill walk'],
    ['incline-walk', 2, 'cd', 'Incline treadmill walk', 'Eğimli yürüyüş', 'incline walk|12 3 30|eğimli bant'],
    ['outdoor-run', 2, 'cd', 'Outdoor run', 'Dışarıda koşu', 'jog|jogging|açık hava koşusu'],
    ['stationary-bike', 2, 'cd', 'Stationary bike', 'Kondisyon bisikleti', 'bike|cycling|exercise bike|spin bike|bisiklet'],
    ['rowing-machine', 2, 'cd', 'Rowing machine', 'Kürek makinesi', 'rower|erg|row erg|concept2|kürek'],
    ['elliptical', 2, 'cd', 'Elliptical', 'Eliptik', 'cross trainer|elliptical trainer|eliptik bisiklet'],
    ['stair-climber', 2, 'cd', 'Stair climber', 'Merdiven makinesi', 'stairmaster|stair master|stepmill|merdiven'],
    ['assault-bike', 2, 'cd', 'Air bike', 'Air bike', 'assault bike|echo bike|airdyne|fan bike'],
    ['jump-rope', 2, 'cd', 'Jump rope', 'İp atlama', 'skipping rope|skipping|double unders|ip'],
    ['swimming', 2, 'cd', 'Swimming', 'Yüzme', 'swim|yüzme'],
    ['ski-erg', 2, 'cd', 'SkiErg', 'SkiErg', 'ski erg|ski machine'],
    ['jumping-jacks', 1, 'cd', 'Jumping jacks', 'Jumping jack', 'star jumps|jumping jack|zıplama']
  ];

  // ---------------------------------------------------------------- search
  // Abbreviations and short words a query may use for longer words in the names.
  var ABBR = {
    lat: ['lateral', 'lat', 'latissimus'], db: ['dumbbell'], bb: ['barbell'], kb: ['kettlebell'], sm: ['smith'],
    ez: ['ez'], bw: ['bodyweight'], cg: ['close'], wg: ['wide'], ng: ['neutral'], sa: ['single'], sl: ['single'],
    tri: ['triceps', 'tricep'], tris: ['triceps'], bi: ['biceps', 'bicep'], bis: ['biceps'], ext: ['extension'],
    inc: ['incline'], incl: ['incline'], dec: ['decline'], ham: ['hamstring', 'hammer'], hams: ['hamstring'],
    quad: ['quad', 'quadriceps'], quads: ['quad'], delt: ['delt', 'deltoid'], delts: ['delt'], rear: ['rear'],
    pec: ['pec', 'chest'], pecs: ['pec', 'chest'], ab: ['ab', 'abs'], abs: ['ab', 'crunch', 'core'],
    pushup: ['push'], pullup: ['pull'], chinup: ['chin'], situp: ['sit'],
    lunges: ['lunge'], squats: ['squat'], curls: ['curl'], raises: ['raise'], rows: ['row'], presses: ['press'],
    dumbel: ['dumbbell'], dumbell: ['dumbbell'], dambil: ['dumbbell'], dumbbel: ['dumbbell'], halter: ['barbell', 'halter'],
    kablo: ['cable', 'kablo'], makine: ['machine', 'makine'], halat: ['rope', 'halat']
  };
  // Whole-query shortcuts that stand for several words.
  var PHRASES = {
    ohp: 'overhead press', rdl: 'romanian deadlift', sldl: 'stiff leg deadlift', bp: 'bench press', dl: 'deadlift',
    hspu: 'handstand push up', ppp: 'pseudo planche push up', ttb: 'toes to bar', t2b: 'toes to bar', ghr: 'glute ham raise',
    bss: 'bulgarian split squat', rfess: 'bulgarian split squat', cgbp: 'close grip bench press', tgu: 'turkish get up',
    mu: 'muscle up', fl: 'front lever', bl: 'back lever', oap: 'one arm pull up', jm: 'jm press'
  };

  function fold(s) {
    s = String(s || '').replace(/I/g, 'ı').replace(/İ/g, 'i').toLowerCase();
    s = s.replace(/ı/g, 'i').replace(/ş/g, 's').replace(/ç/g, 'c').replace(/ğ/g, 'g').replace(/ö/g, 'o').replace(/ü/g, 'u').replace(/[âà]/g, 'a').replace(/î/g, 'i').replace(/û/g, 'u');
    s = s.replace(/dumbel+s?\b|dambil|dumbbel\b/g, 'dumbbell');
    s = s.replace(/[^a-z0-9]+/g, ' ').trim();
    return s;
  }
  function tokens(s) { var f = fold(s); return f ? f.split(' ') : []; }

  // Small edit distance (stops early), for one-letter typos like "laterak".
  function within1(a, b) {
    if (a === b) return true;
    var la = a.length, lb = b.length;
    if (Math.abs(la - lb) > 1) return false;
    var i = 0, j = 0, edits = 0;
    while (i < la && j < lb) {
      if (a[i] === b[j]) { i++; j++; continue; }
      if (++edits > 1) return false;
      if (la > lb) i++; else if (lb > la) j++; else { i++; j++; }
    }
    return edits + (la - i) + (lb - j) <= 1;
  }

  // How well one query token matches one word of a name: 3 exact, 2 prefix, 1 typo, 0 none.
  function tokenScore(q, w) {
    if (w === q) return 3;
    if (w.indexOf(q) === 0) return 2;
    var ex = ABBR[q];
    if (ex) for (var i = 0; i < ex.length; i++) { if (w === ex[i]) return 3; if (w.indexOf(ex[i]) === 0) return 2; }
    if (q.length >= 4 && (within1(q, w) || (w.length > q.length && within1(q, w.slice(0, q.length))))) return 1;
    return 0;
  }

  // Score of a query against one name (a list of words). Every query token must match a different word.
  function nameScore(qt, words, full) {
    var used = {}, total = 0;
    for (var i = 0; i < qt.length; i++) {
      var best = 0, bestJ = -1;
      for (var j = 0; j < words.length; j++) {
        if (used[j]) continue;
        var s = tokenScore(qt[i], words[j]);
        if (s > best) { best = s; bestJ = j; }
      }
      if (!best) return 0;
      used[bestJ] = true;
      total += best;
    }
    var q = qt.join(' ');
    var score = total * 10 - (words.length - qt.length) * 2; // fewer extra words = closer match
    if (full === q) score += 60;
    else if (full.indexOf(q) === 0) score += 25;
    return score;
  }

  var BY_ID = {}, INDEX = [];
  L.forEach(function (r) {
    var e = { id: r[0], kind: r[1], group: r[2], en: r[3], tr: r[4], aliases: r[5] ? r[5].split('|') : [] };
    BY_ID[e.id] = e;
    var names = [e.en, e.tr].concat(e.aliases);
    INDEX.push({ e: e, names: names.map(function (n) { var f = fold(n); return { full: f, words: f.split(' ') }; }) });
  });

  /* search(query, own, lang) -> up to `limit` results, best first:
       { catalogId, exerciseId, name, kind, group, own }
     own: the user's exercises [{ id, name, kind, catalogId, aliases, archived }]. An own exercise linked to a catalog
     entry is shown once, merged with that entry, so the same exercise never appears twice. */
  function search(query, own, lang, limit) {
    limit = limit || 8;
    var raw = fold(query);
    if (!raw) return [];
    var qt = (PHRASES[raw] || raw).split(' ');
    own = own || [];
    var ownByCat = {}, results = {};
    own.forEach(function (o) { if (o.catalogId) ownByCat[o.catalogId] = o; });
    // An own exercise not linked yet but named like a catalog entry is still the same exercise: merge it.
    own.forEach(function (o) {
      if (o.catalogId) return;
      var c = findByName(o.name);
      if (c && !ownByCat[c.id]) { ownByCat[c.id] = o; o._mergedInto = c.id; }
    });

    INDEX.forEach(function (it) {
      var best = 0;
      it.names.forEach(function (n, i) { var s = nameScore(qt, n.words, n.full); if (s > 0 && i < 2) s += 2; if (s > best) best = s; });
      var o = ownByCat[it.e.id];
      if (o) (o.aliases || []).concat([o.name]).forEach(function (n) { var f = fold(n); var s = nameScore(qt, f.split(' '), f); if (s > best) best = s; });
      if (best > 0) results['c:' + it.e.id] = { catalogId: it.e.id, exerciseId: o ? o.id : null, kind: it.e.kind, group: it.e.group,
        name: o ? displayName(o, lang) : (lang === 'tr' ? it.e.tr : it.e.en), own: !!o, score: best + (o ? 15 : 0), archived: o ? !!o.archived : false };
    });
    own.forEach(function (o) {
      if ((o.catalogId && BY_ID[o.catalogId]) || o._mergedInto) { delete o._mergedInto; return; } // already merged above
      var best = 0;
      [o.name].concat(o.aliases || []).forEach(function (n) { var f = fold(n); var s = nameScore(qt, f.split(' '), f); if (s > best) best = s; });
      if (best > 0) results['o:' + o.id] = { catalogId: null, exerciseId: o.id, kind: o.kind, group: null, name: o.name, own: true, score: best + 15, archived: !!o.archived };
    });
    return Object.keys(results).map(function (k) { return results[k]; })
      .filter(function (r) { return !r.archived; })
      .sort(function (a, b) { return b.score - a.score || a.name.length - b.name.length; })
      .slice(0, limit);
  }

  /* Finds the catalog entry an existing name stands for (exact name or alias, after folding). */
  function findByName(name) {
    var f = fold(name);
    if (!f) return null;
    for (var i = 0; i < INDEX.length; i++)
      for (var j = 0; j < INDEX[i].names.length; j++) if (INDEX[i].names[j].full === f) return INDEX[i].e;
    return null;
  }

  /* Name to show for a user's exercise: the catalog name in the current language, unless the user renamed it. */
  function displayName(o, lang) {
    var c = o && o.catalogId && BY_ID[o.catalogId];
    if (!c) return o ? o.name : '';
    if (o.name === c.en || o.name === c.tr) return lang === 'tr' ? c.tr : c.en;
    return o.name;
  }

  window.GymCatalog = { list: L.length, groups: GROUPS, byId: BY_ID, search: search, findByName: findByName, displayName: displayName, fold: fold };
})();
