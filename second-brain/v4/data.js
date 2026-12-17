/* MOODI second brain: the places and what we know about each (ported from v3) */
const META={
 core:{n:'Core',sub:'You',c:'#ffedcf',role:'sentinel'},
 forge:{n:'Forge',sub:'Projects',c:'#ff6a45',role:'builder'},
 hearth:{n:'Hearth',sub:'People',c:'#f5a3b4',role:'messenger'},
 atelier:{n:'Atelier',sub:'Senses & taste',c:'#f2cf66',role:'perfumer'},
 temple:{n:'Temple',sub:'Body & image',c:'#63d6b0',role:'coach'},
 library:{n:'Library',sub:'Mind & principles',c:'#8eb1ff',role:'archivist'},
 clock:{n:'Clock',sub:'Rhythm',c:'#d9c7a7',role:'timekeeper'},
 roots:{n:'Roots',sub:'Origins',c:'#d39a66',role:'elder'}};

const R=(id,p,d,t,s,f)=>({id,p,d,t,s,f});
const N=[
R('core',null,'core','Moodi','“Momo” · 24 · Brussels',['24 years old, 1.81 m, Lebanese, living in Brussels (Molenbeek).','University student, enrolled for 2026–2027.','A physically demanding job with irregular hours and a heavy daily step count.','Thinks in whole experiences: identity, feeling, logic and long-term value at once.','Product Owner of every project: you decide; Claude executes and pushes back.']),
R('forge','core','forge','Forge','Projects',['Where things get built.','House rule: the next action that produces the most real progress goes first.']),
R('hearth','core','hearth','Hearth','People',['The people closest to you, and what you build with and for them.']),
R('atelier','core','atelier','Atelier','Senses & taste',['Scent, sound, anime and the night sky: what you feel before you think.']),
R('temple','core','temple','Temple','Body & image',['Body recomposition, face, hair and skin: one long optimisation project.']),
R('library','core','library','Library','Mind & principles',['Principles you asked never to forget: attention, persuasion, creativity, deep work, leverage.','Source: Dan’s letters (founder of Eden), November 2026.']),
R('clock','core','clock','Clock','Rhythm',['The real constraints of your week, so plans fit your life.']),
R('roots','core','roots','Roots','Origins',['Where you come from and where you stand now.']),

R('saveeats','forge','forge','SaveEats','Anti-waste + delivery · Lebanon',['Uber Eats × Too Good To Go fused into one experience, for all of Lebanon, then the region.','Starts as a web app; a real launch, nationwide rather than one city.','Mission: fight food waste and help people in need; give a share back to partners, especially employees.','Model: merchant subscription + commission per bag.','Every bag order gets its own special ID, tied to photo reporting.']),
R('toss','forge','forge','Toss-Toss','Deal radar + Telegram bot',['Your personal promo watch: perfume first, now every department.','Departments: perfume, tech & gaming, fashion & sneakers, home & appliances, beauty & care.','Daily summary at 9:00; alerts through a Telegram bot.','Authentic products only; compare platforms instead of betting everything on Primor.','Free first; a few euros a month if it is clearly better.']),
R('luminol','forge','forge','Luminol','Local security scanner',['Drop any file or source-code project, get a full audit: malware, spying, data theft, hidden content.','V1 delivered: local Python web app, 8-layer project audit + 6-layer file analysis, Windows Sandbox containment.','Born to inspect a friend’s program before running it.','Left on your side: install Python (+PATH); optional free VirusTotal key and ClamAV.']),
R('registre','forge','forge','Registre','Shared household budget',['Home accounting app for iPhone, with a shared pot with your brother.','Entry table, charts + tracker, grocery calculator (e.g. €500 for a month for two).','Budget anchored on payday, between the 15th and the 20th.','Tracks salaries, rent, groceries, surprises, family support sent, outside income.']),
R('phone','forge','forge','Nono’s phone','Birthday gift · due 5 Dec',['A fake web phone full of memories: messages, photos, music, calls, voice notes.','The final letter waits in the Notes app.','The link goes out on the day: 5 December.']),
R('film','forge','forge','AI short film','30 s for TikTok',['A 30-second AI short film, to learn and to publish on a TikTok account.','Inspired by Eian’s workflow (Claude Code + Seedance).','You let Claude pick the first concept; budget depends on the result.']),
R('toys','forge','forge','RC toys','Firmware + simulator',['Code to animate a series of remote-control toys (the toy is already designed).','Flashed into thousands of units and sold.','With a virtual simulation on your computer.']),
R('transpo','forge','forge','Transposition','Missing-service hunter',['Find services that do not exist yet in underserved countries or regions, and be the one who brings them.','Same principle as SaveEats, with other ideas.','Needs very detailed, precise research.']),
R('se-brand','saveeats','forge','Brand','SaveEats identity',['Deep green, cream “Save”, orange “Eats”.','Symbol B, the handle + the check: you call it “the padlock”.','Arcade pattern, opening logo animation, Readex Pro type.','Bag names still undecided.']),
R('se-pitch','saveeats','forge','Merchant pitch','Interactive presentation',['Interactive web presentation, phone-first, with a live map of Lebanon showing expansion.','Sign-up form: zones, brands, types, goals.','V1 is frozen as the base; any new style lives in a separate V2.','Merchant room presentation and TV broadcast are two separate actions for two audiences.']),
R('se-pack','saveeats','forge','Starter pack','For merchants who join',['Rigid box, two tiers: Essential and premium.','Counter display with QR, window sign, a quality branded bag.','3D box with a small reveal animation, plus a 2D presentation board.']),
R('se-lang','saveeats','forge','Arabic & English','Rewritten, not translated',['Each version is rewritten in its language, never translated word for word.','Arabic in al-fos7a (Modern Standard), not Lebanese dialect.','Never name the metaphor brand: “more refined rather than first”.']),
R('se-horizon','saveeats','forge','Horizon','What comes after',['E-commerce next, then a discount import–export food store for Lebanon.','Expansion targets: Syria, UAE, Kuwait, Jordan, Bahrain…','Spin-off: SaveEats baking paper with printed recipes, in a foil-style dispenser box.','Claim the social handles early: Instagram, TikTok, X, Telegram, LinkedIn.']),

R('nono','hearth','hearth','Nono','Naïm · like a brother · Lyon',['Talking non-stop since 2016: two strong characters, very close and complementary.','Met in 2016 in the brevet class at Elite school in Tyr, Lebanon, bonded over anime.','He calls you “Momo”; you call him Nono, “mon reuf”, “frangin”.','Birthday: 5 December.','Shared: Hunter x Hunter, Naruto, Re:Zero, anime OSTs, The Weeknd, PNL, metal, rock.']),
R('brother','hearth','hearth','Brother','Shared home & pot',['Shared budget pot; you are the one who enters the data in Registre.','You buy a 5 kg lot of chicken breast together; about 1 kg is yours.','You share grooming tools.']),
R('friend','hearth','hearth','Curly friend','Hair routine',['You asked for the same detailed hair-analysis framework for this friend.','Curl pattern 3A–3B, distinct from your 2B–2C, so a separate routine.']),

R('scent','atelier','atelier','Fragrance','Collection · 10 cl bottles',['Fluent in niche houses: Amouage, Xerjoff, Nishane, Tom Ford, Le Labo, Roja.','Favourites: YSL, Chanel, Armani, JPG, Valentino, Tom Ford, Maison Francis Kurkdjian.','Buys 10 cl bottles: they last, and they build a collection.','Primor: seen as authentic, 10 cl around €65–90 instead of €150–200.','Knows decants, splits and grey-market sourcing.']),
R('swy','atelier','atelier','Stronger With You Powerfully','The benchmark',['Smelled it in person: bewitching.','Looking for scents of the same family: warm and seductive.']),
R('sound','atelier','atelier','Anime & sound','Shared with Nono',['Hunter x Hunter, Naruto, Re:Zero.','Anime openings, endings and OSTs.','The Weeknd, PNL, metal, rock.']),
R('sky','atelier','atelier','Night sky','Astrophotography',['An interest in astrophotography.']),

R('recomp','temple','temple','Recomposition','Target 87–88 kg · end Dec',['Restarted in November 2026 from 97 kg, after a pause.','Announced target: 87–88 kg by the end of December.','Body recomposition is the active goal.']),
R('face','temple','temple','Face project','Non-surgical · 3–6 months',['Started September 2026: drier face, defined jaw, clear smooth skin, hollow cheeks.','Everything improvable without surgery, up to 1h30–2h a day.','Wants a priced list of everything before setting a budget, and a detailed tracking tool.','Photos on an iPhone 15 Pro Max.']),
R('hair','temple','temple','Hair','2B–2C · slick back',['Building a slick back, middle part and layers: supple, smooth-looking, waves and flow.','Priority buy: Davines OI All In One Milk; then Davines Non Oil, ionic dryer, Metal Detox, shower filter.','Satin pillowcase at night; hairnet at work for about 6–7 hours.','Long-term idea: shave to the skin and let it regrow healthier, not now.']),
R('skin','temple','temple','Skin & beard','Evening rotation',['Structured skincare with a rotating evening calendar, using products you already own.','Beard grows unevenly; long-term preference: little or none (goatee or moustache possible).','Square/rectangular glasses.']),
R('fuel','temple','temple','Fuel','Evening meals · Saturday prep',['No break at work, so you eat when you get home in the evening.','No appetite in the morning.','Saturday batch cooking: rice, chicken, vegetables, spices.','Shops: Colruyt, Lidl, Carrefour Hyper Berchem-Sainte-Agathe, and the Abattoirs d’Anderlecht market.','Tracks meals and calorie estimates, sometimes from photos.']),

R('attn','library','library','Attention','Capture it, then keep it',['Capturing attention is the most profitable skill: a great product nobody knows doesn’t sell.','Build a content universe people explore, not one viral post.','Founder-led marketing is today’s strongest growth lever.','Method: brand sheet → swipe file of references → content map (3–4 pillars, 5–7 topics, 5–10 ideas, 4–5 angles).','Win a client: do the work for free first, and show it.']),
R('persu','library','library','Persuasion','Human nature',['The mind is a story machine. Three tensions: survival, identity, progress.','Five levers: name the threat, mirror identity, exclude, paint the transformation, give a tiny first step.','Five awareness levels (Schwartz): always start from the problem.','Persuasion is ethical only when both sides gain.']),
R('create','library','library','Creativity','A state, not a skill',['Creativity is a state, choked by conditioning and undigested information.','Generate and evaluate separately, never at the same time.','7-day protocol: cut the main info source, walk without phone, sit 10 min, read slowly, one real conversation, create without publishing.','A project that matters makes the brain notice everything that serves it.']),
R('deep','library','library','Deep work','One hour a day',['One hour a day on a project that matters = 365 hours a year.','Three kinds of work: build, maintain, recover. Rest is where ideas are born.','Morning: create. Afternoon: fill. Evening: empty.','If nothing moved in two weeks, change the lever.']),
R('lever','library','library','Leverage','Work that keeps working',['Leverage = more result per hour, because something other than your time keeps working: code and content.','What matters: a valuable product + traffic. No product: build it. A product: write content.','Each morning: what single thing moves me forward most today?','“Everyone can build everything” is the great distraction: build your one thing.']),
R('blue','library','library','Blueprints','Saved prompts',['AI team architect: design and launch a first team of 3–5 AI agents in 7 days.','Autonomous 24/7 crypto trading agent architect (AgenKit, Jev, risk layer, nightly review).']),

R('rest','clock','clock','Rest days','Thursday & Saturday',['Thursday and Saturday are your rest days.']),
R('payday','clock','clock','Payday','15th–20th',['Pay lands between the 15th and the 20th; Registre’s budget is anchored on it.','Salaries, rent and family support all vary.']),
R('nine','clock','clock','9:00 brief','Toss-Toss slot',['Toss-Toss daily summary slot: 9:00.']),
R('shift','clock','clock','Work shift','Irregular hours',['Physically demanding, irregular hours, heavy step count.','No break, so no meal during the shift.','Hairnet for about 6–7 hours.']),

R('tyr','roots','roots','Tyr, Lebanon','Elite school · 2016',['Where you met Nono, in the brevet class at Elite school.','Lebanon: the country you know well enough to launch SaveEats nationwide.']),
R('bxl','roots','roots','Brussels','Molenbeek',['Home now: Brussels, Molenbeek area.','Nono is in Lyon.']),
R('uni','roots','roots','University','2026–2027',['Enrolled for the 2026–2027 academic year.'])];

const SYN=[['saveeats','transpo'],['saveeats','attn'],['saveeats','persu'],['saveeats','film'],['se-lang','tyr'],['saveeats','tyr'],['toss','scent'],['toss','nine'],['registre','brother'],['registre','payday'],['phone','nono'],['nono','sound'],['nono','tyr'],['face','hair'],['face','skin'],['recomp','fuel'],['fuel','brother'],['luminol','deep'],['film','attn'],['lever','toys'],['deep','shift'],['rest','deep'],['hair','shift'],['friend','hair'],['blue','lever'],['create','film'],['bxl','fuel'],['swy','scent'],['brother','bxl'],['se-brand','attn']];

window.BRAIN={META,N,SYN};
