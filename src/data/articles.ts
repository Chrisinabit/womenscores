import { brandName, siteUrl } from './site'

/**
 * Editorial content model.
 *
 * Aggregated RSS is what everyone else already publishes; these articles are the
 * part of the news section that only we can write. Add one entry here and the
 * routing, the news card, the JSON-LD and the document title all follow.
 *
 * A block is deliberately primitive — paragraphs, headings, lists and quotes.
 * That keeps the copy in data rather than JSX, so an article can be written
 * without touching a component.
 *
 * Publishing checklist, per article: fill the [bracketed] facts, delete
 * `draft: true`, add a <url> entry for /news/<slug> to public/sitemap.xml, then
 * deploy with `npm run build:prerender` (it writes dist/news/<slug>/index.html)
 * and request indexing in Search Console.
 */
export type ArticleBlock =
  | { type: 'paragraph'; text: string }
  | { type: 'heading'; text: string }
  | { type: 'list'; items: string[] }
  | { type: 'quote'; text: string; attribution?: string }

export type ArticleKind = 'Round-up' | 'Preview' | 'Explainer' | 'Feature'

export type Article = {
  slug: string
  title: string
  /** Standfirst. Doubles as the card summary and the meta description. */
  dek: string
  kind: ArticleKind
  author: string
  /** ISO date, published. */
  publishedAt: string
  /** ISO date, set whenever the copy is materially changed after publication. */
  updatedAt?: string
  competition?: { label: string; slug?: string }
  body: ArticleBlock[]
  /**
   * Drafts are excluded from the news list, the sitemap and all structured data,
   * and they carry a noindex tag. Remove this flag to publish.
   */
  draft?: boolean
}

