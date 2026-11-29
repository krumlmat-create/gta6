// Kvíz „Jaká postava jsi?“ – postaveno jen na oficiálních předstartovních popisech postav (bez spoilerů).
// Každá odpověď: [text {en, cs}, body {id postavy: počet}]
export const PERSONA_IDS = ['jason-duval', 'lucia-caminos', 'cal-hampton', 'boobie-ike', 'raul-bautista', 'brian-heder'];
export const PERSONA_Q = [
  { q: { en: 'Your ideal Friday night?', cs: 'Ideální páteční večer?' }, o: [
    [{ en: 'A cold beer at home with the police scanner on', cs: 'Studené pivo doma a puštěný policejní skener' }, { 'cal-hampton': 2 }],
    [{ en: 'Out in Vice City until the sun comes up', cs: 'Venku ve Vice City, dokud nevyjde slunce' }, { 'boobie-ike': 2 }],
    [{ en: 'Planning the next move with the one person you trust', cs: 'Plánování dalšího kroku s jediným člověkem, kterému věříš' }, { 'jason-duval': 1, 'lucia-caminos': 1 }],
    [{ en: 'Something reckless you’ll brag about tomorrow', cs: 'Něco šíleného, čím se zítra budeš chlubit' }, { 'raul-bautista': 2 }],
  ] },
  { q: { en: 'Pick a ride.', cs: 'Vyber si, čím pojedeš.' }, o: [
    [{ en: 'A beat-up pickup that refuses to die', cs: 'Otlučený pick-up, který odmítá umřít' }, { 'jason-duval': 1, 'brian-heder': 1 }],
    [{ en: 'Something fast that isn’t technically yours', cs: 'Něco rychlého, co technicky vzato není tvoje' }, { 'lucia-caminos': 1, 'raul-bautista': 1 }],
    [{ en: 'A boat, somewhere out in the Keys', cs: 'Loď někde na Keys' }, { 'brian-heder': 2 }],
    [{ en: 'A convertible with the bass turned up', cs: 'Kabriolet s naplno puštěnými basy' }, { 'boobie-ike': 2 }],
  ] },
  { q: { en: 'Someone owes you money.', cs: 'Někdo ti dluží peníze.' }, o: [
    [{ en: 'You talk first. Then you stop talking.', cs: 'Nejdřív mluvíš. Pak přestaneš.' }, { 'jason-duval': 2 }],
    [{ en: 'You show up in person and make it very clear', cs: 'Přijdeš osobně a řekneš to hodně jasně' }, { 'lucia-caminos': 2 }],
    [{ en: 'You already know where they live – and a lot more', cs: 'Už víš, kde bydlí – a ještě mnohem víc' }, { 'cal-hampton': 2 }],
    [{ en: 'Fine. They’ll pay double on the next deal.', cs: 'Dobře. Na příštím obchodu zaplatí dvojnásob.' }, { 'boobie-ike': 1, 'brian-heder': 1 }],
  ] },
  { q: { en: 'Your role in a crew?', cs: 'Tvoje role v partě?' }, o: [
    [{ en: 'Driver and muscle – whatever the job needs', cs: 'Řidič i svaly – cokoli práce zrovna potřebuje' }, { 'jason-duval': 2 }],
    [{ en: 'The one who never backs down', cs: 'Kdo nikdy necouvne' }, { 'lucia-caminos': 2 }],
    [{ en: 'The planner with the big score in mind', cs: 'Plánovač, který myslí na velký lup' }, { 'raul-bautista': 2 }],
    [{ en: 'Ears on everything – you hear it all first', cs: 'Uši všude – všechno slyšíš jako první' }, { 'cal-hampton': 2 }],
  ] },
  { q: { en: 'What matters most?', cs: 'Na čem ti záleží nejvíc?' }, o: [
    [{ en: 'Loyalty to your people', cs: 'Věrnost svým lidem' }, { 'lucia-caminos': 2, 'jason-duval': 1 }],
    [{ en: 'Being left alone to run things your way', cs: 'Aby tě nechali dělat věci po svém' }, { 'brian-heder': 2 }],
    [{ en: 'Money, status and a name in the city', cs: 'Peníze, postavení a jméno ve městě' }, { 'boobie-ike': 2 }],
    [{ en: 'The rush', cs: 'Adrenalin' }, { 'raul-bautista': 2 }],
  ] },
  { q: { en: 'Pick the soundtrack.', cs: 'Vyber si hudbu.' }, o: [
    [{ en: 'Classic rock on an old stereo', cs: 'Klasický rock ze starého rádia' }, { 'brian-heder': 2 }],
    [{ en: 'Local rap, all the way up', cs: 'Místní rap, naplno' }, { 'boobie-ike': 1, 'lucia-caminos': 1 }],
    [{ en: 'Late-night talk radio and wild theories', cs: 'Noční rádio s hovory a divokými teoriemi' }, { 'cal-hampton': 2 }],
    [{ en: 'Whatever’s on while you drive', cs: 'Cokoli, co zrovna hraje, když řídíš' }, { 'jason-duval': 1, 'raul-bautista': 1 }],
  ] },
  { q: { en: 'Trouble finds you. You…', cs: 'Najdou si tě problémy. Ty…' }, o: [
    [{ en: 'Stay calm, make a plan, then move', cs: 'Zůstaneš v klidu, uděláš plán a pak jednáš' }, { 'jason-duval': 2 }],
    [{ en: 'Hit first, ask questions later', cs: 'Udeříš první, ptáš se potom' }, { 'lucia-caminos': 2 }],
    [{ en: 'Disappear until it blows over', cs: 'Zmizíš, dokud se to neuklidní' }, { 'cal-hampton': 2 }],
    [{ en: 'Laugh it off and go bigger', cs: 'Zasměješ se tomu a jdeš do většího' }, { 'raul-bautista': 2 }],
  ] },
];
