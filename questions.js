/**
 * questions.js — Cric Four Question Bank
 *
 * Format for each question:
 * {
 *   question  : string   — the question text
 *   options   : string[] — exactly 4 answer strings (index 0-3)
 *   answerIndex: number  — 0-based index of the correct option
 *   difficulty: 'easy' | 'medium' | 'hard'
 *   category  : 'IPL' | 'World Cups' | 'Test records' | 'Rules and terminology' | 'Legendary players' | 'Stadiums and trivia'
 * }
 *
 * To add new questions just push another object into the array below.
 * Keep answerIndex matching the ORIGINAL options array — the game will
 * shuffle presentation order while tracking the correct answer separately.
 *
 * Guidelines for contributors:
 *  - Only include well-established facts that will not go stale.
 *  - Avoid "current record holder" or "reigning champion" phrasings.
 *  - Cite difficulty honestly: easy = widely known, medium = regular fan,
 *    hard = trivia enthusiast.
 */

const QUESTION_BANK = [

  /* ─────────────────────────── IPL ─────────────────────────── */

  {
    question: "Which team won the inaugural IPL tournament in 2008?",
    options: ["Rajasthan Royals", "Chennai Super Kings", "Mumbai Indians", "Delhi Daredevils"],
    answerIndex: 0,
    difficulty: "easy",
    category: "IPL"
  },
  {
    question: "Who was named the Player of the Tournament in the first IPL season (2008)?",
    options: ["Shane Watson", "Adam Gilchrist", "Brendon McCullum", "Yusuf Pathan"],
    answerIndex: 2,
    difficulty: "medium",
    category: "IPL"
  },
  {
    question: "Which stadium hosted the first ever IPL match in 2008?",
    options: ["Eden Gardens, Kolkata", "Wankhede Stadium, Mumbai", "M. Chinnaswamy Stadium, Bengaluru", "M.A. Chidambaram Stadium, Chennai"],
    answerIndex: 3,
    difficulty: "medium",
    category: "IPL"
  },
  {
    question: "Which IPL franchise has won the most IPL titles (up to 2023)?",
    options: ["Chennai Super Kings", "Mumbai Indians", "Kolkata Knight Riders", "Sunrisers Hyderabad"],
    answerIndex: 1,
    difficulty: "easy",
    category: "IPL"
  },
  {
    question: "Who holds the record for most sixes in IPL history (up to 2023)?",
    options: ["Rohit Sharma", "MS Dhoni", "Chris Gayle", "AB de Villiers"],
    answerIndex: 2,
    difficulty: "medium",
    category: "IPL"
  },
  {
    question: "What is the maximum number of overs an IPL bowler can bowl in a single match?",
    options: ["3", "4", "5", "6"],
    answerIndex: 1,
    difficulty: "easy",
    category: "IPL"
  },
  {
    question: "Which IPL team was formerly known as 'Delhi Daredevils'?",
    options: ["Delhi Capitals", "Delhi Bulls", "Delhi Dynamos", "Delhi Warriors"],
    answerIndex: 0,
    difficulty: "easy",
    category: "IPL"
  },
  {
    question: "Who scored the first century in IPL history?",
    options: ["Sachin Tendulkar", "Brendon McCullum", "David Warner", "Virender Sehwag"],
    answerIndex: 1,
    difficulty: "hard",
    category: "IPL"
  },
  {
    question: "In which year did the IPL introduce the Decision Review System (DRS)?",
    options: ["2017", "2018", "2019", "2020"],
    answerIndex: 2,
    difficulty: "hard",
    category: "IPL"
  },
  {
    question: "Which cricketer scored 175* in the IPL — the highest individual score in the tournament's history (up to 2023)?",
    options: ["Chris Gayle", "Brendon McCullum", "MS Dhoni", "AB de Villiers"],
    answerIndex: 0,
    difficulty: "medium",
    category: "IPL"
  },

  /* ─────────────────────────── World Cups ─────────────────────────── */

  {
    question: "Which country won the first Cricket World Cup in 1975?",
    options: ["Australia", "England", "West Indies", "India"],
    answerIndex: 2,
    difficulty: "easy",
    category: "World Cups"
  },
  {
    question: "Who hit the famous six off the last ball to win India the 2011 Cricket World Cup?",
    options: ["Virat Kohli", "Yuvraj Singh", "MS Dhoni", "Suresh Raina"],
    answerIndex: 2,
    difficulty: "easy",
    category: "World Cups"
  },
  {
    question: "Which country hosted the 1987 Cricket World Cup, the first held outside England?",
    options: ["Australia and New Zealand", "India and Pakistan", "South Africa and Zimbabwe", "West Indies and Barbados"],
    answerIndex: 1,
    difficulty: "medium",
    category: "World Cups"
  },
  {
    question: "In the 2019 ODI World Cup final, England won a 'Super Over' against New Zealand. What was the unique tiebreaker used?",
    options: ["Coin toss", "Boundary count", "Run rate", "Third umpire decision"],
    answerIndex: 1,
    difficulty: "hard",
    category: "World Cups"
  },
  {
    question: "Who is the only batsman to score two centuries in a single World Cup knockout match (excluding group stages)?",
    options: ["Sachin Tendulkar", "Martin Guptill", "Rohit Sharma", "Kumar Sangakkara"],
    answerIndex: 3,
    difficulty: "hard",
    category: "World Cups"
  },
  {
    question: "Which team won the 2007 ICC World Twenty20 — the first ever T20 World Cup?",
    options: ["Pakistan", "Australia", "India", "South Africa"],
    answerIndex: 2,
    difficulty: "easy",
    category: "World Cups"
  },
  {
    question: "Who holds the record for the highest individual score in a World Cup match (215 runs)?",
    options: ["Chris Gayle", "Martin Guptill", "Rohit Sharma", "Sachin Tendulkar"],
    answerIndex: 1,
    difficulty: "medium",
    category: "World Cups"
  },
  {
    question: "Australia won the 2003 ODI World Cup without losing a single match. Who did they beat in the final?",
    options: ["Pakistan", "South Africa", "India", "Sri Lanka"],
    answerIndex: 2,
    difficulty: "medium",
    category: "World Cups"
  },
  {
    question: "Which country hosted the very first Cricket World Cup in 1975?",
    options: ["Australia", "England", "India", "West Indies"],
    answerIndex: 1,
    difficulty: "easy",
    category: "World Cups"
  },
  {
    question: "Who was the top run-scorer in the 2015 ODI World Cup?",
    options: ["AB de Villiers", "Kumar Sangakkara", "Martin Guptill", "David Warner"],
    answerIndex: 1,
    difficulty: "hard",
    category: "World Cups"
  },

  /* ─────────────────────────── Test records ─────────────────────────── */

  {
    question: "Who holds the record for the highest individual score in Test cricket?",
    options: ["Brian Lara", "Don Bradman", "Sachin Tendulkar", "Matthew Hayden"],
    answerIndex: 0,
    difficulty: "easy",
    category: "Test records"
  },
  {
    question: "What is Don Bradman's remarkable career Test batting average?",
    options: ["79.22", "89.78", "99.94", "95.41"],
    answerIndex: 2,
    difficulty: "easy",
    category: "Test records"
  },
  {
    question: "Who was the first bowler to take 800 Test wickets?",
    options: ["Shane Warne", "Glenn McGrath", "Muttiah Muralitharan", "Anil Kumble"],
    answerIndex: 2,
    difficulty: "easy",
    category: "Test records"
  },
  {
    question: "What is the highest team score ever recorded in Test cricket?",
    options: ["952/6 by Sri Lanka", "903/7 by England", "849 by England", "952/6d by Sri Lanka"],
    answerIndex: 0,
    difficulty: "hard",
    category: "Test records"
  },
  {
    question: "Who holds the record for the fastest Test century (in terms of balls faced)?",
    options: ["Brendon McCullum", "Viv Richards", "Misbah-ul-Haq", "Adam Gilchrist"],
    answerIndex: 0,
    difficulty: "medium",
    category: "Test records"
  },
  {
    question: "Which cricketer scored 100 international centuries across all formats?",
    options: ["Ricky Ponting", "Brian Lara", "Sachin Tendulkar", "Kumar Sangakkara"],
    answerIndex: 2,
    difficulty: "easy",
    category: "Test records"
  },
  {
    question: "What is the highest partnership ever recorded in Test cricket?",
    options: ["576 runs", "624 runs", "659 runs", "721 runs"],
    answerIndex: 0,
    difficulty: "hard",
    category: "Test records"
  },
  {
    question: "Who was the first cricketer to score a triple century in Test cricket?",
    options: ["Don Bradman", "Wally Hammond", "Andy Sandham", "Len Hutton"],
    answerIndex: 2,
    difficulty: "hard",
    category: "Test records"
  },
  {
    question: "Which Test-playing nation has the most Test match victories in history (up to 2023)?",
    options: ["India", "England", "West Indies", "Australia"],
    answerIndex: 3,
    difficulty: "medium",
    category: "Test records"
  },
  {
    question: "Who took all 10 wickets in a single Test innings — a feat achieved by both Anil Kumble and Jim Laker?",
    options: ["Both are correct", "Only Anil Kumble", "Only Jim Laker", "Neither — the record is 9 wickets"],
    answerIndex: 0,
    difficulty: "hard",
    category: "Test records"
  },

  /* ─────────────────────────── Rules and terminology ─────────────────────────── */

  {
    question: "In cricket, what is a 'duck'?",
    options: ["A score of zero runs", "A wide ball", "A no-ball delivery", "A six hit over the boundary"],
    answerIndex: 0,
    difficulty: "easy",
    category: "Rules and terminology"
  },
  {
    question: "What does the term 'LBW' stand for in cricket?",
    options: ["Left Before Wicket", "Leg Before Wicket", "Length Ball Wide", "Leg Behind Wicket"],
    answerIndex: 1,
    difficulty: "easy",
    category: "Rules and terminology"
  },
  {
    question: "How many players are on a cricket team?",
    options: ["9", "10", "11", "12"],
    answerIndex: 2,
    difficulty: "easy",
    category: "Rules and terminology"
  },
  {
    question: "What is a 'Maiden over' in cricket?",
    options: ["An over bowled by a female cricketer", "An over in which no runs are scored off the bat", "An over with all wides", "The first over of a Test match"],
    answerIndex: 1,
    difficulty: "easy",
    category: "Rules and terminology"
  },
  {
    question: "What is a 'hat-trick' in cricket?",
    options: ["Three consecutive sixes", "Three wickets in three consecutive balls", "Scoring 50 runs off three overs", "Bowling three maidens in a row"],
    answerIndex: 1,
    difficulty: "easy",
    category: "Rules and terminology"
  },
  {
    question: "In cricket, what is the 'Duckworth-Lewis-Stern (DLS) method' used for?",
    options: ["Calculating net run rate", "Revising targets in rain-interrupted matches", "Reviewing caught-behind decisions", "Assessing pitch conditions"],
    answerIndex: 1,
    difficulty: "medium",
    category: "Rules and terminology"
  },
  {
    question: "What is a 'Googly' in cricket?",
    options: ["A fast bouncer delivery", "An off-spin delivery that turns the other way", "A leg-spin delivery that turns the other way", "A slow full toss"],
    answerIndex: 2,
    difficulty: "medium",
    category: "Rules and terminology"
  },
  {
    question: "In limited-overs cricket, what is a 'Powerplay'?",
    options: ["A period when only 2 fielders can be outside the 30-yard circle", "A bonus over awarded after a wicket", "The first 6 overs where fielding restrictions apply", "A free hit awarded after a no-ball"],
    answerIndex: 2,
    difficulty: "medium",
    category: "Rules and terminology"
  },
  {
    question: "What is 'Obstructing the field' in cricket?",
    options: ["A fielder illegally stopping the ball", "A batsman wilfully interfering with a fielder", "The captain refusing a DRS review", "A no-ball bowled deliberately"],
    answerIndex: 1,
    difficulty: "hard",
    category: "Rules and terminology"
  },
  {
    question: "What is the official length of a cricket pitch from stump to stump?",
    options: ["18 yards", "20 yards", "22 yards", "24 yards"],
    answerIndex: 2,
    difficulty: "easy",
    category: "Rules and terminology"
  },

  /* ─────────────────────────── Legendary players ─────────────────────────── */

  {
    question: "Which legendary West Indian batsman is famous for the quote 'cricket is a game that the whole of England plays, but only the West Indies wins'?",
    options: ["Clive Lloyd", "Viv Richards", "Garfield Sobers", "Gordon Greenidge"],
    answerIndex: 2,
    difficulty: "hard",
    category: "Legendary players"
  },
  {
    question: "Sir Garfield Sobers is the only player in Test history to hit six sixes in a single over. Who was the bowler?",
    options: ["Brian Close", "Malcolm Nash", "John Snow", "Derek Underwood"],
    answerIndex: 1,
    difficulty: "hard",
    category: "Legendary players"
  },
  {
    question: "Which English player is nicknamed 'The Butcher of Bridgetown' and held the world record Test score before Brian Lara?",
    options: ["Geoffrey Boycott", "Ian Botham", "Len Hutton", "Graeme Gooch"],
    answerIndex: 2,
    difficulty: "hard",
    category: "Legendary players"
  },
  {
    question: "Shane Warne is credited with the 'Ball of the Century'. Against which batsman was it bowled?",
    options: ["Graham Gooch", "Mike Gatting", "Allan Lamb", "Derek Pringle"],
    answerIndex: 1,
    difficulty: "medium",
    category: "Legendary players"
  },
  {
    question: "Which Indian cricketer is nicknamed 'The Wall' for his defensive technique?",
    options: ["VVS Laxman", "Sourav Ganguly", "Rahul Dravid", "Anil Kumble"],
    answerIndex: 2,
    difficulty: "easy",
    category: "Legendary players"
  },
  {
    question: "Which cricketer holds the record for the most Test runs scored in career history (up to 2023)?",
    options: ["Ricky Ponting", "Kumar Sangakkara", "Sachin Tendulkar", "Mahela Jayawardena"],
    answerIndex: 2,
    difficulty: "easy",
    category: "Legendary players"
  },
  {
    question: "Which Australian bowler took 708 Test wickets — the second highest in history?",
    options: ["Dennis Lillee", "Brett Lee", "Jason Gillespie", "Shane Warne"],
    answerIndex: 3,
    difficulty: "medium",
    category: "Legendary players"
  },
  {
    question: "Wasim Akram of Pakistan is widely regarded as the greatest exponent of which bowling skill?",
    options: ["Off-spin", "Reverse swing", "Leg-spin", "Leg-cutters"],
    answerIndex: 1,
    difficulty: "medium",
    category: "Legendary players"
  },
  {
    question: "Which cricketer famously scored a century on Test debut as a 17-year-old — later becoming England's youngest ever centurion?",
    options: ["Ben Stokes", "Joe Root", "Brian Close", "Denis Compton"],
    answerIndex: 3,
    difficulty: "hard",
    category: "Legendary players"
  },
  {
    question: "Who captained West Indies to their back-to-back World Cup victories in 1975 and 1979?",
    options: ["Viv Richards", "Clive Lloyd", "Gordon Greenidge", "Desmond Haynes"],
    answerIndex: 1,
    difficulty: "medium",
    category: "Legendary players"
  },

  /* ─────────────────────────── Stadiums and trivia ─────────────────────────── */

  {
    question: "What is the capacity of the Narendra Modi Stadium in Ahmedabad — the world's largest cricket stadium?",
    options: ["90,000", "1,10,000", "1,32,000", "1,15,000"],
    answerIndex: 2,
    difficulty: "medium",
    category: "Stadiums and trivia"
  },
  {
    question: "Which iconic cricket ground is known as the 'Home of Cricket'?",
    options: ["The Oval, London", "Edgbaston, Birmingham", "Lord's, London", "Headingley, Leeds"],
    answerIndex: 2,
    difficulty: "easy",
    category: "Stadiums and trivia"
  },
  {
    question: "In which city is Eden Gardens cricket stadium located?",
    options: ["Mumbai", "Chennai", "Delhi", "Kolkata"],
    answerIndex: 3,
    difficulty: "easy",
    category: "Stadiums and trivia"
  },
  {
    question: "The MCG (Melbourne Cricket Ground) is famous for hosting the Boxing Day Test. On which date does it start?",
    options: ["December 24", "December 25", "December 26", "December 27"],
    answerIndex: 2,
    difficulty: "easy",
    category: "Stadiums and trivia"
  },
  {
    question: "What is the name of the famous slope at Lord's Cricket Ground?",
    options: ["The Pavilion Dip", "The Lord's Gradient", "The Nursery Slope", "No official name — it is simply 'The Slope'"],
    answerIndex: 3,
    difficulty: "hard",
    category: "Stadiums and trivia"
  },
  {
    question: "Which cricketer has a stand named after him at the Wankhede Stadium in Mumbai?",
    options: ["Sachin Tendulkar", "Sunil Gavaskar", "Vinoo Mankad", "Polly Umrigar"],
    answerIndex: 0,
    difficulty: "medium",
    category: "Stadiums and trivia"
  },
  {
    question: "The Kingsmead Stadium is located in which South African city?",
    options: ["Cape Town", "Johannesburg", "Durban", "Pretoria"],
    answerIndex: 2,
    difficulty: "hard",
    category: "Stadiums and trivia"
  },
  {
    question: "What unique feature does the WACA Ground in Perth have that affects play?",
    options: ["A river running alongside the pitch", "An extremely fast and bouncy pitch", "An underground drainage system visible from above", "A rotating media centre"],
    answerIndex: 1,
    difficulty: "medium",
    category: "Stadiums and trivia"
  },
  {
    question: "Which Test ground in the Caribbean is nicknamed 'The Kensington Oval'?",
    options: ["Bridgetown, Barbados", "Port of Spain, Trinidad", "Kingston, Jamaica", "St John's, Antigua"],
    answerIndex: 0,
    difficulty: "medium",
    category: "Stadiums and trivia"
  },
  {
    question: "In cricket folklore, what is the significance of the ashes urn contested in the England vs Australia Test series?",
    options: ["It contains the ashes of a stumped bail from the first match", "It symbolises the death of English cricket after Australia's first win on English soil in 1882", "It holds a lock of WG Grace's beard", "It was a gift from the Australian Cricket Board in 1878"],
    answerIndex: 1,
    difficulty: "medium",
    category: "Stadiums and trivia"
  },

  /* ─────────── Extra questions to exceed 60 total ─────────── */

  {
    question: "Which format of cricket lasts a maximum of one day per innings with 50 overs per side?",
    options: ["Test match", "T20 International", "One Day International (ODI)", "The Hundred"],
    answerIndex: 2,
    difficulty: "easy",
    category: "Rules and terminology"
  },
  {
    question: "What does 'DRS' stand for in cricket?",
    options: ["Duckworth Review System", "Decision Review System", "Direct Referral System", "Digital Replay System"],
    answerIndex: 1,
    difficulty: "easy",
    category: "Rules and terminology"
  },
  {
    question: "Who was the first Indian captain to lead India to a Test series win in Australia in 2018-19?",
    options: ["MS Dhoni", "Sourav Ganguly", "Virat Kohli", "Rahul Dravid"],
    answerIndex: 2,
    difficulty: "medium",
    category: "Legendary players"
  },
  {
    question: "Which country was the first to introduce coloured clothing and white balls in One Day Internationals?",
    options: ["India", "England", "Australia", "West Indies"],
    answerIndex: 2,
    difficulty: "hard",
    category: "Stadiums and trivia"
  },
  {
    question: "In cricket, what is a 'chinaman' delivery?",
    options: ["A fast yorker from a left-arm pace bowler", "An off-break bowled by a left-arm wrist spinner", "A leg-break bowled by a right-arm wrist spinner", "A slow full toss disguised as a googly"],
    answerIndex: 1,
    difficulty: "hard",
    category: "Rules and terminology"
  },

  /* ─────────── Cric Four additions — 16 more questions (total 82) ─────────── */

  {
    question: "What is a 'Super Over' in cricket?",
    options: ["An extra over bowled after a rain delay", "A one-over-per-side tiebreaker in limited-overs matches", "A free batting over after a no-ball wicket", "An over where any fielder can bowl"],
    answerIndex: 1,
    difficulty: "easy",
    category: "Rules and terminology"
  },
  {
    question: "Which cricketer famously hit six sixes in a single over in a T20 International match in 2007?",
    options: ["Yuvraj Singh", "Chris Gayle", "MS Dhoni", "Andrew Symonds"],
    answerIndex: 0,
    difficulty: "easy",
    category: "Legendary players"
  },
  {
    question: "What is the highest team score ever made in a T20 International match (up to 2023)?",
    options: ["278/3", "263/3", "260/6", "255/4"],
    answerIndex: 0,
    difficulty: "hard",
    category: "Test records"
  },
  {
    question: "In ODI cricket, the 'Powerplay 2' (overs 11–40) allows how many fielders outside the 30-yard circle?",
    options: ["3", "4", "5", "6"],
    answerIndex: 2,
    difficulty: "hard",
    category: "Rules and terminology"
  },
  {
    question: "Which Pakistan spinner took a hat-trick in the 1999 Cricket World Cup against Zimbabwe?",
    options: ["Saqlain Mushtaq", "Wasim Akram", "Shoaib Akhtar", "Mushtaq Ahmed"],
    answerIndex: 0,
    difficulty: "hard",
    category: "World Cups"
  },
  {
    question: "Who was the first wicket-keeper to score 10,000 Test runs?",
    options: ["Adam Gilchrist", "Kumar Sangakkara", "MS Dhoni", "Mark Boucher"],
    answerIndex: 1,
    difficulty: "medium",
    category: "Legendary players"
  },
  {
    question: "What is the standard height of the stumps in cricket?",
    options: ["27 inches", "28 inches", "29 inches", "30 inches"],
    answerIndex: 2,
    difficulty: "hard",
    category: "Rules and terminology"
  },
  {
    question: "Which Test-playing nation joined as the 12th Full Member of the ICC in 2017?",
    options: ["Afghanistan", "Ireland", "Nepal", "United Arab Emirates"],
    answerIndex: 1,
    difficulty: "medium",
    category: "Stadiums and trivia"
  },
  {
    question: "Who holds the record for the most catches taken by a fielder (non-wicket-keeper) in Test cricket history?",
    options: ["Rahul Dravid", "Ricky Ponting", "Jacques Kallis", "Mahela Jayawardena"],
    answerIndex: 1,
    difficulty: "medium",
    category: "Test records"
  },
  {
    question: "In which year was the Indian Premier League (IPL) founded?",
    options: ["2006", "2007", "2008", "2009"],
    answerIndex: 2,
    difficulty: "easy",
    category: "IPL"
  },
  {
    question: "What term describes when a batsman is dismissed without facing a ball (e.g., run out from the non-striker's end before play)?",
    options: ["Retired hurt", "Obstructing the field", "Handled the ball", "Mankad"],
    answerIndex: 3,
    difficulty: "medium",
    category: "Rules and terminology"
  },
  {
    question: "Which country won the inaugural ICC World Test Championship final held in 2021?",
    options: ["India", "Australia", "New Zealand", "England"],
    answerIndex: 2,
    difficulty: "medium",
    category: "World Cups"
  },
  {
    question: "Who is the only cricketer to have played in both the Cricket World Cup and the FIFA World Cup?",
    options: ["Viv Richards", "Andy Flower", "Imran Khan", "Clive Lloyd"],
    answerIndex: 0,
    difficulty: "hard",
    category: "Legendary players"
  },
  {
    question: "What is the name of the annual domestic T20 competition in England?",
    options: ["The Vitality Blast", "The Natwest Trophy", "The Royal London Cup", "The Sheffield Shield"],
    answerIndex: 0,
    difficulty: "medium",
    category: "Stadiums and trivia"
  },
  {
    question: "In Test cricket, which fielding position is directly behind the batsman on the leg side?",
    options: ["Fine leg", "Square leg", "Long leg", "Short leg"],
    answerIndex: 1,
    difficulty: "easy",
    category: "Rules and terminology"
  },
  {
    question: "Which two nations contested the very first Test match ever played, in 1877?",
    options: ["England and South Africa", "England and Australia", "Australia and India", "England and West Indies"],
    answerIndex: 1,
    difficulty: "easy",
    category: "Test records",
    topics: ["team", "test"]
  },

  /* ─────────── Expanded Bank: Players, Teams, Leagues, Formats & General ─────────── */

  {
    question: "Who was the first batsman to score a double century (200*) in Men's ODI cricket?",
    options: ["Virender Sehwag", "Sachin Tendulkar", "Rohit Sharma", "Chris Gayle"],
    answerIndex: 1,
    difficulty: "easy",
    category: "Legendary players",
    topics: ["player", "odi"]
  },
  {
    question: "Who holds the record for the highest individual score in Men's ODI cricket (264 runs)?",
    options: ["Martin Guptill", "Virender Sehwag", "Rohit Sharma", "Fakhar Zaman"],
    answerIndex: 2,
    difficulty: "easy",
    category: "Legendary players",
    topics: ["player", "odi"]
  },
  {
    question: "Which bowler took the most wickets in a single Men's Cricket World Cup edition (27 wickets in 2019)?",
    options: ["Glenn McGrath", "Mitchell Starc", "Jasprit Bumrah", "Lasith Malinga"],
    answerIndex: 1,
    difficulty: "medium",
    category: "World Cups",
    topics: ["player", "odi"]
  },
  {
    question: "Who is the only player to hit 4 consecutive sixes in the final over to win a T20 World Cup final (2016)?",
    options: ["Carlos Brathwaite", "Marlon Samuels", "Chris Gayle", "Daren Sammy"],
    answerIndex: 0,
    difficulty: "easy",
    category: "World Cups",
    topics: ["player", "t20", "team"]
  },
  {
    question: "Which Australian captain led his team to three consecutive Men's ODI World Cup wins (1999, 2003, 2007)?",
    options: ["Steve Waugh and Ricky Ponting", "Ricky Ponting alone", "Allan Border", "Michael Clarke"],
    answerIndex: 0,
    difficulty: "medium",
    category: "World Cups",
    topics: ["player", "team", "odi"]
  },
  {
    question: "Who scored the fastest fifty in T20 International cricket (12 balls) in 2007?",
    options: ["Chris Gayle", "Yuvraj Singh", "KL Rahul", "Colin Munro"],
    answerIndex: 1,
    difficulty: "easy",
    category: "Legendary players",
    topics: ["player", "t20"]
  },
  {
    question: "Which Indian bowler was the first to take a hat-trick in a Men's ODI World Cup match?",
    options: ["Kapil Dev", "Chetan Sharma", "Mohammed Shami", "Harbhajan Singh"],
    answerIndex: 1,
    difficulty: "hard",
    category: "World Cups",
    topics: ["player", "odi"]
  },
  {
    question: "Who was the first captain to win all three major ICC trophies: T20 World Cup, ODI World Cup, and Champions Trophy?",
    options: ["Ricky Ponting", "MS Dhoni", "Clive Lloyd", "Imran Khan"],
    answerIndex: 1,
    difficulty: "easy",
    category: "Legendary players",
    topics: ["player", "team", "odi", "t20"]
  },
  {
    question: "Which Sri Lankan fast bowler famously took 4 wickets in 4 consecutive balls in a 2007 World Cup match?",
    options: ["Chaminda Vaas", "Lasith Malinga", "Nuwan Kulasekara", "Muttiah Muralitharan"],
    answerIndex: 1,
    difficulty: "medium",
    category: "World Cups",
    topics: ["player", "odi"]
  },
  {
    question: "Who scored the fastest century in Men's ODI cricket (off 31 balls)?",
    options: ["Corey Anderson", "Shahid Afridi", "AB de Villiers", "Glenn Maxwell"],
    answerIndex: 2,
    difficulty: "easy",
    category: "Legendary players",
    topics: ["player", "odi"]
  },
  {
    question: "Which South African all-rounder is the only player with over 10,000 runs and 250+ wickets in both Tests and ODIs?",
    options: ["Shaun Pollock", "Jacques Kallis", "Lance Klusener", "Hansie Cronje"],
    answerIndex: 1,
    difficulty: "medium",
    category: "Legendary players",
    topics: ["player", "test", "odi"]
  },
  {
    question: "Which West Indies batsman hit the first ever double century in a Men's Cricket World Cup match (215 vs Zimbabwe in 2015)?",
    options: ["Chris Gayle", "Marlon Samuels", "Brian Lara", "Darren Bravo"],
    answerIndex: 0,
    difficulty: "medium",
    category: "World Cups",
    topics: ["player", "odi"]
  },
  {
    question: "Who was the first bowler to reach 500 wickets in Test cricket?",
    options: ["Shane Warne", "Muttiah Muralitharan", "Courtney Walsh", "Wasim Akram"],
    answerIndex: 2,
    difficulty: "medium",
    category: "Test records",
    topics: ["player", "test"]
  },
  {
    question: "Which English all-rounder played a match-winning 135* at Headingley in the 2019 Ashes?",
    options: ["Andrew Flintoff", "Ben Stokes", "Ian Botham", "Moeen Ali"],
    answerIndex: 1,
    difficulty: "easy",
    category: "Legendary players",
    topics: ["player", "test", "team"]
  },
  {
    question: "Who holds the record for the most runs in a single Test series (974 runs in 1930)?",
    options: ["Wally Hammond", "Don Bradman", "Brian Lara", "Sunil Gavaskar"],
    answerIndex: 1,
    difficulty: "hard",
    category: "Test records",
    topics: ["player", "test"]
  },
  {
    question: "Which country won the 1992 Men's Cricket World Cup under captain Imran Khan?",
    options: ["England", "Pakistan", "New Zealand", "Australia"],
    answerIndex: 1,
    difficulty: "easy",
    category: "World Cups",
    topics: ["team", "odi", "player"]
  },
  {
    question: "Which country won the 1996 Men's Cricket World Cup final in Lahore?",
    options: ["Australia", "India", "Sri Lanka", "Pakistan"],
    answerIndex: 2,
    difficulty: "easy",
    category: "World Cups",
    topics: ["team", "odi"]
  },
  {
    question: "Which team won the 2009 ICC World Twenty20 held in England?",
    options: ["Sri Lanka", "Pakistan", "India", "England"],
    answerIndex: 1,
    difficulty: "medium",
    category: "World Cups",
    topics: ["team", "t20"]
  },
  {
    question: "Which national team is nicknamed the 'Black Caps'?",
    options: ["South Africa", "New Zealand", "England", "Zimbabwe"],
    answerIndex: 1,
    difficulty: "easy",
    category: "Stadiums and trivia",
    topics: ["team", "general"]
  },
  {
    question: "Which national team is nicknamed the 'Proteas'?",
    options: ["Australia", "West Indies", "South Africa", "Bangladesh"],
    answerIndex: 2,
    difficulty: "easy",
    category: "Stadiums and trivia",
    topics: ["team", "general"]
  },
  {
    question: "Which team won the 2010 and 2022 Men's T20 World Cups?",
    options: ["West Indies", "England", "Australia", "India"],
    answerIndex: 1,
    difficulty: "medium",
    category: "World Cups",
    topics: ["team", "t20"]
  },
  {
    question: "Which country won the first Women's Cricket World Cup in 1973 (two years before the men's)?",
    options: ["Australia", "England", "New Zealand", "India"],
    answerIndex: 1,
    difficulty: "hard",
    category: "World Cups",
    topics: ["team", "odi"]
  },
  {
    question: "Which team won the 2013 ICC Champions Trophy final against England?",
    options: ["Australia", "South Africa", "India", "Sri Lanka"],
    answerIndex: 2,
    difficulty: "medium",
    category: "World Cups",
    topics: ["team", "odi"]
  },
  {
    question: "Which country won the 2023 ICC World Test Championship final at The Oval?",
    options: ["India", "Australia", "England", "New Zealand"],
    answerIndex: 1,
    difficulty: "easy",
    category: "World Cups",
    topics: ["team", "test"]
  },
  {
    question: "Which team won the 2021 Men's T20 World Cup in the UAE?",
    options: ["New Zealand", "Australia", "Pakistan", "England"],
    answerIndex: 1,
    difficulty: "easy",
    category: "World Cups",
    topics: ["team", "t20"]
  },
  {
    question: "Which team was bowled out for 36 — their lowest Test innings total — against Australia in Adelaide in 2020?",
    options: ["England", "India", "Pakistan", "New Zealand"],
    answerIndex: 1,
    difficulty: "medium",
    category: "Test records",
    topics: ["team", "test"]
  },
  {
    question: "Which team holds the lowest completed innings total in Men's Test cricket (26 all out in 1955)?",
    options: ["South Africa", "New Zealand", "Bangladesh", "Zimbabwe"],
    answerIndex: 1,
    difficulty: "hard",
    category: "Test records",
    topics: ["team", "test"]
  },
  {
    question: "Which IPL franchise won the title in 2016 under David Warner's captaincy?",
    options: ["Royal Challengers Bangalore", "Sunrisers Hyderabad", "Kolkata Knight Riders", "Gujarat Lions"],
    answerIndex: 1,
    difficulty: "easy",
    category: "IPL",
    topics: ["ipl", "t20", "team"]
  },
  {
    question: "Which IPL team is known as the 'Men in Yellow' or 'Whistle Podu'?",
    options: ["Mumbai Indians", "Chennai Super Kings", "Rajasthan Royals", "Punjab Kings"],
    answerIndex: 1,
    difficulty: "easy",
    category: "IPL",
    topics: ["ipl", "t20", "team"]
  },
  {
    question: "Who won the Orange Cap (most runs) in the 2016 IPL season with a record 973 runs?",
    options: ["David Warner", "AB de Villiers", "Virat Kohli", "Chris Gayle"],
    answerIndex: 2,
    difficulty: "easy",
    category: "IPL",
    topics: ["ipl", "t20", "player"]
  },
  {
    question: "Which IPL franchise won the 2022 IPL title in its very first season?",
    options: ["Lucknow Super Giants", "Gujarat Titans", "Rajasthan Royals", "Sunrisers Hyderabad"],
    answerIndex: 1,
    difficulty: "easy",
    category: "IPL",
    topics: ["ipl", "t20", "team"]
  },
  {
    question: "Which Australian T20 league is abbreviated as the 'BBL'?",
    options: ["Big Bash League", "Brisbane Batting League", "British Bash League", "Big Bowl League"],
    answerIndex: 0,
    difficulty: "easy",
    category: "Stadiums and trivia",
    topics: ["t20", "general"]
  },
  {
    question: "Which franchise T20 league is played in the Caribbean?",
    options: ["PSL", "CPL", "SA20", "BPL"],
    answerIndex: 1,
    difficulty: "easy",
    category: "Stadiums and trivia",
    topics: ["t20", "general"]
  },
  {
    question: "Which IPL franchise was previously named 'Kings XI Punjab'?",
    options: ["Punjab Kings", "Punjab Warriors", "Chandigarh Kings", "Punjab Capitals"],
    answerIndex: 0,
    difficulty: "easy",
    category: "IPL",
    topics: ["ipl", "t20", "team"]
  },
  {
    question: "Who captained Kolkata Knight Riders to their IPL titles in 2012 and 2014?",
    options: ["Sourav Ganguly", "Gautam Gambhir", "Dinesh Karthik", "Andre Russell"],
    answerIndex: 1,
    difficulty: "medium",
    category: "IPL",
    topics: ["ipl", "t20", "player"]
  },
  {
    question: "Who hit the fastest century in IPL history (off 30 balls, against Pune Warriors in 2013)?",
    options: ["AB de Villiers", "Chris Gayle", "Yusuf Pathan", "David Miller"],
    answerIndex: 1,
    difficulty: "medium",
    category: "IPL",
    topics: ["ipl", "t20", "player"]
  },
  {
    question: "Which Pakistani T20 league is known as the 'PSL'?",
    options: ["Pakistan Super League", "Premier Super League", "Punjab Super League", "Pakistan Sixes League"],
    answerIndex: 0,
    difficulty: "easy",
    category: "Stadiums and trivia",
    topics: ["t20", "general"]
  },
  {
    question: "In the IPL, what colour cap is awarded to the tournament's leading wicket-taker?",
    options: ["Orange Cap", "Purple Cap", "Green Cap", "Gold Cap"],
    answerIndex: 1,
    difficulty: "easy",
    category: "IPL",
    topics: ["ipl", "t20", "general"]
  },
  {
    question: "Which team won back-to-back IPL titles in 2010 and 2011?",
    options: ["Mumbai Indians", "Chennai Super Kings", "Kolkata Knight Riders", "Deccan Chargers"],
    answerIndex: 1,
    difficulty: "medium",
    category: "IPL",
    topics: ["ipl", "t20", "team"]
  },
  {
    question: "Which defunct IPL franchise won the 2009 IPL season in South Africa?",
    options: ["Kochi Tuskers Kerala", "Deccan Chargers", "Pune Warriors India", "Gujarat Lions"],
    answerIndex: 1,
    difficulty: "hard",
    category: "IPL",
    topics: ["ipl", "t20", "team"]
  },
  {
    question: "Who was the first Indian player to win the Orange Cap in IPL history (2010)?",
    options: ["Virender Sehwag", "Sachin Tendulkar", "Gautam Gambhir", "Suresh Raina"],
    answerIndex: 1,
    difficulty: "medium",
    category: "IPL",
    topics: ["ipl", "t20", "player"]
  },
  {
    question: "Which IPL team did MS Dhoni captain in 2016 and 2017 while Chennai Super Kings were suspended?",
    options: ["Gujarat Lions", "Rising Pune Supergiant", "Sunrisers Hyderabad", "Delhi Daredevils"],
    answerIndex: 1,
    difficulty: "medium",
    category: "IPL",
    topics: ["ipl", "t20", "player", "team"]
  },
  {
    question: "Who was the most expensive player bought at the inaugural 2008 IPL player auction?",
    options: ["Andrew Symonds", "MS Dhoni", "Sanath Jayasuriya", "Brett Lee"],
    answerIndex: 1,
    difficulty: "hard",
    category: "IPL",
    topics: ["ipl", "t20", "player"]
  },
  {
    question: "Which IPL franchise plays its home matches at the M. Chinnaswamy Stadium?",
    options: ["Sunrisers Hyderabad", "Royal Challengers Bangalore", "Chennai Super Kings", "Rajasthan Royals"],
    answerIndex: 1,
    difficulty: "easy",
    category: "IPL",
    topics: ["ipl", "t20", "team"]
  },
  {
    question: "Who scored 158* for Kolkata Knight Riders in the very first IPL match in April 2008?",
    options: ["Chris Gayle", "Brendon McCullum", "Sourav Ganguly", "Ricky Ponting"],
    answerIndex: 1,
    difficulty: "easy",
    category: "IPL",
    topics: ["ipl", "t20", "player"]
  },
  {
    question: "Which bowler won the first ever Purple Cap in the 2008 IPL season?",
    options: ["Shane Warne", "Sohail Tanvir", "Sreesanth", "RP Singh"],
    answerIndex: 1,
    difficulty: "hard",
    category: "IPL",
    topics: ["ipl", "t20", "player"]
  },
  {
    question: "Which IPL team won their first IPL title in 2013 under Rohit Sharma's captaincy?",
    options: ["Kolkata Knight Riders", "Mumbai Indians", "Rajasthan Royals", "Sunrisers Hyderabad"],
    answerIndex: 1,
    difficulty: "easy",
    category: "IPL",
    topics: ["ipl", "t20", "team"]
  },
  {
    question: "Who was the first bowler to take a hat-trick in IPL history (2008, for Chennai Super Kings)?",
    options: ["Lakshmipathy Balaji", "Amit Mishra", "Makhaya Ntini", "Harbhajan Singh"],
    answerIndex: 0,
    difficulty: "hard",
    category: "IPL",
    topics: ["ipl", "t20", "player"]
  },
  {
    question: "Which IPL franchise is nicknamed the 'Halla Bol' or 'Pink Army'?",
    options: ["Punjab Kings", "Rajasthan Royals", "Gujarat Titans", "Lucknow Super Giants"],
    answerIndex: 1,
    difficulty: "easy",
    category: "IPL",
    topics: ["ipl", "t20", "team"]
  },
  {
    question: "Which two teams played the famous 2020 IPL match that went to TWO Super Overs in Dubai?",
    options: ["Mumbai Indians and Kings XI Punjab", "Delhi Capitals and Sunrisers Hyderabad", "RCB and CSK", "KKR and Rajasthan Royals"],
    answerIndex: 0,
    difficulty: "medium",
    category: "IPL",
    topics: ["ipl", "t20", "team"]
  },
  {
    question: "Who was the first player to score 5,000 runs in IPL history?",
    options: ["Virat Kohli", "Suresh Raina", "Rohit Sharma", "David Warner"],
    answerIndex: 1,
    difficulty: "hard",
    category: "IPL",
    topics: ["ipl", "t20", "player"]
  },
  {
    question: "Which IPL team posted the lowest team total in IPL history (49 all out in 2017)?",
    options: ["Delhi Daredevils", "Royal Challengers Bangalore", "Kolkata Knight Riders", "Kings XI Punjab"],
    answerIndex: 1,
    difficulty: "medium",
    category: "IPL",
    topics: ["ipl", "t20", "team"]
  },
  {
    question: "Who won the 2023 IPL final in a last-ball thriller against Gujarat Titans?",
    options: ["Mumbai Indians", "Chennai Super Kings", "Lucknow Super Giants", "Rajasthan Royals"],
    answerIndex: 1,
    difficulty: "easy",
    category: "IPL",
    topics: ["ipl", "t20", "team"]
  },
  {
    question: "Which IPL franchise won the title in 2019 and 2020 back-to-back?",
    options: ["Chennai Super Kings", "Mumbai Indians", "Kolkata Knight Riders", "Sunrisers Hyderabad"],
    answerIndex: 1,
    difficulty: "easy",
    category: "IPL",
    topics: ["ipl", "t20", "team"]
  },
  {
    question: "Which bowler holds the record for the best bowling figures in an IPL match (6/12 for Mumbai Indians in 2019)?",
    options: ["Jasprit Bumrah", "Alzarri Joseph", "Lasith Malinga", "Sohail Tanvir"],
    answerIndex: 1,
    difficulty: "hard",
    category: "IPL",
    topics: ["ipl", "t20", "player"]
  },
  {
    question: "In T20 International cricket, how many overs does each side bowl in a standard innings?",
    options: ["10 overs", "20 overs", "25 overs", "50 overs"],
    answerIndex: 1,
    difficulty: "easy",
    category: "Rules and terminology",
    topics: ["t20", "general"]
  },
  {
    question: "What happens immediately after a front-foot no-ball is bowled in limited-overs (ODI & T20) cricket?",
    options: ["Dead ball", "Free Hit on the next legal delivery", "5 penalty runs only", "Batter gets 2 extra lives"],
    answerIndex: 1,
    difficulty: "easy",
    category: "Rules and terminology",
    topics: ["odi", "t20", "general"]
  },
  {
    question: "In Test cricket, what is the standard maximum number of days scheduled for a match?",
    options: ["3 days", "4 days", "5 days", "6 days"],
    answerIndex: 2,
    difficulty: "easy",
    category: "Rules and terminology",
    topics: ["test", "general"]
  },
  {
    question: "In Test cricket, what is the 'follow-on' lead margin in a 5-day match?",
    options: ["100 runs", "150 runs", "200 runs", "250 runs"],
    answerIndex: 2,
    difficulty: "medium",
    category: "Rules and terminology",
    topics: ["test", "general"]
  },
  {
    question: "What colour ball is traditionally used in day-night Test matches?",
    options: ["White", "Pink", "Orange", "Yellow"],
    answerIndex: 1,
    difficulty: "easy",
    category: "Rules and terminology",
    topics: ["test", "general"]
  },
  {
    question: "In ODI cricket, how many overs can a single bowler bowl in a full 50-over innings?",
    options: ["8 overs", "10 overs", "12 overs", "15 overs"],
    answerIndex: 1,
    difficulty: "easy",
    category: "Rules and terminology",
    topics: ["odi", "general"]
  },
  {
    question: "How many balls are in a standard legal over in cricket?",
    options: ["4", "5", "6", "8"],
    answerIndex: 2,
    difficulty: "easy",
    category: "Rules and terminology",
    topics: ["general"]
  },
  {
    question: "How many ways can a batter be dismissed in the Laws of Cricket (after 'Handled the ball' was merged)?",
    options: ["8", "9", "10", "11"],
    answerIndex: 2,
    difficulty: "hard",
    category: "Rules and terminology",
    topics: ["general"]
  },
  {
    question: "What is it called when a batter is out first ball faced in an innings?",
    options: ["Silver duck", "Golden duck", "Diamond duck", "Royal duck"],
    answerIndex: 1,
    difficulty: "easy",
    category: "Rules and terminology",
    topics: ["general"]
  },
  {
    question: "What is a 'yorker' in cricket?",
    options: ["A short-pitched ball aimed at the helmet", "A ball pitched right at or near the batter's feet/popping crease", "A slow spinning delivery", "A ball that bounces twice"],
    answerIndex: 1,
    difficulty: "easy",
    category: "Rules and terminology",
    topics: ["general"]
  },
  {
    question: "What is the '30-yard circle' used for in limited-overs cricket?",
    options: ["Measuring boundary length", "Enforcing fielding restrictions", "Marking the bowler's run-up", "Positioning the third umpire"],
    answerIndex: 1,
    difficulty: "easy",
    category: "Rules and terminology",
    topics: ["odi", "t20", "general"]
  },
  {
    question: "Which fielding position sits directly behind the wicket-keeper and beside the slips?",
    options: ["Gully", "Point", "Mid-off", "Deep cover"],
    answerIndex: 0,
    difficulty: "medium",
    category: "Rules and terminology",
    topics: ["general"]
  },
  {
    question: "In cricket, what are the two small wooden pieces balanced on top of the three stumps called?",
    options: ["Pegs", "Bails", "Pins", "Caps"],
    answerIndex: 1,
    difficulty: "easy",
    category: "Rules and terminology",
    topics: ["general"]
  },
  {
    question: "Which iconic cricket ground in Sydney is abbreviated as the 'SCG'?",
    options: ["Sydney Cricket Ground", "South Coast Ground", "Sydney Central Ground", "Southern Cross Ground"],
    answerIndex: 0,
    difficulty: "easy",
    category: "Stadiums and trivia",
    topics: ["general", "test"]
  },
  {
    question: "Which England vs Australia Test series is played every ~2 years for a tiny terracotta urn?",
    options: ["The Border-Gavaskar Trophy", "The Ashes", "The Wisden Trophy", "The Frank Worrell Trophy"],
    answerIndex: 1,
    difficulty: "easy",
    category: "Test records",
    topics: ["test", "team", "general"]
  },
  {
    question: "What is the name of the bilateral Test trophy contested between India and Australia?",
    options: ["The Pataudi Trophy", "The Border-Gavaskar Trophy", "The Gavaskar-Tendulkar Cup", "The Chappell-Hadlee Trophy"],
    answerIndex: 1,
    difficulty: "easy",
    category: "Test records",
    topics: ["test", "team"]
  },
  {
    question: "Which Indian city is home to the M. A. Chidambaram Stadium (Chepauk)?",
    options: ["Hyderabad", "Bengaluru", "Chennai", "Pune"],
    answerIndex: 2,
    difficulty: "medium",
    category: "Stadiums and trivia",
    topics: ["general", "ipl"]
  },
  {
    question: "In T20 cricket, what does a bowler's 'economy rate' measure?",
    options: ["Wickets per match", "Average runs conceded per over", "Percentage of dot balls", "Fastest ball speed"],
    answerIndex: 1,
    difficulty: "easy",
    category: "Rules and terminology",
    topics: ["t20", "odi", "general"]
  }
];