const articles: Article[] = [
  {
    slug: 'uwcl-round-up-december-16',
    title: 'Russo Hat-Trick Fires Arsenal to Six, Bayern Stun Barcelona in Munich',
    dek: 'Alessia Russo scored three as Arsenal won 6–1 at Inter, Bayern beat Barcelona 4–2 with a first-half blitz, and del Castillo’s brace sealed a 6–1 at Roma: every result from Tuesday night into Wednesday.',
    kind: 'Round-up',
    author: 'WomenLiveScores desk',
    publishedAt: '2026-12-17',
    competition: { label: 'UEFA Women’s Champions League', slug: 'uwcl' },
    body: [
      {
        type: 'paragraph',
        text: 'The UEFA Women’s Champions League slate from Tuesday night into Wednesday delivered 34 goals across nine fixtures, headlined by a statement night in Bavaria where Bayern München ended Barcelona’s unbeaten start, and a hat-trick from Alessia Russo that turned a trip to Inter into a 6–1 rout. Here is every result, and the story each one told.',
      },
      { type: 'heading', text: 'The results' },
      {
        type: 'list',
        items: [
          'OL Lyonnes 2–0 Häcken Women — Yohannes (6), Paralluelo (88).',
          'Servette Chênois 0–1 Paris FC — Le Moguec (68).',
          'Køge 3–3 SL Benfica Women — Sakabe (4), Carusa (54), Nadim (64, 69); Sabastine (23), Davidson (90+5).',
          'Paris SG 1–0 Juventus Women — Kanjinga (37).',
          'Inter Milano 1–6 Arsenal Women — Bugeja (64); Maanum (2), Stanway (13), Russo (20, 51, 69), Blackstenius (90+3).',
          'OH Leuven 0–4 Chelsea Women — Thompson (17), Buchanan (24), Lasova (58), Sangita Brown (66).',
          'Roma Women 1–6 Real Madrid Women — Corelli (87); Schröder (21), Caruso (28), del Castillo (58, 78), Cristóbal (63), Bruun (85).',
          'FC Bayern München 4–2 Barcelona Women — Tanikawa (4), Bühl (6, 18), Imade (63); Guijarro (60), Pina (90+3).',
          'Manchester City 3–0 Austria Wien Women — Shaw (19), Wamser (59), Fowler (90+2).',
        ],
      },
      { type: 'heading', text: 'Bayern end Barcelona’s start with a first-half blitz' },
      {
        type: 'paragraph',
        text: 'The headline fixture of the night went the way of neither side’s pre-match script. Momoko Tanikawa scored inside four minutes and Klara Bühl completed a brace either side of the quarter-hour mark, putting Bayern 3–0 up before Barcelona had found any rhythm. Patri Guijarro pulled one back after the hour and Clàudia Pina added a stoppage-time consolation, but Bühl’s opening eighteen minutes had decided it. It is the most convincing statement win of Bayern’s campaign and a warning to everyone still chasing the league-phase pace.',
      },
      { type: 'heading', text: 'Russo takes over in Milan' },
      {
        type: 'paragraph',
        text: 'Arsenal’s trip to Inter became a procession after Frida Maanum’s second-minute strike and Georgia Stanway’s thirteenth-minute finish. Alessia Russo then settled the night with a hat-trick — 20th minute, 51st and 69th — before Emma Blackstenius added a stoppage-time insurance goal. Haley Bugeja’s 64th-minute reply for Inter was the only consolation for a side that offered almost no resistance to the competition’s most in-form attack.',
      },
      { type: 'heading', text: 'Real Madrid run riot in Rome' },
      {
        type: 'paragraph',
        text: 'Six goals away at Roma, and Athenea del Castillo was the difference — scoring in the 58th and 78th minutes to complete her brace. Signe Bruun added the sixth deep into stoppage time after Alice Corelli had pulled one back for the hosts in the 87th minute. Sara Schröder and Arianna Caruso had already put the game beyond doubt before the break, and Real Madrid’s return to the UWCL is beginning to look like a genuine threat.',
      },
      { type: 'heading', text: 'Chelsea and Lyon keep the favourites on track' },
      {
        type: 'paragraph',
        text: 'Chelsea made the trip to OH Leuven look routine, with Alyssa Thompson and Kadeisha Buchanan striking inside the opening twenty-five minutes and Nelly Lasova and Lola Sangita Brown adding second-half goals. OL Lyonnes were held longer than the scoreline suggests by Häcken, but Lily Yohannes’s sixth-minute opener and a Salma Paralluelo finish on 88 minutes saw the holders through. Paris FC edged Servette Chênois 1–0 through Anaële Le Moguec, Paris SG beat Juventus 1–0 thanks to Merveille Kanjinga’s 37th-minute goal, and Manchester City eased past Austria Wien 3–0 with Khadija Shaw, Carlotta Wamser and Mary Fowler on the scoresheet.',
      },
      { type: 'heading', text: 'Six-goal thriller in Copenhagen' },
      {
        type: 'paragraph',
        text: 'The match of the night for neutrals was Køge’s 3–3 draw with Benfica. Nadim struck twice in five second-half minutes to put the hosts ahead, only for Chandra Davidson to level it deep into stoppage time — 90+5 — after Yukina Sakabe, Kyra Carusa and Flourish Sabastine had all found the net earlier.',
      },
      { type: 'heading', text: 'What to watch next' },
      {
        type: 'paragraph',
        text: 'The league phase rolls on, and the run-in to the round of 16 gets decisive from here. Follow every fixture, live score, lineup and Player of the Match vote on our [Champions League](/competitions/uwcl) page, with kick-off times and where to watch in your region.',
      },
    ],
  },
  {
    slug: 'friday-round-up-december-11',
    title: 'Arsenal Ruthless at Goodison, Spurs Grab It Early and Bayern Run It to Five',
    dek: 'A third-minute winner at the other end, a four-goal second-half blitz in Merseyside and a statement night in Munich: Friday’s results, and what each of them changed.',
    kind: 'Round-up',
    author: 'WomenLiveScores desk',
    publishedAt: '2026-12-11',
    body: [
      {
        type: 'paragraph',
        text: 'Friday’s fixtures spanned two leagues and produced one comfortable evening for the champions-elect and two one-goal stories. Here is every result, and the one thing each of them moved.',
      },
      { type: 'heading', text: 'The results' },
      {
        type: 'list',
        items: [
          'FC Bayern München Women 5–0 Nürnberg Women (Frauen-Bundesliga) — Zadrazil (5), Imade (31), Dallmann (50), Tanikawa (72), Proost (76).',
          'Tottenham Women 1–0 Charlton Athletic Women (WSL) — Hanson (3).',
          'Everton Women 1–4 Arsenal Women (WSL) — Kitagawa (65); Hinds (11), Russo (60, 67), Foord (69).',
        ],
      },
      { type: 'heading', text: 'Bayern make it a clinic in Munich' },
      {
        type: 'paragraph',
        text: 'Bayesian’s five-goal win over Nürnberg was never in doubt after Sarah Zadrazil’s fifth-minute opener. Edna Imade doubled the lead before half-time, and second-half goals from Linda Dallmann, Momoko Tanikawa and Sophie Proost completed a routine evening against a Nürnberg side that never found an answer.',
      },
      { type: 'heading', text: 'Spurs’ early blow keeps the pressure on' },
      {
        type: 'paragraph',
        text: 'Kirsty Hanson’s third-minute finish was the only goal as Tottenham saw out a tense home win over Charlton. It moves Spurs further clear of the drop and keeps the scrutiny on Charlton, who are still searching for a first league win of the season.',
      },
      { type: 'heading', text: 'Arsenal’s second-half blitz turns the game' },
      {
        type: 'paragraph',
        text: 'Taylor Hinds gave Arsenal the lead at Everton just before the quarter-hour mark, and Hikaru Kitagawa pulled one back for the home side after the hour. Alessia Russo restored the two-goal margin within seven minutes — scoring twice in the space of seven second-half minutes — and Caitlin Foord sealed it late. It is the statement response Arsenal’s season has needed after a stuttering start.',
      },
      { type: 'heading', text: 'What to watch next' },
      {
        type: 'paragraph',
        text: 'The weekend slate is heavier: Chelsea host London City Lionesses, and Barcelona travel to Valencia in Liga F. Full schedules, kick-off times and where to watch are on our [WSL](/competitions/wsl), [Frauen-Bundesliga](/competitions/frauen-bundesliga) and [Liga F](/competitions/liga-f) pages.',
      },
    ],
  },
  {
    slug: 'saturday-round-up-december-12',
    title: 'Chelsea Crush London City as Barça and Real Madrid Keep the Chase On',
    dek: 'A five-goal Saturday in the WSL, a Grimm brace in Hoffenheim and late drama in Spain: every result from Matchday 14 across Europe’s top leagues.',
    kind: 'Round-up',
    author: 'WomenLiveScores desk',
    publishedAt: '2026-12-12',
    competition: { label: 'WSL', slug: 'wsl' },
    body: [
      {
        type: 'paragraph',
        text: 'Saturday delivered the heavyweights: Chelsea and Barcelona both won big, Real Madrid kept the Liga F chase alive with a third straight win, and Hoffenheim put five past Hamburg. Here is every result, and what each of them changed.',
      },
      { type: 'heading', text: 'The results' },
      {
        type: 'list',
        items: [
          'Chelsea Women 5–1 London City Lionesses Women (WSL) — Thompson (5), Kaptein (19), Carpenter (51), Beever-Jones (84); London City’s consolation came deep into stoppage time.',
          'Werder Bremen Women 1–2 Eintracht Frankfurt Women (Frauen-Bundesliga) — Mühlhaus (8); Ulbrich (45+4), Hipp (57).',
          'Hoffenheim Women 5–0 Hamburger SV Women (Frauen-Bundesliga) — Grimm (2, 90+3), Steiner (19), Fölmli (71), Hahn (73).',
          'Madrid CFF Women 1–1 FC Badalona Women (Liga F) — a fifth-round meeting of in-form sides ended all square in Madrid.',
          'Valencia Women 1–2 Barcelona Women (Liga F) — Sancho (44); Rosalía (16), Aitana Bonmatí (84).',
          'Alavés Women 2–3 Real Madrid Women (Liga F) — Sobrón (21), Brima (25); Caicedo (11), del Castillo (63), Cristóbal (85).',
        ],
      },
      { type: 'heading', text: 'Chelsea send a message at the top' },
      {
        type: 'paragraph',
        text: 'Five goals in 84 minutes, with Alyssa Thompson and Wieke Kaptein striking inside twenty minutes and Ellie Carpenter and Aggie Beever-Jones adding insurance after the break. London City pulled one back late, but Chelsea’s lead at the summit now looks the sort that stays.',
      },
      { type: 'heading', text: 'Grimm takes the Hoffenheim headline' },
      {
        type: 'paragraph',
        text: 'Janna Grimm scored inside two minutes and again in the third minute of stoppage time to complete her brace, as Hoffenheim recorded a commanding 5–0 win over Hamburg. In Germany’s other fixture, Eintracht Frankfurt came from behind to win at Werder Bremen — Larissa Mühlhaus’s eighth-minute goal had been cancelled out by Michelle Ulbrich’s first-half finish before Jenny Hipp put the visitors ahead.',
      },
      { type: 'heading', text: 'Barcelona and Real Madrid keep the Liga F race tight' },
      {
        type: 'paragraph',
        text: 'Aitana Bonmatí’s 84th-minute goal rescued the three points for Barcelona at Valencia, where Paula Sancho had pulled one back for the home side. Rosalía’s opener at the other end had given Barça the lead, and the lead was kept by the finest margin. Elsewhere, Real Madrid won 3–2 at Alavés — Athenea del Castillo and Silvia Cristóbal on the scoresheet — to keep the pressure on the leaders, while Madrid CFF and Badalona shared the spoils 1–1.',
      },
      { type: 'heading', text: 'What to watch next' },
      {
        type: 'paragraph',
        text: 'The title race now rests on consistency: every point dropped from here compounds. Follow every fixture, live score and Player of the Match vote on our [WSL](/competitions/wsl), [Frauen-Bundesliga](/competitions/frauen-bundesliga) and [Liga F](/competitions/liga-f) pages.',
      },
    ],
  },
  {
    slug: 'liga-f-matchday-13-round-up',
    title: 'Real Madrid Hit Eight and Barcelona Cruise in High-Scoring Tuesday Liga F Action',
    dek: '23 goals across five fixtures, an 8–0 Madrid derby and a 4–1 Catalan derby: everything from Liga F Matchday 13, and what it means for the title race.',
    kind: 'Round-up',
    author: 'WomenLiveScores desk',
    publishedAt: '2026-12-09',
    competition: { label: 'Liga F', slug: 'liga-f' },
    body: [
      {
        type: 'paragraph',
        text: 'Tuesday’s Matchday 13 slate in Spain’s Liga F delivered 23 goals across five fixtures, headlined by an emphatic 8–0 Madrid derby victory for Real Madrid Femenino, a comfortable 4–1 Catalan derby win for league leaders FC Barcelona Femení, and a narrow 1–0 triumph for Atlético de Madrid Femenino that keeps the title race tightly contested at the top of the table.',
      },
      { type: 'heading', text: 'Tuesday, December 8 — Liga F Matchday 13 results' },
      {
        type: 'list',
        items: [
          'Real Madrid Femenino 8–0 Madrid CFF — Real Madrid dismantled their local rivals in the highest-scoring home win of the 2026/27 campaign.',
          'FC Barcelona Femení 4–1 RCD Espanyol Femení — Barcelona extended their lead at the summit with a commanding three-goal derby win.',
          'FC Badalona Women 3–2 Valencia CF Femenino — Badalona edged a five-goal thriller to claim all three points on home turf.',
          'Athletic Club Femenino 2–2 Deportivo Alavés Gloriosas — Both sides traded goals in an entertaining four-goal stalemate in Bilbao.',
          'Atlético de Madrid Femenino 1–0 CD Tenerife Femenino — Atlético grinded out a disciplined clean-sheet victory to stay firmly inside the top three.',
        ],
      },
      { type: 'heading', text: '1. Real Madrid Send a Statement in the Madrid Derby' },
      {
        type: 'paragraph',
        text: 'Real Madrid Femenino produced the standout result of the season so far, overwhelming Madrid CFF 8–0 at the Estadio Alfredo Di Stéfano. The victory—matching the highest-scoring game of the 2026/27 Liga F campaign—moves Real Madrid to 30 points after 13 matches, keeping them four points behind Barcelona in second place.',
      },
      { type: 'heading', text: '2. Barcelona Maintain Control at the Top' },
      {
        type: 'paragraph',
        text: 'FC Barcelona Femení responded to title pressure with a clinical 4–1 win over city rivals RCD Espanyol Femení at the Estadi Johan Cruyff. With 11 wins from 13 outings and 52 goals scored already this season, Barcelona remain four points clear at the top of the Liga F standings.',
      },
      { type: 'heading', text: '3. Atlético Keep Pace While Badalona Win a Five-Goal Thriller' },
      {
        type: 'paragraph',
        text: 'Atlético de Madrid Femenino ensured the top three all collected maximum points on Tuesday, holding off CD Tenerife Femenino 1–0 to reach 28 points. Elsewhere, FC Badalona Women outlasted Valencia CF Femenino 3–2 in a back-and-forth contest, while Athletic Club Femenino and Deportivo Alavés Gloriosas shared the spoils in a 2–2 draw.',
      },
      { type: 'heading', text: 'What’s Next in Liga F (Matchday 14)' },
      {
        type: 'paragraph',
        text: 'Liga F returns quickly this weekend for Matchday 14.',
      },
      {
        type: 'list',
        items: [
          'Saturday, December 12: Madrid CFF host FC Badalona Women, Valencia CF Femenino welcome FC Barcelona Femení, and Deportivo Alavés Gloriosas face Real Madrid Femenino.',
          'Sunday, December 13: Real Sociedad Femenino meet Atlético de Madrid Femenino in one of the weekend’s headline fixtures.',
        ],
      },
      { type: 'heading', text: 'Follow every match live' },
      {
        type: 'paragraph',
        text: 'Follow every Liga F fixture, live score, and Player of the Match vote on [WomenLiveScores](/), or subscribe to your club’s fixture calendar so you never miss kick-off.',
      },
    ],
  },
  {
    slug: 'breakout-players-2026-27',
    title: 'Six breakout stars of the 2026/27 European season so far',
    dek: 'From a Birmingham City forward chasing the Golden Boot to Barcelona’s leading scorer, six players defining the campaign.',
    kind: 'Feature',
    author: 'WomenLiveScores desk',
    publishedAt: '2026-12-04',
    body: [
      {
        type: 'paragraph',
        text: 'As European women’s football pauses for the December international break, the first stretch of the 2026/27 club season has already produced some unforgettable individual performances. Alongside the established names, a group of attackers and playmakers have driven their clubs into title races and European contention. All figures below are after 11 WSL matches and 12 Liga F matchdays.',
      },
      { type: 'heading', text: '1. Océane Hurtré — Birmingham City' },
      {
        type: 'paragraph',
        text: 'Manchester City’s Khadija Shaw leads the WSL Golden Boot race with 13 goals, but the chase behind her belongs to a newly promoted side. Hurtré is joint-second on seven goals and has added two assists, and her movement in the final third and composure in front of goal have made her one of the most dangerous forwards in England this season.',
      },
      { type: 'heading', text: '2. Felicia Schröder — Real Madrid' },
      {
        type: 'paragraph',
        text: 'Real Madrid’s push to keep pace with Barcelona has been powered by Schröder. Eight league goals in 12 matchdays put her level with Caroline Graham Hansen and behind only Clàudia Pina and Synne Jensen, and she gives Madrid a reliable focal point in the big matches.',
      },
      { type: 'heading', text: '3. Victoria Pelova — Tottenham Hotspur' },
      {
        type: 'paragraph',
        text: 'Tottenham’s surge into the top five owes plenty to Pelova’s all-round midfield influence. Six league goals and three assists have come with a habit of linking midfield to attack and stepping up in decisive moments, exactly what Spurs need as they push for a European place.',
      },
      { type: 'heading', text: '4. Clàudia Pina — Barcelona' },
      {
        type: 'paragraph',
        text: 'Barcelona’s staggering offensive output — 48 goals in 12 league matches — has been spearheaded by Pina. She leads the Spanish top flight with 11 goals and has added four assists, moving from key rotation contributor to Barcelona’s most productive league finisher this term.',
      },
      { type: 'heading', text: '5. Signe Gaupset — Tottenham Hotspur' },
      {
        type: 'paragraph',
        text: 'Another driving force behind Tottenham’s high-scoring attack is Gaupset. With four goals and three assists already on the board, her creativity in tight spaces and directness in transition have helped make Spurs one of the most watchable sides in England.',
      },
      { type: 'heading', text: '6. Synne Jensen — Atlético Madrid' },
      {
        type: 'paragraph',
        text: 'Atlético Madrid sit third in Liga F, and Jensen’s finishing is a large part of why. Her 10 league goals are second only to Pina, and the cutting edge she provides has kept Atlético within touching distance of Real Madrid and Barcelona.',
      },
      { type: 'heading', text: 'Follow every goal live' },
      {
        type: 'paragraph',
        text: 'These numbers move every weekend. Follow live scores, lineups and updated tables for the [WSL](/competitions/wsl), [Liga F](/competitions/liga-f) and [Champions League](/competitions/uwcl), with where to watch in your region.',
      },
    ],
  },
  {
    slug: 'december-club-football-return-guide',
    title: 'Club football returns: title races, UWCL deciders and what to watch',
    dek: 'The December international break is over. Where the WSL, Liga F and Champions League races stand, and the fixtures that will shape them.',
    kind: 'Preview',
    author: 'WomenLiveScores desk',
    publishedAt: '2026-12-04',
    body: [
      {
        type: 'paragraph',
        text: 'As the December international break winds down, women’s club football across Europe jumps straight back into high-stakes action. Between domestic title battles in England and Spain and a decisive final night in the UEFA Women’s Champions League, the next two weeks will shape the rest of the 2026–27 season.',
      },
      { type: 'heading', text: 'WSL: a three-horse race at the top' },
      {
        type: 'paragraph',
        text: 'After 11 matches, Chelsea sit unbeaten at the summit on 27 points, two clear of Manchester City on 25. The surprise of the season sits third: London City Lionesses have 23 points and the league’s best attack, with 31 goals.',
      },
      {
        type: 'paragraph',
        text: 'Behind them, Manchester United (21 points) and Tottenham Hotspur (20) are firmly in the hunt for European qualification, while Arsenal sit sixth on 15 after drawing six of their opening 11 fixtures. At the foot of the table Charlton Athletic are still searching for a first win, on a single point, five behind 13th-placed Birmingham City.',
      },
      { type: 'heading', text: 'What to watch when the WSL resumes' },
      {
        type: 'list',
        items: [
          'Chelsea v London City Lionesses — the headline fixture of the restart pits the league’s meanest defence, Chelsea with five goals conceded all season, against its deadliest attack. A Chelsea win creates breathing room at the top; an upset blows the title race open.',
          'Arsenal’s search for consistency — six points off fourth and eight off the top three, Arsenal cannot afford another sluggish draw, starting with Everton.',
          'Manchester City applying pressure — two points back, City visit Crystal Palace knowing a Chelsea slip in London could hand them first place before the winter break.',
        ],
      },
      { type: 'heading', text: 'Champions League: final-night drama in sight' },
      {
        type: 'paragraph',
        text: 'Five of the six league-phase matchdays are complete. Under the 18-team format only the top four go straight into the quarter-finals; teams finishing fifth to 12th drop into two-legged knockout play-offs.',
      },
      {
        type: 'paragraph',
        text: 'Barcelona and OL Lyonnes lead on 13 points apiece with identical records of four wins and a draw, and goal differences of +23 and +22. Bayern Munich and Chelsea hold the last two automatic places on 11, and Chelsea are yet to concede a goal in Europe this season.',
      },
      {
        type: 'paragraph',
        text: 'Manchester City, Real Madrid and Juventus sit on nine points, with Arsenal on eight — all close enough to reach the top four on the final night.',
      },
      { type: 'heading', text: 'What to watch on matchday 6' },
      {
        type: 'list',
        items: [
          'Bayern Munich v Barcelona — Bayern face the ultimate test at home. Anything less than a win leaves them open to being overtaken by Manchester City or Real Madrid for a direct quarter-final place.',
          'The Parisian clubs on the brink — Paris Saint-Germain (11th) and Paris FC (12th) hold the last two play-off spots on five points, one clear of HB Køge and Inter on four. One slip sends a French heavyweight out before the knockouts.',
        ],
      },
      { type: 'heading', text: 'Liga F: Barcelona lead ahead of a derby-filled restart' },
      {
        type: 'paragraph',
        text: 'In Spain, Barcelona are the team to beat after 12 matchdays: 31 points, 48 goals scored and a goal difference of +42. Real Madrid (27) and Atlético Madrid (25) are keeping pace, with Madrid CFF fourth on 20.',
      },
      {
        type: 'paragraph',
        text: 'The relegation fight is tight — two points separate 10th-placed Deportivo Abanca on 12 from 15th-placed Sevilla on 10, with Valencia bottom on seven.',
      },
      { type: 'heading', text: 'What to watch when Liga F resumes' },
      {
        type: 'list',
        items: [
          'Two derbies straight away — Liga F is the first major European league back, with Barcelona hosting Espanyol in the Catalan derby and Real Madrid meeting Madrid CFF in the capital.',
          'Six-pointers at the bottom — with four teams locked on 12 points just above the drop, every point in December matters for Sevilla and Valencia.',
        ],
      },
      { type: 'heading', text: 'Follow every match live' },
      {
        type: 'paragraph',
        text: 'Every goal, lineup and table update is on our [WSL](/competitions/wsl), [Champions League](/competitions/uwcl) and [Liga F](/competitions/liga-f) pages, with kick-off times and where to watch in your region.',
      },
    ],
  },
  {
    slug: 'wsl-matchweek-round-up',
    title: 'WSL matchweek round-up: what the weekend changed',
    dek: "Every result from the weekend's Women's Super League fixtures, the table as it stands, and the one thing each result moved.",
    kind: 'Round-up',
    author: 'WomenLiveScores desk',
    publishedAt: '2026-12-01',
    competition: { label: 'WSL', slug: 'wsl' },
    draft: true,
    body: [
      {
        type: 'paragraph',
        text: 'The WSL returned after the international break with [N] fixtures across the weekend, and the top of the table moved again. Here is every result, the table as it stands, and what each of them changed.',
      },
      { type: 'heading', text: 'The results' },
      {
        type: 'list',
        items: [
          '[Home] [score] [Away] — [goalscorers and minutes]',
          '[Home] [score] [Away] — [goalscorers and minutes]',
          '[Home] [score] [Away] — [goalscorers and minutes]',
        ],
      },
      { type: 'heading', text: 'What changed at the top' },
      {
        type: 'paragraph',
        text: '[Two or three sentences on the side that gained most from the weekend, and the side that lost ground. Name the gap in points, not just the position.]',
      },
      { type: 'heading', text: 'The talking point' },
      {
        type: 'paragraph',
        text: '[One paragraph on the moment people will still be discussing on Monday — a red card, a late winner, a goalkeeping error, a record attendance. Say what happened and why it matters, in your own words.]',
      },
      { type: 'heading', text: 'What to watch next' },
      {
        type: 'paragraph',
        text: 'Matchweek [N] opens on [date]. [One sentence on the fixture with the most at stake.] The full schedule, kick-off times and where to watch each match are on the [WSL competition page](/competitions/wsl).',
      },
    ],
  },
  {
    slug: 'uwcl-league-phase-explained',
    title: "The UEFA Women's Champions League format, explained",
    dek: 'Who plays who, how many teams advance, and what happens in the knockout rounds — the competition structure without the jargon.',
    kind: 'Explainer',
    author: 'WomenLiveScores desk',
    publishedAt: '2026-12-01',
    competition: { label: 'UEFA Women’s Champions League', slug: 'uwcl' },
    draft: true,
    body: [
      {
        type: 'paragraph',
        text: "The Women's Champions League has changed shape more than once in the last few seasons, which makes the standings table hard to read at a glance. Here is the structure as it stands, and what the numbers mean.",
      },
      { type: 'heading', text: 'The league phase' },
      {
        type: 'paragraph',
        text: '[Describe the current phase: how many clubs enter, how many matches each plays, and whether fixtures are drawn or seeded. Replace this paragraph with the season-specific detail — check the format against the official competition regulations before publishing.]',
      },
      { type: 'heading', text: 'What the table means' },
      {
        type: 'list',
        items: [
          'Positions [1–N] advance directly to [round].',
          'Positions [N–M] go into [play-off round].',
          'Positions below that are eliminated, with [any qualification consequence].',
        ],
      },
      { type: 'heading', text: 'Reading the standings on this site' },
      {
        type: 'paragraph',
        text: 'The [competition page](/competitions/uwcl) shows the live table, each club’s remaining fixtures and where the matches are being broadcast in each territory. Standings update from our data provider as results arrive — see [how our data is sourced](/about) for what that means in practice.',
      },
    ],
  },
]