/**
 * Supported question-type filters shown on the Home and Rematch screens.
 */
const TOPIC_LABELS = {
  all:     'All / Mixed',
  player:  'Players',
  team:    'Teams',
  ipl:     'IPL',
  odi:     'ODI',
  t20:     'T20',
  test:    'Test',
  general: 'General'
};

/**
 * Infers topic tags for questions that do not declare an explicit `topics` array,
 * so legacy or user-added questions work seamlessly with all filters.
 * @param {object} q
 * @returns {string[]}
 */
function inferQuestionTopics(q) {
  if (Array.isArray(q.topics) && q.topics.length) return q.topics;

  const text = `${q.question} ${(q.options || []).join(' ')}`.toLowerCase();
  const cat  = (q.category || '').toLowerCase();
  const tags = new Set();

  if (cat === 'ipl' || /\bipl\b|super kings|mumbai indians|royal challengers|rajasthan royals|knight riders|delhi capitals|delhi daredevils|sunrisers|orange cap|purple cap/.test(text)) {
    tags.add('ipl');
    tags.add('t20');
  }
  if (/\bt20\b|twenty20|powerplay|bbl|psl|cpl|blast/.test(text)) tags.add('t20');
  if (/\bodi\b|one day|50 overs|world cup/.test(text) && !/\bt20\b|twenty20/.test(text)) tags.add('odi');
  if (cat === 'test records' || /\btest\b|ashes|innings|bradman|follow-on|boxing day/.test(text)) tags.add('test');
  if (cat === 'legendary players' || /^who\b|batsman|bowler|captain|cricketer|player/.test(text)) tags.add('player');
  if (/which (country|team|nation|franchise)|nicknamed|beat in the final|won the/.test(text)) tags.add('team');
  if (cat === 'rules and terminology' || cat === 'stadiums and trivia' || tags.size === 0) tags.add('general');

  return [...tags];
}