/** Newest first — the order used by the news list and any "latest" surface. */
const byNewest = (a: Article, b: Article) => b.publishedAt.localeCompare(a.publishedAt)

export const publishedArticles = articles.filter((article) => !article.draft).sort(byNewest)

/** Only surfaced in development, so a half-written article can be reviewed before it ships. */
export const draftArticles = articles.filter((article) => article.draft).sort(byNewest)

export function getArticle(slug: string) {
  return articles.find((article) => article.slug === slug)
}

export function articleUrl(slug: string) {
  return `${siteUrl}/news/${slug}`
}

/**
 * The Article entity for a page. Shared by the runtime route and the build-time
 * prerenderer so the two can never drift apart. Nothing is emitted for a draft.
 */
export function articleJsonLd(article: Article): Record<string, unknown> | null {
  if (article.draft) return null

  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: article.title,
    description: article.dek,
    datePublished: article.publishedAt,
    dateModified: article.updatedAt ?? article.publishedAt,
    author: { '@type': 'Organization', name: article.author, url: siteUrl },
    publisher: {
      '@type': 'Organization',
      name: brandName,
      url: siteUrl,
      logo: {
        '@type': 'ImageObject',
        url: `${siteUrl}/apple-touch-icon.png`,
        width: 180,
        height: 180,
      },
    },
    mainEntityOfPage: { '@type': 'WebPage', '@id': articleUrl(article.slug) },
    articleSection: article.competition?.label ?? article.kind,
    inLanguage: 'en',
    isAccessibleForFree: true,
  }
}

/** ~200 words per minute, floored at 1 so a short piece still reads as an article. */
export function readingMinutes(article: Article) {
  const words = article.body.reduce((total, block) => {
    if (block.type === 'list') return total + block.items.join(' ').split(/\s+/).length
    return total + block.text.split(/\s+/).length
  }, 0)

  return Math.max(1, Math.round(words / 200))
}

export function formatArticleDate(value: string) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return 'Date unavailable'

  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}