/**
 * Returns a filtered copy of QUESTION_BANK for the given difficulty and topic.
 * Falls back gracefully if a narrow combination has no exact matches.
 * @param {'easy'|'medium'|'hard'|'all'} difficulty
 * @param {string} topic
 * @returns {object[]}
 */
function getFilteredQuestions(difficulty = 'all', topic = 'all') {
  const normalizedTopic = topic === 'league' ? 'ipl' : topic;
  let pool = difficulty === 'all'
    ? [...QUESTION_BANK]
    : QUESTION_BANK.filter(q => q.difficulty === difficulty);

  if (normalizedTopic && normalizedTopic !== 'all') {
    const byTopic = pool.filter(q => inferQuestionTopics(q).includes(normalizedTopic));
    if (byTopic.length > 0) return byTopic;
    // Fallback to all difficulties for the chosen topic before falling back to full pool
    const anyDiffTopic = QUESTION_BANK.filter(q => inferQuestionTopics(q).includes(normalizedTopic));
    if (anyDiffTopic.length > 0) return anyDiffTopic;
  }

  return pool.length > 0 ? pool : [...QUESTION_BANK];
}

/**
 * Returns a filtered copy of QUESTION_BANK for the given difficulty.
 * 'all' returns every question.
 * @param {'easy'|'medium'|'hard'|'all'} difficulty
 * @returns {object[]}
 */
function getQuestionsByDifficulty(difficulty) {
  return getFilteredQuestions(difficulty, 'all');
}

/**
 * Fisher-Yates shuffle — returns a NEW shuffled array, does not mutate input.
 * @param {any[]} arr
 * @returns {any[]}
 */
function shuffleArray(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/**
 * Returns a question object with its options shuffled for display.
 * The returned object has an extra `shuffledAnswerIndex` field indicating
 * which position the correct answer ended up in after shuffling.
 * @param {object} q — a question from QUESTION_BANK
 * @returns {object}
 */
function prepareQuestion(q) {
  const correctText = q.options[q.answerIndex];
  const shuffledOptions = shuffleArray(q.options);
  return {
    ...q,
    options: shuffledOptions,
    shuffledAnswerIndex: shuffledOptions.indexOf(correctText)
  };
}

