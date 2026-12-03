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
  },

  /* ─────────── Quiz Match Category/Difficulty Top-ups (+21 questions) ─────────── */

  {
    question: "Which country won the 1979 Men's Cricket World Cup final at Lord's?",
    options: ["England", "Australia", "West Indies", "Pakistan"],
    answerIndex: 2,
    difficulty: "hard",
    category: "World Cups",
    topics: ["team", "odi"]
  },
  {
    question: "Who was named Player of the Match in the 1983 Cricket World Cup final?",
    options: ["Kapil Dev", "Mohinder Amarnath", "Kris Srikkanth", "Madan Lal"],
    answerIndex: 1,
    difficulty: "hard",
    category: "World Cups",
    topics: ["player", "odi"]
  },
  {
    question: "Which bowler was the first to reach 300 wickets in Test cricket?",
    options: ["Fred Trueman", "Richie Benaud", "Lance Gibbs", "Dennis Lillee"],
    answerIndex: 0,
    difficulty: "easy",
    category: "Test records",
    topics: ["player", "test"]
  },
  {
    question: "Which English cricketer scored 364 runs in a Test innings against Australia at The Oval in 1938?",
    options: ["Wally Hammond", "Len Hutton", "Denis Compton", "Jack Hobbs"],
    answerIndex: 1,
    difficulty: "medium",
    category: "Test records",
    topics: ["player", "test"]
  },
  {
    question: "Who took 19 wickets in a single Test match at Old Trafford in 1956?",
    options: ["Jim Laker", "Tony Lock", "Fred Trueman", "Alec Bedser"],
    answerIndex: 0,
    difficulty: "medium",
    category: "Test records",
    topics: ["player", "test"]
  },
  {
    question: "Which Australian batsman scored 334* against Pakistan in Peshawar in 1998, equalling Don Bradman's highest Test score?",
    options: ["Steve Waugh", "Mark Taylor", "Ricky Ponting", "Matthew Hayden"],
    answerIndex: 1,
    difficulty: "medium",
    category: "Test records",
    topics: ["player", "test"]
  },
  {
    question: "Who was the first South African cricketer to score a triple century in Test cricket (311* vs England in 2012)?",
    options: ["Jacques Kallis", "Graeme Smith", "Hashim Amla", "AB de Villiers"],
    answerIndex: 2,
    difficulty: "hard",
    category: "Test records",
    topics: ["player", "test"]
  },
  {
    question: "In cricket, what is a 'nightwatchman'?",
    options: ["The third umpire on floodlit matches", "A lower-order batter sent in late in the day to protect specialist batters", "A fielder placed at deep fine leg", "The groundsman who covers the pitch overnight"],
    answerIndex: 1,
    difficulty: "medium",
    category: "Rules and terminology",
    topics: ["test", "general"]
  },
  {
    question: "What does 'declaration' mean in Test and first-class cricket?",
    options: ["An umpire signalling a no-ball", "A captain voluntarily ending their team's innings before all 10 wickets fall", "A batter retiring due to cramp", "Awarding 5 penalty runs to the fielding side"],
    answerIndex: 1,
    difficulty: "medium",
    category: "Rules and terminology",
    topics: ["test", "general"]
  },
  {
    question: "Under Law 24, how many penalty runs are awarded to the batting side if the ball hits a fielder's helmet lying on the ground?",
    options: ["2 runs", "4 runs", "5 runs", "6 runs"],
    answerIndex: 2,
    difficulty: "hard",
    category: "Rules and terminology",
    topics: ["general"]
  },
  {
    question: "In the Laws of Cricket, what is the maximum width of a cricket bat?",
    options: ["3.8 inches (9.65 cm)", "4.25 inches (10.8 cm)", "4.75 inches (12.06 cm)", "5.0 inches (12.7 cm)"],
    answerIndex: 1,
    difficulty: "hard",
    category: "Rules and terminology",
    topics: ["general"]
  },
  {
    question: "What is 'timed out' in cricket?",
    options: ["A team taking too long to bowl 20 overs", "An incoming batter failing to be ready to face a ball within the allowed time after a dismissal", "A rain-shortened innings ending early", "A batter taking more than 30 seconds between balls"],
    answerIndex: 1,
    difficulty: "hard",
    category: "Rules and terminology",
    topics: ["general"]
  },
  {
    question: "Which Australian fast bowler was nicknamed 'Lillee's partner in crime' and took 309 Test wickets?",
    options: ["Jeff Thomson", "Rod Marsh", "Max Walker", "Craig McDermott"],
    answerIndex: 0,
    difficulty: "medium",
    category: "Legendary players",
    topics: ["player", "test"]
  },
  {
    question: "Which Indian spinner was known as the 'Turbanator' and took a Test hat-trick against Australia in 2001?",
    options: ["Anil Kumble", "Harbhajan Singh", "Bishan Singh Bedi", "Erapalli Prasanna"],
    answerIndex: 1,
    difficulty: "hard",
    category: "Legendary players",
    topics: ["player", "test"]
  },
  {
    question: "Which English all-rounder starred in 'Botham's Ashes' in 1981 with 149* at Headingley?",
    options: ["Ian Botham", "Bob Willis", "David Gower", "Graham Gooch"],
    answerIndex: 0,
    difficulty: "hard",
    category: "Legendary players",
    topics: ["player", "test"]
  },
  {
    question: "Which New Zealand all-rounder was the first bowler to reach 400 Test wickets (in 1990)?",
    options: ["Richard Hadlee", "Chris Cairns", "Daniel Vettori", "Martin Crowe"],
    answerIndex: 0,
    difficulty: "hard",
    category: "Legendary players",
    topics: ["player", "test"]
  },
  {
    question: "In which city is the Gaddafi Stadium located?",
    options: ["Karachi", "Lahore", "Rawalpindi", "Multan"],
    answerIndex: 1,
    difficulty: "hard",
    category: "Stadiums and trivia",
    topics: ["general"]
  },
  {
    question: "Which famous Test cricket ground in London is located in Kennington and hosts the traditional final Test of the English summer?",
    options: ["Lord's", "The Oval", "Trent Bridge", "Edgbaston"],
    answerIndex: 1,
    difficulty: "hard",
    category: "Stadiums and trivia",
    topics: ["general", "test"]
  },
  {
    question: "Which South African cricket ground is nicknamed 'The Bullring'?",
    options: ["Newlands, Cape Town", "Wanderers Stadium, Johannesburg", "SuperSport Park, Centurion", "Kingsmead, Durban"],
    answerIndex: 1,
    difficulty: "hard",
    category: "Stadiums and trivia",
    topics: ["general"]
  },
  {
    question: "Which stadium in Delhi was renamed Arun Jaitley Stadium in 2019?",
    options: ["Feroz Shah Kotla", "Brabourne Stadium", "Green Park", "Barabati Stadium"],
    answerIndex: 0,
    difficulty: "hard",
    category: "Stadiums and trivia",
    topics: ["general", "ipl"]
  },
  {
    question: "Which cricket ground in New Zealand is famous for its rugby-shaped dimensions and short straight boundaries in Auckland?",
    options: ["Basin Reserve", "Eden Park", "Hagley Oval", "Seddon Park"],
    answerIndex: 1,
    difficulty: "hard",
    category: "Stadiums and trivia",
    topics: ["general"]
  },

  /* ─────────── Baseline >=12 per (category, difficulty) additions (+58) ─────────── */

  /* IPL hard (+4) */
  {
    question: "Who won the Emerging Player award in the inaugural 2008 IPL season?",
    options: ["Shreevats Goswami", "Rohit Sharma", "Ishant Sharma", "Piyush Chawla"],
    answerIndex: 0,
    difficulty: "hard",
    category: "IPL",
    topics: ["ipl", "t20", "player"]
  },
  {
    question: "Which IPL bowler took the first five-wicket haul in IPL history (5/14 for CSK in 2008)?",
    options: ["Lakshmipathy Balaji", "Makhaya Ntini", "Sohail Tanvir", "Shane Warne"],
    answerIndex: 2,
    difficulty: "hard",
    category: "IPL",
    topics: ["ipl", "t20", "player"]
  },
  {
    question: "Which IPL team did Adam Gilchrist captain to the 2009 IPL title?",
    options: ["Kings XI Punjab", "Deccan Chargers", "Rajasthan Royals", "Delhi Daredevils"],
    answerIndex: 1,
    difficulty: "hard",
    category: "IPL",
    topics: ["ipl", "t20", "player", "team"]
  },
  {
    question: "Who hit the winning runs in the 2008 IPL final for Rajasthan Royals against Chennai Super Kings?",
    options: ["Shane Warne", "Sohail Tanvir", "Yusuf Pathan", "Ravindra Jadeja"],
    answerIndex: 1,
    difficulty: "hard",
    category: "IPL",
    topics: ["ipl", "t20", "player"]
  },
  {
    question: "Which stadium hosted the 2011 IPL final in which Chennai Super Kings beat Royal Challengers Bangalore?",
    options: ["Wankhede Stadium, Mumbai", "M. A. Chidambaram Stadium, Chennai", "Eden Gardens, Kolkata", "M. Chinnaswamy Stadium, Bengaluru"],
    answerIndex: 1,
    difficulty: "medium",
    category: "IPL",
    topics: ["ipl", "t20"]
  },

  /* World Cups easy (+3), medium (+1), hard (+4) */
  {
    question: "Which country won the 1983 Men's Cricket World Cup?",
    options: ["West Indies", "Australia", "India", "England"],
    answerIndex: 2,
    difficulty: "easy",
    category: "World Cups",
    topics: ["team", "odi"]
  },
  {
    question: "Which country won the 2019 Men's ODI Cricket World Cup?",
    options: ["New Zealand", "Australia", "England", "India"],
    answerIndex: 2,
    difficulty: "easy",
    category: "World Cups",
    topics: ["team", "odi"]
  },
  {
    question: "Which country hosted the 2023 Men's ODI Cricket World Cup?",
    options: ["Australia", "England", "India", "South Africa"],
    answerIndex: 2,
    difficulty: "easy",
    category: "World Cups",
    topics: ["team", "odi"]
  },
  {
    question: "Who was the captain of Australia when they won the 1999 Men's ODI World Cup?",
    options: ["Mark Taylor", "Steve Waugh", "Ricky Ponting", "Allan Border"],
    answerIndex: 1,
    difficulty: "medium",
    category: "World Cups",
    topics: ["player", "odi", "team"]
  },
  {
    question: "Who was the Player of the Tournament in the 1992 Men's Cricket World Cup?",
    options: ["Imran Khan", "Wasim Akram", "Martin Crowe", "Javed Miandad"],
    answerIndex: 2,
    difficulty: "hard",
    category: "World Cups",
    topics: ["player", "odi"]
  },
  {
    question: "Which team won the 1987 Men's Cricket World Cup final at Eden Gardens?",
    options: ["England", "Australia", "India", "Pakistan"],
    answerIndex: 1,
    difficulty: "hard",
    category: "World Cups",
    topics: ["team", "odi"]
  },
  {
    question: "Who scored 149 off 104 balls for Australia in the 2007 Men's ODI World Cup final?",
    options: ["Matthew Hayden", "Ricky Ponting", "Adam Gilchrist", "Andrew Symonds"],
    answerIndex: 2,
    difficulty: "hard",
    category: "World Cups",
    topics: ["player", "odi"]
  },
  {
    question: "Which bowler took 4 wickets in 4 balls against South Africa in the 2007 Men's ODI World Cup?",
    options: ["Chaminda Vaas", "Lasith Malinga", "Muttiah Muralitharan", "Dilhara Fernando"],
    answerIndex: 1,
    difficulty: "hard",
    category: "World Cups",
    topics: ["player", "odi"]
  },

  /* Test records easy (+4), medium (+4), hard (+4) */
  {
    question: "Who was the first Indian batsman to score a triple century in Test cricket?",
    options: ["Sachin Tendulkar", "Virender Sehwag", "Rahul Dravid", "Sunil Gavaskar"],
    answerIndex: 1,
    difficulty: "easy",
    category: "Test records",
    topics: ["player", "test"]
  },
  {
    question: "How many runs did Brian Lara score in his world-record Test innings against England in 2004?",
    options: ["375", "380", "400*", "412*"],
    answerIndex: 2,
    difficulty: "easy",
    category: "Test records",
    topics: ["player", "test"]
  },
  {
    question: "Who took 619 Test wickets — the most by any Indian bowler (as of 2023)?",
    options: ["Kapil Dev", "Anil Kumble", "Harbhajan Singh", "Ravichandran Ashwin"],
    answerIndex: 1,
    difficulty: "easy",
    category: "Test records",
    topics: ["player", "test"]
  },
  {
    question: "Which country won the first ever Test match in 1877 at the MCG?",
    options: ["England", "Australia", "South Africa", "New Zealand"],
    answerIndex: 1,
    difficulty: "easy",
    category: "Test records",
    topics: ["team", "test"]
  },
  {
    question: "Who scored 281 for India against Australia at Eden Gardens in 2001?",
    options: ["Rahul Dravid", "VVS Laxman", "Sourav Ganguly", "Sachin Tendulkar"],
    answerIndex: 1,
    difficulty: "medium",
    category: "Test records",
    topics: ["player", "test"]
  },
  {
    question: "Which fast bowler retired in 2024 with 704 Test wickets — the most by any pace bowler?",
    options: ["Stuart Broad", "James Anderson", "Glenn McGrath", "Dale Steyn"],
    answerIndex: 1,
    difficulty: "medium",
    category: "Test records",
    topics: ["player", "test"]
  },
  {
    question: "Who was the first bowler to reach 500 Test wickets?",
    options: ["Shane Warne", "Courtney Walsh", "Muttiah Muralitharan", "Glenn McGrath"],
    answerIndex: 1,
    difficulty: "medium",
    category: "Test records",
    topics: ["player", "test"]
  },
  {
    question: "Which Australian opener scored 380 against Zimbabwe in Perth in 2003?",
    options: ["Justin Langer", "Matthew Hayden", "Ricky Ponting", "Mark Waugh"],
    answerIndex: 1,
    difficulty: "medium",
    category: "Test records",
    topics: ["player", "test"]
  },
  {
    question: "Who holds the record for the most balls faced in a Test career (31,258 balls)?",
    options: ["Sachin Tendulkar", "Rahul Dravid", "Alastair Cook", "Jacques Kallis"],
    answerIndex: 1,
    difficulty: "hard",
    category: "Test records",
    topics: ["player", "test"]
  },
  {
    question: "Which English opener scored 12,472 Test runs before retiring in 2018?",
    options: ["Andrew Strauss", "Alastair Cook", "Michael Vaughan", "Marcus Trescothick"],
    answerIndex: 1,
    difficulty: "hard",
    category: "Test records",
    topics: ["player", "test"]
  },
  {
    question: "In which year did the first official day-night Test match with a pink ball take place (Australia vs New Zealand in Adelaide)?",
    options: ["2013", "2015", "2017", "2019"],
    answerIndex: 1,
    difficulty: "hard",
    category: "Test records",
    topics: ["test", "general"]
  },
  {
    question: "Who was the first South African bowler to take 400 Test wickets?",
    options: ["Allan Donald", "Shaun Pollock", "Dale Steyn", "Makhaya Ntini"],
    answerIndex: 1,
    difficulty: "hard",
    category: "Test records",
    topics: ["player", "test"]
  },

  /* Rules and terminology medium (+4), hard (+4) */
  {
    question: "In cricket, what is a 'bouncer'?",
    options: ["A fast short-pitched ball rising toward the batter's head or chest", "A slow full toss", "A ball that hits the stumps without dislodging bails", "A wide outside leg stump"],
    answerIndex: 0,
    difficulty: "medium",
    category: "Rules and terminology",
    topics: ["general"]
  },
  {
    question: "In cricket, what does 'carried the bat' mean?",
    options: ["An opening batter who remains not out at the end of a completed all-out innings", "A batter who hits six sixes in an over", "A captain who refuses to declare", "A batter dismissed for obstructing the field"],
    answerIndex: 0,
    difficulty: "medium",
    category: "Rules and terminology",
    topics: ["test", "general"]
  },
  {
    question: "What is 'bye' in cricket scoring?",
    options: ["Runs scored when the ball passes the batter without touching bat or body", "Runs scored off a no-ball", "Runs awarded for a boundary six", "Runs deducted for slow over rate"],
    answerIndex: 0,
    difficulty: "medium",
    category: "Rules and terminology",
    topics: ["general"]
  },
  {
    question: "What is 'strike rate' for a batter in limited-overs cricket?",
    options: ["Runs scored per 100 balls faced", "Runs scored per over", "Percentage of boundaries hit", "Balls faced per dismissal"],
    answerIndex: 0,
    difficulty: "medium",
    category: "Rules and terminology",
    topics: ["odi", "t20", "general"]
  },
  {
    question: "Under the Laws of Cricket, when may a batter who retired hurt resume their innings?",
    options: ["Only at the fall of a wicket or retirement of another batter", "At the start of any new over", "Only in the second innings", "Never in limited-overs cricket"],
    answerIndex: 0,
    difficulty: "hard",
    category: "Rules and terminology",
    topics: ["general"]
  },
  {
    question: "What is the 'popping crease' distance in front of the bowling crease?",
    options: ["3 feet (0.91 m)", "4 feet (1.22 m)", "5 feet (1.52 m)", "6 feet (1.83 m)"],
    answerIndex: 1,
    difficulty: "hard",
    category: "Rules and terminology",
    topics: ["general"]
  },
  {
    question: "In cricket, what is a 'king pair'?",
    options: ["Two golden ducks in both innings of a two-innings match", "Two centuries in the same Test match", "Dismissing two batters on consecutive balls", "Two maidens bowled in a row"],
    answerIndex: 0,
    difficulty: "hard",
    category: "Rules and terminology",
    topics: ["test", "general"]
  },
  {
    question: "Which dismissal occurs when a batter hits their own wicket with their bat or body while playing a shot or setting off for a run?",
    options: ["Bowled", "Hit wicket", "Stumped", "Obstructing the field"],
    answerIndex: 1,
    difficulty: "hard",
    category: "Rules and terminology",
    topics: ["general"]
  },

  /* Legendary players easy (+3), medium (+4), hard (+4) */
  {
    question: "Which Indian cricketer is nicknamed 'Captain Cool'?",
    options: ["Virat Kohli", "MS Dhoni", "Rohit Sharma", "Sourav Ganguly"],
    answerIndex: 1,
    difficulty: "easy",
    category: "Legendary players",
    topics: ["player"]
  },
  {
    question: "Which South African batsman was nicknamed 'Mr. 360' for his all-around strokeplay?",
    options: ["Hashim Amla", "AB de Villiers", "Faf du Plessis", "Graeme Smith"],
    answerIndex: 1,
    difficulty: "easy",
    category: "Legendary players",
    topics: ["player"]
  },
  {
    question: "Which Australian captain was nicknamed 'Punter'?",
    options: ["Steve Waugh", "Ricky Ponting", "Michael Clarke", "Adam Gilchrist"],
    answerIndex: 1,
    difficulty: "easy",
    category: "Legendary players",
    topics: ["player"]
  },
  {
    question: "Which Sri Lankan bowler was nicknamed 'Slinga' for his round-arm yorkers?",
    options: ["Chaminda Vaas", "Lasith Malinga", "Nuwan Kulasekara", "Muttiah Muralitharan"],
    answerIndex: 1,
    difficulty: "medium",
    category: "Legendary players",
    topics: ["player"]
  },
  {
    question: "Which Indian opener was nicknamed the 'Nawab of Najafgarh'?",
    options: ["Gautam Gambhir", "Virender Sehwag", "Shikhar Dhawan", "Navjot Singh Sidhu"],
    answerIndex: 1,
    difficulty: "medium",
    category: "Legendary players",
    topics: ["player"]
  },
  {
    question: "Which Pakistani fast bowler was nicknamed the 'Rawalpindi Express'?",
    options: ["Wasim Akram", "Waqar Younis", "Shoaib Akhtar", "Imran Khan"],
    answerIndex: 2,
    difficulty: "medium",
    category: "Legendary players",
    topics: ["player"]
  },
  {
    question: "Which New Zealand captain led his country to the 2019 ODI World Cup final and won the 2021 WTC mace?",
    options: ["Brendon McCullum", "Kane Williamson", "Ross Taylor", "Stephen Fleming"],
    answerIndex: 1,
    difficulty: "medium",
    category: "Legendary players",
    topics: ["player", "team"]
  },
  {
    question: "Which West Indian fast bowler was nicknamed 'Whispering Death'?",
    options: ["Joel Garner", "Michael Holding", "Malcolm Marshall", "Andy Roberts"],
    answerIndex: 1,
    difficulty: "hard",
    category: "Legendary players",
    topics: ["player"]
  },
  {
    question: "Which South African wicket-keeper holds the Test record for most wicket-keeping dismissals (555)?",
    options: ["AB de Villiers", "Mark Boucher", "Quinton de Kock", "Dave Richardson"],
    answerIndex: 1,
    difficulty: "hard",
    category: "Legendary players",
    topics: ["player", "test"]
  },
  {
    question: "Which Pakistani batter scored 329 against New Zealand in Lahore in 2002?",
    options: ["Saeed Anwar", "Inzamam-ul-Haq", "Mohammad Yousuf", "Younis Khan"],
    answerIndex: 1,
    difficulty: "hard",
    category: "Legendary players",
    topics: ["player", "test"]
  },
  {
    question: "Which Indian cricketer was the first to score a century in all three international formats (Test, ODI, T20I)?",
    options: ["Rohit Sharma", "Suresh Raina", "Virat Kohli", "KL Rahul"],
    answerIndex: 1,
    difficulty: "hard",
    category: "Legendary players",
    topics: ["player"]
  },

  /* Stadiums and trivia easy (+3), medium (+4), hard (+4) */
  {
    question: "In which city is the Wankhede Stadium located?",
    options: ["Delhi", "Kolkata", "Mumbai", "Chennai"],
    answerIndex: 2,
    difficulty: "easy",
    category: "Stadiums and trivia",
    topics: ["general", "ipl"]
  },
  {
    question: "Which country's cricket team is known as the 'Baggy Greens'?",
    options: ["South Africa", "Australia", "Pakistan", "Ireland"],
    answerIndex: 1,
    difficulty: "easy",
    category: "Stadiums and trivia",
    topics: ["team", "general"]
  },
  {
    question: "In which Australian city is the Melbourne Cricket Ground (MCG) located?",
    options: ["Sydney", "Brisbane", "Melbourne", "Perth"],
    answerIndex: 2,
    difficulty: "easy",
    category: "Stadiums and trivia",
    topics: ["general"]
  },
  {
    question: "Which famous cricket ground in Trinidad is called the Queen's Park Oval?",
    options: ["Bridgetown", "Port of Spain", "Kingston", "Georgetown"],
    answerIndex: 1,
    difficulty: "medium",
    category: "Stadiums and trivia",
    topics: ["general"]
  },
  {
    question: "In which city is the M. Chinnaswamy Stadium located?",
    options: ["Chennai", "Hyderabad", "Bengaluru", "Pune"],
    answerIndex: 2,
    difficulty: "medium",
    category: "Stadiums and trivia",
    topics: ["general", "ipl"]
  },
  {
    question: "Which English cricket ground in Nottingham is famous for swing bowling?",
    options: ["Edgbaston", "Trent Bridge", "Headingley", "Chester-le-Street"],
    answerIndex: 1,
    difficulty: "medium",
    category: "Stadiums and trivia",
    topics: ["general"]
  },
  {
    question: "Which Australian cricket ground in Brisbane is nicknamed 'The Gabba'?",
    options: ["Adelaide Oval", "Brisbane Cricket Ground", "Docklands Stadium", "Bellerive Oval"],
    answerIndex: 1,
    difficulty: "medium",
    category: "Stadiums and trivia",
    topics: ["general"]
  },
  {
    question: "In which Sri Lankan city is the Galle International Stadium located?",
    options: ["Colombo", "Kandy", "Galle", "Dambulla"],
    answerIndex: 2,
    difficulty: "hard",
    category: "Stadiums and trivia",
    topics: ["general"]
  },
  {
    question: "Which historic cricket ground in New Zealand's capital city is called the Basin Reserve?",
    options: ["Auckland", "Wellington", "Christchurch", "Hamilton"],
    answerIndex: 1,
    difficulty: "hard",
    category: "Stadiums and trivia",
    topics: ["general"]
  },
  {
    question: "Which cricket stadium in Sharjah hosted a record number of ODIs in the 1980s and 1990s?",
    options: ["Dubai International Stadium", "Sharjah Cricket Stadium", "Sheikh Zayed Stadium", "Ajman Oval"],
    answerIndex: 1,
    difficulty: "hard",
    category: "Stadiums and trivia",
    topics: ["general", "odi"]
  },
  {
    question: "Which Indian cricket ground in Kanpur is one of the oldest Test venues in Uttar Pradesh?",
    options: ["Green Park Stadium", "Ekana Stadium", "Brabourne Stadium", "Holkar Stadium"],
    answerIndex: 0,
    difficulty: "hard",
    category: "Stadiums and trivia",
    topics: ["general", "test"]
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


/* ═══════════════════════════════════════════════════════════════
   NEW CHALLENGE TYPE BANKS (Googly, Head to Head, Rapid Over, Batting Order)
   All existing entries in QUESTION_BANK above count as type 'classic'.
═══════════════════════════════════════════════════════════════ */

const WHOAMI_BANK = [
  {
    type: 'whoami',
    clues: [
      "I made my Test debut at age 16 in Karachi in 1989.",
      "I scored 100 international centuries across formats.",
      "I won the 2011 ODI World Cup on my home ground in Mumbai.",
      "I scored the first Men's ODI double century (200*) in 2010.",
      "I am known as the 'Little Master' and 'Master Blaster'."
    ],
    options: ["Sachin Tendulkar", "Rahul Dravid", "Sunil Gavaskar", "Sourav Ganguly"],
    answerIndex: 0,
    difficulty: "easy",
    category: "Legendary players",
    note: "Sachin Tendulkar career milestones (1989–2013)"
  },
  {
    type: 'whoami',
    clues: [
      "I captained my country in only one format before retiring from Tests in 2014.",
      "I led Chennai Super Kings to five IPL titles (as of 2023).",
      "I won the 2007 T20 World Cup as a first-time captain.",
      "I hit the winning six in the 2011 ODI World Cup final.",
      "I am famous as 'Captain Cool' and wear jersey number 7 for India."
    ],
    options: ["MS Dhoni", "Virat Kohli", "Rohit Sharma", "Yuvraj Singh"],
    answerIndex: 0,
    difficulty: "easy",
    category: "Legendary players",
    note: "MS Dhoni ICC & IPL captaincy records (2007–2023)"
  },
  {
    type: 'whoami',
    clues: [
      "I bowled my first delivery in Ashes cricket to Mike Gatting in 1993.",
      "I took 708 Test wickets in 145 matches for Australia.",
      "I captained Rajasthan Royals to the inaugural 2008 IPL title.",
      "My 1993 delivery at Old Trafford is called the 'Ball of the Century'.",
      "I am Australia's legendary leg-spinner."
    ],
    options: ["Shane Warne", "Stuart MacGill", "Glenn McGrath", "Nathan Lyon"],
    answerIndex: 0,
    difficulty: "easy",
    category: "Legendary players",
    note: "Shane Warne career Test & 2008 IPL records"
  },
  {
    type: 'whoami',
    clues: [
      "I scored 15,921 runs in Tests and 18,426 in ODIs — wait, no, I retired with 11,953 Test runs.",
      "I am the only batsman to score 400* in a single Test innings.",
      "I also hold the highest first-class score of 501* for Warwickshire.",
      "Both of my Test world-record scores (375 and 400*) came against England in Antigua.",
      "I am the 'Prince of Port of Spain' from Trinidad."
    ],
    options: ["Brian Lara", "Viv Richards", "Shivnarine Chanderpaul", "Chris Gayle"],
    answerIndex: 0,
    difficulty: "easy",
    category: "Legendary players",
    note: "Brian Lara 375, 400* & 501* first-class records"
  },
  {
    type: 'whoami',
    clues: [
      "I finished my Test career with 6,996 runs in just 52 matches.",
      "I scored 29 Test centuries, including 12 double centuries.",
      "I needed just 4 runs in my final Test innings at The Oval in 1948 to average 100.",
      "I was bowled for a duck by Eric Hollies in that final innings.",
      "My career Test batting average is 99.94."
    ],
    options: ["Don Bradman", "Wally Hammond", "Len Hutton", "Jack Hobbs"],
    answerIndex: 0,
    difficulty: "easy",
    category: "Test records",
    note: "Don Bradman career Test statistics (1928–1948)"
  },
  {
    type: 'whoami',
    clues: [
      "I was born in Kandy and began my Test career in 1992.",
      "I took 534 ODI wickets and 800 Test wickets.",
      "I am the only bowler to reach 800 Test wickets (as of 2023).",
      "I took my 800th wicket off the final ball of my Test career in Galle in 2010.",
      "I am Sri Lanka's iconic off-spinner."
    ],
    options: ["Muttiah Muralitharan", "Rangana Herath", "Chaminda Vaas", "Sanath Jayasuriya"],
    answerIndex: 0,
    difficulty: "easy",
    category: "Test records",
    note: "Muttiah Muralitharan 800 Test & 534 ODI wickets"
  },
  {
    type: 'whoami',
    clues: [
      "I scored 175* off 66 balls in the IPL against Pune Warriors in 2013.",
      "I hit the first T20 International century in history, at the 2007 World T20.",
      "I scored 215 against Zimbabwe in the 2015 ODI World Cup.",
      "I am one of the few players to score a Test triple century (333).",
      "I call myself the 'Universe Boss'."
    ],
    options: ["Chris Gayle", "Kieron Pollard", "Andre Russell", "Nicholas Pooran"],
    answerIndex: 0,
    difficulty: "easy",
    category: "IPL",
    note: "Chris Gayle IPL 175*, 2007 WT20 & Test 333 records"
  },
  {
    type: 'whoami',
    clues: [
      "I captained India to victory in the 2008 Under-19 World Cup.",
      "I scored 973 runs in a single IPL season in 2016.",
      "I led India to their first-ever Test series win in Australia in 2018-19.",
      "I surpassed Sachin Tendulkar's record of 49 ODI centuries in 2023.",
      "I am an Indian batting star nicknamed 'King' and 'Cheeku'."
    ],
    options: ["Virat Kohli", "Rohit Sharma", "Shikhar Dhawan", "KL Rahul"],
    answerIndex: 0,
    difficulty: "easy",
    category: "Legendary players",
    note: "Virat Kohli milestones through 2023 World Cup"
  },
  {
    type: 'whoami',
    clues: [
      "I hit 6 sixes in an over off Stuart Broad in Durban in 2007.",
      "I reached a T20I fifty in just 12 balls in that same innings.",
      "I was named Player of the Tournament at the 2011 ODI World Cup.",
      "I scored 362 runs and took 15 wickets in that 2011 World Cup.",
      "I am the left-handed Indian all-rounder with jersey number 12."
    ],
    options: ["Yuvraj Singh", "Suresh Raina", "Gautam Gambhir", "Harbhajan Singh"],
    answerIndex: 0,
    difficulty: "easy",
    category: "World Cups",
    note: "Yuvraj Singh 2007 WT20 & 2011 WC Player of the Tournament"
  },
  {
    type: 'whoami',
    clues: [
      "I made my Test debut as a teenager in 1996 and played until 2012.",
      "I faced 31,258 balls in Test cricket — more than any other player.",
      "I scored 13,288 Test runs and took 210 catches as a fielder.",
      "I later coached India to the 2024 T20 World Cup title.",
      "I am famously nicknamed 'The Wall'."
    ],
    options: ["Rahul Dravid", "VVS Laxman", "Sourav Ganguly", "Anil Kumble"],
    answerIndex: 0,
    difficulty: "easy",
    category: "Legendary players",
    note: "Rahul Dravid Test career records"
  },
  {
    type: 'whoami',
    clues: [
      "I am a left-arm fast bowler from Lahore who debuted in 1984.",
      "I took 414 Test wickets and was the first bowler to reach 500 ODI wickets.",
      "I took two wickets in two balls in the 1992 World Cup final at the MCG.",
      "I am widely called the 'Sultan of Swing'.",
      "I partnered Waqar Younis in Pakistan's fearsome pace attack."
    ],
    options: ["Wasim Akram", "Waqar Younis", "Imran Khan", "Shoaib Akhtar"],
    answerIndex: 0,
    difficulty: "medium",
    category: "Legendary players",
    note: "Wasim Akram 502 ODI & 414 Test wickets, 1992 WC final"
  },
  {
    type: 'whoami',
    clues: [
      "I scored 13,704 Test runs and 13,704... wait, I scored 13,378 Test runs.",
      "I led Australia to undefeated ODI World Cup triumphs in 2003 and 2007.",
      "I scored 140* in the 2003 World Cup final against India.",
      "I captained Mumbai Indians to their first IPL title in 2013? No, I stepped down mid-season.",
      "My nickname is 'Punter'."
    ],
    options: ["Ricky Ponting", "Steve Waugh", "Adam Gilchrist", "Michael Clarke"],
    answerIndex: 0,
    difficulty: "medium",
    category: "Legendary players",
    note: "Ricky Ponting 13,378 Test runs & 2003/2007 WC captaincy"
  },
  {
    type: 'whoami',
    clues: [
      "I was born in Pretoria in 1984 and played 114 Tests and 228 ODIs.",
      "I scored an ODI century off just 31 balls against West Indies in 2015.",
      "I played for Delhi Daredevils before becoming a legend at Royal Challengers Bangalore.",
      "My 360-degree shot-making earned me the nickname 'Mr. 360'.",
      "I am South Africa's retired batting superstar."
    ],
    options: ["AB de Villiers", "Hashim Amla", "Faf du Plessis", "Graeme Smith"],
    answerIndex: 0,
    difficulty: "medium",
    category: "Legendary players",
    note: "AB de Villiers 31-ball ODI century & RCB career"
  },
  {
    type: 'whoami',
    clues: [
      "I took 10 wickets in a single Test innings against Pakistan in Delhi in 1999.",
      "I was only the second bowler in Test history to achieve a 'Perfect 10'.",
      "I finished with 619 Test wickets, the highest by an Indian bowler.",
      "I was nicknamed 'Jumbo'.",
      "I am India's legendary leg-spinner."
    ],
    options: ["Anil Kumble", "Harbhajan Singh", "Ravichandran Ashwin", "Bishan Singh Bedi"],
    answerIndex: 0,
    difficulty: "medium",
    category: "Test records",
    note: "Anil Kumble 10/74 in 1999 & 619 Test wickets"
  },
  {
    type: 'whoami',
    clues: [
      "I scored 264 against Sri Lanka at Eden Gardens in 2014.",
      "I am the only cricketer to score three ODI double centuries.",
      "I hit 5 centuries in the 2019 ODI World Cup.",
      "I captained Mumbai Indians to five IPL titles (2013, 2015, 2017, 2019, 2020).",
      "I am nicknamed 'The Hitman'."
    ],
    options: ["Rohit Sharma", "Shikhar Dhawan", "Virender Sehwag", "Suryakumar Yadav"],
    answerIndex: 0,
    difficulty: "easy",
    category: "Legendary players",
    note: "Rohit Sharma 264, three ODI 200s & 5 IPL titles"
  },
  {
    type: 'whoami',
    clues: [
      "I debuted in Tests in 1999 and played 134 Tests for India.",
      "I scored two Test triple centuries (309 in Multan and 319 in Chennai).",
      "I also scored 219 in an ODI against West Indies in Indore in 2011.",
      "I was known as the 'Nawab of Najafgarh'.",
      "I opened the batting for India with explosive strokeplay."
    ],
    options: ["Virender Sehwag", "Gautam Gambhir", "Sachin Tendulkar", "Navjot Singh Sidhu"],
    answerIndex: 0,
    difficulty: "medium",
    category: "Legendary players",
    note: "Virender Sehwag 309, 319 & 219 ODI records"
  },
  {
    type: 'whoami',
    clues: [
      "I was born in Dunedin, New Zealand in 1981.",
      "I scored 158* in the very first IPL match in 2008.",
      "I hit the fastest Test century (54 balls) in my final Test in 2016.",
      "I captained New Zealand to the 2015 ODI World Cup final.",
      "I later became head coach of England's Test team ('Bazball')."
    ],
    options: ["Brendon McCullum", "Kane Williamson", "Ross Taylor", "Martin Guptill"],
    answerIndex: 0,
    difficulty: "medium",
    category: "Test records",
    note: "Brendon McCullum 158* IPL, 54-ball Test 100 & Bazball"
  },
  {
    type: 'whoami',
    clues: [
      "I scored 12,400 Test runs and 14,234 ODI runs for Sri Lanka.",
      "I scored four consecutive centuries at the 2015 ODI World Cup.",
      "I kept wicket in 48 Tests and 360 ODIs.",
      "I am the only wicket-keeper to pass 10,000 Test runs (though most runs came as a specialist batter).",
      "I formed a famous partnership with Mahela Jayawardene."
    ],
    options: ["Kumar Sangakkara", "Mahela Jayawardene", "Tillakaratne Dilshan", "Sanath Jayasuriya"],
    answerIndex: 0,
    difficulty: "medium",
    category: "World Cups",
    note: "Kumar Sangakkara 2015 WC 4 consecutive 100s"
  },
  {
    type: 'whoami',
    clues: [
      "I was born in Barbados in 1936 and played 93 Tests.",
      "I scored 365* against Pakistan in 1958, a Test record for 36 years.",
      "I was the first player to hit six sixes in a first-class over (1968).",
      "I finished with 8,032 Test runs and 235 Test wickets.",
      "I am Sir _____ _____, cricket's greatest all-rounder."
    ],
    options: ["Garfield Sobers", "Viv Richards", "Clive Lloyd", "Frank Worrell"],
    answerIndex: 0,
    difficulty: "medium",
    category: "Legendary players",
    note: "Sir Garfield Sobers 365*, 6 sixes in 1968 & all-round career"
  },
  {
    type: 'whoami',
    clues: [
      "I bowled with a famous round-arm slinging action from Galle.",
      "I took 4 wickets in 4 balls against South Africa in the 2007 World Cup.",
      "I repeated 4 wickets in 4 balls in a T20I against New Zealand in 2019.",
      "I took 170 wickets in the IPL for Mumbai Indians.",
      "I am Sri Lanka's 'Slinga'."
    ],
    options: ["Lasith Malinga", "Nuwan Kulasekara", "Chaminda Vaas", "Thisara Perera"],
    answerIndex: 0,
    difficulty: "medium",
    category: "World Cups",
    note: "Lasith Malinga double-hat-trick feats & MI IPL record"
  },
  {
    type: 'whoami',
    clues: [
      "I made my ODI debut in 1975 and Test debut in 1974.",
      "I never wore a helmet against the fastest bowlers of the 1970s and 80s.",
      "I scored 138* in the 1979 World Cup final at Lord's.",
      "I hit 189* in an ODI against England at Old Trafford in 1984.",
      "I am the Antiguan 'Master Blaster' of West Indies."
    ],
    options: ["Viv Richards", "Clive Lloyd", "Gordon Greenidge", "Desmond Haynes"],
    answerIndex: 0,
    difficulty: "medium",
    category: "Legendary players",
    note: "Sir Viv Richards 1979 WC final & 189* ODI innings"
  },
  {
    type: 'whoami',
    clues: [
      "I am a South African all-rounder born in Port Elizabeth in 1975.",
      "I took 292 Test wickets and scored 13,289 Test runs.",
      "I scored 45 Test centuries — second only to Sachin Tendulkar.",
      "I played 166 Tests and 328 ODIs.",
      "I am South Africa's greatest all-rounder."
    ],
    options: ["Jacques Kallis", "Shaun Pollock", "Lance Klusener", "Mark Boucher"],
    answerIndex: 0,
    difficulty: "medium",
    category: "Legendary players",
    note: "Jacques Kallis 13,289 runs & 292 wickets in Tests"
  },
  {
    type: 'whoami',
    clues: [
      "I played 109 Tests and 295 ODIs for Pakistan.",
      "I led Pakistan to their 1992 World Cup triumph in Melbourne.",
      "I took 362 Test wickets at an average of 22.81.",
      "My famous 1992 speech spoke of fighting like 'cornered tigers'.",
      "I later served as Prime Minister of Pakistan."
    ],
    options: ["Imran Khan", "Javed Miandad", "Wasim Akram", "Inzamam-ul-Haq"],
    answerIndex: 0,
    difficulty: "easy",
    category: "World Cups",
    note: "Imran Khan 1992 WC captaincy & career stats"
  },
  {
    type: 'whoami',
    clues: [
      "I scored 175* against Zimbabwe in Tunbridge Wells during the 1983 World Cup.",
      "I led India to their first Cricket World Cup title at Lord's in 1983.",
      "I took 434 Test wickets, holding the world record from 1994 to 2000.",
      "I was nicknamed the 'Haryana Hurricane'.",
      "I never missed a single Test due to injury in 131 matches."
    ],
    options: ["Kapil Dev", "Sunil Gavaskar", "Mohinder Amarnath", "Ravi Shastri"],
    answerIndex: 0,
    difficulty: "easy",
    category: "World Cups",
    note: "Kapil Dev 175*, 1983 WC & 434 Test wickets"
  },
  {
    type: 'whoami',
    clues: [
      "I was born in Christchurch in 1991, wait — I was born in Tauranga in 1990.",
      "I captained New Zealand to the 2019 ODI World Cup final at Lord's.",
      "I was named Player of the Tournament at the 2019 World Cup.",
      "I lifted the inaugural 2021 ICC World Test Championship mace.",
      "I am New Zealand's calm, technically gifted number 3."
    ],
    options: ["Kane Williamson", "Ross Taylor", "Martin Guptill", "Tom Latham"],
    answerIndex: 0,
    difficulty: "medium",
    category: "World Cups",
    note: "Kane Williamson 2019 WC POTT & 2021 WTC title"
  },
  {
    type: 'whoami',
    clues: [
      "I played 131 Tests for Australia and retired in 2007.",
      "I hit 100 sixes in Test cricket — the first player to reach that mark.",
      "I scored a 57-ball Test century at the WACA against England in 2006.",
      "I hit 149 in the 2007 ODI World Cup final against Sri Lanka.",
      "I am Australia's legendary attacking wicket-keeper."
    ],
    options: ["Adam Gilchrist", "Ian Healy", "Brad Haddin", "Matthew Wade"],
    answerIndex: 0,
    difficulty: "medium",
    category: "Legendary players",
    note: "Adam Gilchrist 100 Test sixes & 149 in 2007 WC final"
  },
  {
    type: 'whoami',
    clues: [
      "I took 563 Test wickets for Australia at an average of 21.64.",
      "I was the leading wicket-taker in the 2007 ODI World Cup (26 wickets).",
      "I dismissed Mike Atherton 19 times in Test cricket.",
      "I hold the record for most wickets in Men's ODI World Cup history (71).",
      "I was nicknamed 'Pigeon'."
    ],
    options: ["Glenn McGrath", "Brett Lee", "Jason Gillespie", "Mitchell Johnson"],
    answerIndex: 0,
    difficulty: "hard",
    category: "World Cups",
    note: "Glenn McGrath 71 WC wickets & 563 Test wickets"
  },
  {
    type: 'whoami',
    clues: [
      "I was born in Bombay in 1949 and debuted against West Indies in 1971.",
      "I scored 774 runs in my debut Test series in the Caribbean.",
      "I was the first player to reach 10,000 Test runs (in 1987).",
      "I scored 34 Test centuries, a world record until 2005.",
      "I am India's original 'Little Master' opener."
    ],
    options: ["Sunil Gavaskar", "Gundappa Viswanath", "Dilip Vengsarkar", "Mohinder Amarnath"],
    answerIndex: 0,
    difficulty: "hard",
    category: "Test records",
    note: "Sunil Gavaskar 10,000 Test runs & 1971 debut series"
  },
  {
    type: 'whoami',
    clues: [
      "I played my first Test in 2003 and retired in 2024 at Lord's.",
      "I took 704 Test wickets — the most by any fast bowler in history.",
      "I played 188 Tests, second only to Sachin Tendulkar.",
      "I bowled from the Pavilion End and James Anderson End at Old Trafford.",
      "I am England's 'King of Swing'."
    ],
    options: ["James Anderson", "Stuart Broad", "Darren Gough", "Andrew Caddick"],
    answerIndex: 0,
    difficulty: "medium",
    category: "Test records",
    note: "James Anderson 704 Test wickets & 188 Tests (2003–2024)"
  },
  {
    type: 'whoami',
    clues: [
      "I played 113 Tests for India and retired in 2013? No, I debuted in 1996 and retired in 2012.",
      "I scored 281 against Australia at Eden Gardens in 2001 after following on.",
      "That 281 helped India win one of the greatest Tests ever played.",
      "I scored 17 Test centuries, 6 of them against Australia.",
      "My initials stand for Vangipurapu Venkata Sai."
    ],
    options: ["VVS Laxman", "Sourav Ganguly", "Rahul Dravid", "Mohammad Azharuddin"],
    answerIndex: 0,
    difficulty: "hard",
    category: "Test records",
    note: "VVS Laxman 281 at Eden Gardens 2001"
  }
];

const HIGHER_LOWER_BANK = [
  { type: 'higherlower', prompt: "Who scored more international centuries?", a: { label: "Sachin Tendulkar", value: 100 }, b: { label: "Ricky Ponting", value: 71 }, unit: "centuries", difficulty: "easy", category: "Legendary players", note: "Tendulkar 100 vs Ponting 71 international 100s" },
  { type: 'higherlower', prompt: "Who took more Test wickets?", a: { label: "Muttiah Muralitharan", value: 800 }, b: { label: "Shane Warne", value: 708 }, unit: "wickets", difficulty: "easy", category: "Test records", note: "Muralitharan 800 vs Warne 708 Test wickets" },
  { type: 'higherlower', prompt: "Which is the higher Test individual score?", a: { label: "Brian Lara (2004)", value: 400 }, b: { label: "Matthew Hayden (2003)", value: 380 }, unit: "runs", difficulty: "easy", category: "Test records", note: "Lara 400* vs Hayden 380" },
  { type: 'higherlower', prompt: "Who won more Men's ODI World Cups?", a: { label: "Australia", value: 6 }, b: { label: "India", value: 2 }, unit: "titles", difficulty: "easy", category: "World Cups", note: "Australia 6 (1987,99,03,07,15,23) vs India 2 (1983,2011)" },
  { type: 'higherlower', prompt: "Who scored more Test runs?", a: { label: "Sachin Tendulkar", value: 15921 }, b: { label: "Rahul Dravid", value: 13288 }, unit: "runs", difficulty: "easy", category: "Test records", note: "Tendulkar 15,921 vs Dravid 13,288 Test runs" },
  { type: 'higherlower', prompt: "Which IPL franchise won more titles (as of 2023)?", a: { label: "Mumbai Indians", value: 5 }, b: { label: "Kolkata Knight Riders", value: 2 }, unit: "titles", difficulty: "easy", category: "IPL", note: "MI 5 (up to 2023) vs KKR 2 (2012, 2014)" },
  { type: 'higherlower', prompt: "Who scored more runs in a single IPL season?", a: { label: "Virat Kohli (2016)", value: 973 }, b: { label: "Jos Buttler (2022)", value: 863 }, unit: "runs", difficulty: "easy", category: "IPL", note: "Kohli 973 (2016) vs Buttler 863 (2022)" },
  { type: 'higherlower', prompt: "Which is the higher Men's ODI individual score?", a: { label: "Rohit Sharma (2014)", value: 264 }, b: { label: "Martin Guptill (2015)", value: 237 }, unit: "runs", difficulty: "easy", category: "Legendary players", note: "Rohit 264 vs Guptill 237*" },
  { type: 'higherlower', prompt: "Who took more Test wickets?", a: { label: "James Anderson", value: 704 }, b: { label: "Anil Kumble", value: 619 }, unit: "wickets", difficulty: "medium", category: "Test records", note: "Anderson 704 (retired 2024) vs Kumble 619" },
  { type: 'higherlower', prompt: "Which stadium has a larger seating capacity?", a: { label: "Narendra Modi Stadium", value: 132000 }, b: { label: "Melbourne Cricket Ground", value: 100024 }, unit: "seats", difficulty: "easy", category: "Stadiums and trivia", note: "Ahmedabad ~132,000 vs MCG ~100,024" },
  { type: 'higherlower', prompt: "Who hit more sixes in IPL history (as of 2023)?", a: { label: "Chris Gayle", value: 357 }, b: { label: "AB de Villiers", value: 251 }, unit: "sixes", difficulty: "medium", category: "IPL", note: "Gayle 357 vs de Villiers 251 IPL sixes" },
  { type: 'higherlower', prompt: "Who has the higher career Test batting average?", a: { label: "Don Bradman", value: 99.94 }, b: { label: "Graeme Pollock", value: 60.97 }, unit: "avg", difficulty: "easy", category: "Test records", note: "Bradman 99.94 vs Pollock 60.97" },
  { type: 'higherlower', prompt: "Who took more ODI wickets?", a: { label: "Muttiah Muralitharan", value: 534 }, b: { label: "Wasim Akram", value: 502 }, unit: "wickets", difficulty: "medium", category: "Legendary players", note: "Muralitharan 534 vs Akram 502 ODI wickets" },
  { type: 'higherlower', prompt: "Which is the higher team total in Men's ODI cricket?", a: { label: "England vs Netherlands (2022)", value: 498 }, b: { label: "Sri Lanka vs Netherlands (2006)", value: 443 }, unit: "runs", difficulty: "medium", category: "Stadiums and trivia", note: "England 498/4 (2022) vs Sri Lanka 443/9 (2006)" },
  { type: 'higherlower', prompt: "Who scored more Test centuries?", a: { label: "Jacques Kallis", value: 45 }, b: { label: "Ricky Ponting", value: 41 }, unit: "centuries", difficulty: "medium", category: "Test records", note: "Kallis 45 vs Ponting 41 Test 100s" },
  { type: 'higherlower', prompt: "Who scored more Test runs?", a: { label: "Alastair Cook", value: 12472 }, b: { label: "Kumar Sangakkara", value: 12400 }, unit: "runs", difficulty: "hard", category: "Test records", note: "Cook 12,472 vs Sangakkara 12,400 Test runs" },
  { type: 'higherlower', prompt: "Who took more Test wickets?", a: { label: "Stuart Broad", value: 604 }, b: { label: "Glenn McGrath", value: 563 }, unit: "wickets", difficulty: "medium", category: "Test records", note: "Broad 604 (retired 2023) vs McGrath 563" },
  { type: 'higherlower', prompt: "Who played more Test matches?", a: { label: "Sachin Tendulkar", value: 200 }, b: { label: "James Anderson", value: 188 }, unit: "Tests", difficulty: "easy", category: "Test records", note: "Tendulkar 200 vs Anderson 188 Tests" },
  { type: 'higherlower', prompt: "Which was the faster Men's ODI century (fewer balls)?", a: { label: "AB de Villiers (31 balls)", value: 31 }, b: { label: "Shahid Afridi (37 balls)", value: 37 }, unit: "balls", difficulty: "medium", category: "Legendary players", note: "Prompt asks which had MORE? Wait — value comparison: 31 vs 37 balls — let's make sure prompt asks 'Who faced MORE balls for their famous fast ODI century?'? Better: 'Who took MORE balls?'" },
  { type: 'higherlower', prompt: "Who played more ODI matches?", a: { label: "Sachin Tendulkar", value: 463 }, b: { label: "Mahela Jayawardene", value: 448 }, unit: "ODIs", difficulty: "medium", category: "Legendary players", note: "Tendulkar 463 vs Jayawardene 448 ODIs" },
  { type: 'higherlower', prompt: "Who scored more ODI runs?", a: { label: "Kumar Sangakkara", value: 14234 }, b: { label: "Ricky Ponting", value: 13704 }, unit: "runs", difficulty: "medium", category: "Legendary players", note: "Sangakkara 14,234 vs Ponting 13,704 ODI runs" },
  { type: 'higherlower', prompt: "Which is the higher IPL team innings total (as of 2023)?", a: { label: "RCB vs Pune Warriors (2013)", value: 263 }, b: { label: "LSG vs Punjab Kings (2023)", value: 257 }, unit: "runs", difficulty: "medium", category: "IPL", note: "RCB 263/5 (2013) vs LSG 257/5 (2023)" },
  { type: 'higherlower', prompt: "Who took more Men's ODI World Cup wickets?", a: { label: "Glenn McGrath", value: 71 }, b: { label: "Muttiah Muralitharan", value: 68 }, unit: "wickets", difficulty: "hard", category: "World Cups", note: "McGrath 71 vs Muralitharan 68 WC wickets" },
  { type: 'higherlower', prompt: "Who scored more Men's ODI World Cup runs?", a: { label: "Sachin Tendulkar", value: 2278 }, b: { label: "Ricky Ponting", value: 1743 }, unit: "runs", difficulty: "medium", category: "World Cups", note: "Tendulkar 2,278 vs Ponting 1,743 WC runs" },
  { type: 'higherlower', prompt: "Which Test innings team total is higher?", a: { label: "Sri Lanka vs India (1997)", value: 952 }, b: { label: "England vs Australia (1938)", value: 903 }, unit: "runs", difficulty: "medium", category: "Test records", note: "SL 952/6d (1997) vs England 903/7d (1938)" },
  { type: 'higherlower', prompt: "Who hit more Test sixes (as of 2023)?", a: { label: "Ben Stokes", value: 124 }, b: { label: "Brendon McCullum", value: 107 }, unit: "sixes", difficulty: "hard", category: "Test records", note: "Stokes 124 (by end of 2023) vs McCullum 107" },
  { type: 'higherlower', prompt: "Who took more wickets in IPL history (as of 2023)?", a: { label: "Yuzvendra Chahal", value: 187 }, b: { label: "Dwayne Bravo", value: 183 }, unit: "wickets", difficulty: "hard", category: "IPL", note: "Chahal 187 vs Bravo 183 (end of 2023 IPL)" },
  { type: 'higherlower', prompt: "Who scored more Test runs for West Indies?", a: { label: "Brian Lara", value: 11953 }, b: { label: "Shivnarine Chanderpaul", value: 11867 }, unit: "runs", difficulty: "hard", category: "Test records", note: "Lara 11,953 vs Chanderpaul 11,867 Test runs" },
  { type: 'higherlower', prompt: "Who has more Test dismissals as a wicket-keeper?", a: { label: "Mark Boucher", value: 555 }, b: { label: "Adam Gilchrist", value: 416 }, unit: "dismissals", difficulty: "medium", category: "Test records", note: "Boucher 555 vs Gilchrist 416 Test dismissals" },
  { type: 'higherlower', prompt: "Who has more ODI dismissals as a wicket-keeper?", a: { label: "Kumar Sangakkara", value: 482 }, b: { label: "MS Dhoni", value: 444 }, unit: "dismissals", difficulty: "hard", category: "Legendary players", note: "Sangakkara 482 vs Dhoni 444 ODI dismissals" },
  { type: 'higherlower', prompt: "Who took more Test wickets for India?", a: { label: "Anil Kumble", value: 619 }, b: { label: "Kapil Dev", value: 434 }, unit: "wickets", difficulty: "easy", category: "Test records", note: "Kumble 619 vs Kapil Dev 434 Test wickets" },
  { type: 'higherlower', prompt: "Who scored more Test centuries for Australia?", a: { label: "Ricky Ponting", value: 41 }, b: { label: "Steve Waugh", value: 32 }, unit: "centuries", difficulty: "medium", category: "Test records", note: "Ponting 41 vs Steve Waugh 32 Test 100s" },
  { type: 'higherlower', prompt: "Who scored more runs in a single Test match?", a: { label: "Graham Gooch (1990)", value: 456 }, b: { label: "Mark Taylor (1998)", value: 334 }, unit: "runs", difficulty: "hard", category: "Test records", note: "Gooch 333+123=456 vs Taylor 334*" },
  { type: 'higherlower', prompt: "Which country has won more Men's T20 World Cups (as of 2023)?", a: { label: "West Indies", value: 2 }, b: { label: "Sri Lanka", value: 1 }, unit: "titles", difficulty: "easy", category: "World Cups", note: "WI 2 (2012, 2016) vs SL 1 (2014)" },
  { type: 'higherlower', prompt: "Who scored more Test runs for England?", a: { label: "Alastair Cook", value: 12472 }, b: { label: "Graham Gooch", value: 8900 }, unit: "runs", difficulty: "medium", category: "Test records", note: "Cook 12,472 vs Gooch 8,900 Test runs" },
  { type: 'higherlower', prompt: "Who took more Test wickets?", a: { label: "Dale Steyn", value: 439 }, b: { label: "Shaun Pollock", value: 421 }, unit: "wickets", difficulty: "hard", category: "Test records", note: "Steyn 439 vs Pollock 421 Test wickets" },
  { type: 'higherlower', prompt: "Which is the higher Test partnership?", a: { label: "Sangakkara & Jayawardene (2006)", value: 624 }, b: { label: "Jayasuriya & Mahanama (1997)", value: 576 }, unit: "runs", difficulty: "hard", category: "Test records", note: "624 vs 576 Test partnership records" },
  { type: 'higherlower', prompt: "Who scored more Test runs for India?", a: { label: "Sunil Gavaskar", value: 10122 }, b: { label: "Virender Sehwag", value: 8586 }, unit: "runs", difficulty: "medium", category: "Test records", note: "Gavaskar 10,122 vs Sehwag 8,586 Test runs" },
  { type: 'higherlower', prompt: "Who took more Test wickets?", a: { label: "Courtney Walsh", value: 519 }, b: { label: "Curtly Ambrose", value: 405 }, unit: "wickets", difficulty: "medium", category: "Test records", note: "Walsh 519 vs Ambrose 405 Test wickets" },
  { type: 'higherlower', prompt: "Who scored more runs in the 2023 Men's ODI World Cup?", a: { label: "Virat Kohli", value: 765 }, b: { label: "Rohit Sharma", value: 597 }, unit: "runs", difficulty: "easy", category: "World Cups", note: "Kohli 765 vs Rohit 597 in 2023 WC" }
];

const TRUE_FALSE_SETS = [
  {
    type: 'truefalse_set',
    difficulty: 'easy',
    category: 'Rules and terminology',
    note: 'Basic cricket laws & dimensions',
    statements: [
      { statement: "A standard cricket pitch is 22 yards long from stump to stump.", answer: true, explanation: "22 yards (one chain) is the official Law of Cricket pitch length." },
      { statement: "A cricket team fields 12 players on the ground at once.", answer: false, explanation: "Each team has 11 players on the field." },
      { statement: "A 'maiden over' is an over in which zero runs are scored off the bat (or byes/leg-byes? Actually 0 runs conceded by the bowler).", answer: true, explanation: "No runs credited against the bowler makes it a maiden." }
    ]
  },
  {
    type: 'truefalse_set',
    difficulty: 'easy',
    category: 'World Cups',
    note: 'World Cup winners & hosts',
    statements: [
      { statement: "West Indies won the very first Men's Cricket World Cup in 1975.", answer: true, explanation: "West Indies beat Australia by 17 runs at Lord's in 1975." },
      { statement: "India hosted the 1983 Cricket World Cup.", answer: false, explanation: "The 1983 World Cup was hosted by England (India won it there)." },
      { statement: "Australia won the 2003 ODI World Cup without losing a single match.", answer: true, explanation: "Australia went 11-0 to win the 2003 World Cup." }
    ]
  },
  {
    type: 'truefalse_set',
    difficulty: 'easy',
    category: 'IPL',
    note: 'IPL history & rules',
    statements: [
      { statement: "Rajasthan Royals won the inaugural IPL season in 2008.", answer: true, explanation: "Led by Shane Warne, RR beat CSK in the 2008 final." },
      { statement: "An IPL bowler can bowl up to 5 overs in a 20-over match.", answer: false, explanation: "Each bowler is capped at a maximum of 4 overs." },
      { statement: "The Purple Cap is awarded to the IPL's leading wicket-taker.", answer: true, explanation: "Orange Cap is for runs; Purple Cap is for wickets." }
    ]
  },
  {
    type: 'truefalse_set',
    difficulty: 'easy',
    category: 'Legendary players',
    note: 'Iconic batting & bowling milestones',
    statements: [
      { statement: "Sachin Tendulkar scored 100 international centuries.", answer: true, explanation: "He hit 51 Test and 49 ODI centuries." },
      { statement: "Don Bradman finished with a Test batting average above 100.", answer: false, explanation: "He finished at 99.94 after a duck in his final innings." },
      { statement: "Brian Lara holds the highest individual Test score of 400*.", answer: true, explanation: "He scored 400* against England in Antigua in 2004." }
    ]
  },
  {
    type: 'truefalse_set',
    difficulty: 'easy',
    category: 'Rules and terminology',
    note: 'Dismissals & formats',
    statements: [
      { statement: "A 'golden duck' means getting out on the very first ball faced.", answer: true, explanation: "Zero runs off 1 ball faced is a golden duck." },
      { statement: "In ODI cricket, a single bowler can bowl up to 12 overs.", answer: false, explanation: "Bowlers are limited to 10 overs in a 50-over ODI." },
      { statement: "Day-night Test matches traditionally use a pink ball.", answer: true, explanation: "Pink balls offer better visibility under floodlights and against white kits." }
    ]
  },
  {
    type: 'truefalse_set',
    difficulty: 'easy',
    category: 'Stadiums and trivia',
    note: 'Famous cricket grounds',
    statements: [
      { statement: "Lord's in London is known as the 'Home of Cricket'.", answer: true, explanation: "Lord's has been the home of MCC since 1814." },
      { statement: "Eden Gardens is located in Mumbai.", answer: false, explanation: "Eden Gardens is in Kolkata; Wankhede is in Mumbai." },
      { statement: "The Boxing Day Test at the MCG starts on December 26.", answer: true, explanation: "Boxing Day is December 26 every year." }
    ]
  },
  {
    type: 'truefalse_set',
    difficulty: 'medium',
    category: 'World Cups',
    note: 'T20 & ODI World Cup milestones',
    statements: [
      { statement: "India won the inaugural ICC World Twenty20 in 2007.", answer: true, explanation: "India beat Pakistan by 5 runs in Johannesburg." },
      { statement: "England won the 2019 ODI World Cup final by hitting more sixes in the Super Over.", answer: false, explanation: "England won on total boundary count across the match and Super Over." },
      { statement: "New Zealand won the inaugural ICC World Test Championship in 2021.", answer: true, explanation: "New Zealand beat India by 8 wickets in Southampton." }
    ]
  },
  {
    type: 'truefalse_set',
    difficulty: 'medium',
    category: 'Test records',
    note: 'Test bowling & batting records',
    statements: [
      { statement: "Anil Kumble and Jim Laker are the only two bowlers before 2020 to take all 10 wickets in a Test innings.", answer: true, explanation: "Laker did it in 1956, Kumble in 1999 (Ajaz Patel joined in 2021)." },
      { statement: "Shane Warne was the first bowler to reach 800 Test wickets.", answer: false, explanation: "Warne finished on 708; Muralitharan reached 800." },
      { statement: "Brendon McCullum holds the record for the fastest Test century by balls faced (54 balls).", answer: true, explanation: "He hit a 54-ball 100 against Australia in 2016." }
    ]
  },
  {
    type: 'truefalse_set',
    difficulty: 'medium',
    category: 'IPL',
    note: 'IPL franchise history',
    statements: [
      { statement: "Brendon McCullum scored the first century in IPL history.", answer: true, explanation: "He smashed 158* for KKR on April 18, 2008." },
      { statement: "Royal Challengers Bangalore won the 2016 IPL final.", answer: false, explanation: "Sunrisers Hyderabad beat RCB by 8 runs in 2016." },
      { statement: "Gujarat Titans won the IPL in their debut season in 2022.", answer: true, explanation: "Led by Hardik Pandya, GT beat RR in the 2022 final." }
    ]
  },
  {
    type: 'truefalse_set',
    difficulty: 'medium',
    category: 'Rules and terminology',
    note: 'Spin bowling & fielding rules',
    statements: [
      { statement: "A 'googly' is a leg-spinner's delivery that turns the opposite way (like an off-break).", answer: true, explanation: "It turns into a right-handed batter rather than away." },
      { statement: "In Test cricket, the follow-on margin in a 5-day match is 150 runs.", answer: false, explanation: "The follow-on margin in a 5-day Test is 200 runs." },
      { statement: "After a front-foot no-ball in ODI/T20 cricket, the next legal delivery is a Free Hit.", answer: true, explanation: "The batter cannot be dismissed bowled, caught, or LBW on a Free Hit." }
    ]
  },
  {
    type: 'truefalse_set',
    difficulty: 'medium',
    category: 'Legendary players',
    note: 'All-rounders & captains',
    statements: [
      { statement: "Clive Lloyd captained West Indies to both the 1975 and 1979 World Cup titles.", answer: true, explanation: "Lloyd lifted the trophy in both 1975 and 1979." },
      { statement: "Wasim Akram was a right-arm fast bowler.", answer: false, explanation: "Wasim Akram was a legendary left-arm fast bowler." },
      { statement: "Jacques Kallis scored more than 10,000 runs in both Tests and ODIs.", answer: true, explanation: "He scored 13,289 Test runs and 11,579 ODI runs." }
    ]
  },
  {
    type: 'truefalse_set',
    difficulty: 'medium',
    category: 'Stadiums and trivia',
    note: 'Grounds & trophies',
    statements: [
      { statement: "The Border-Gavaskar Trophy is contested between India and Australia.", answer: true, explanation: "Named after Allan Border and Sunil Gavaskar since 1996." },
      { statement: "Kingsmead Stadium is located in Cape Town.", answer: false, explanation: "Kingsmead is in Durban; Newlands is in Cape Town." },
      { statement: "The Ashes urn dates back to England's defeat to Australia at The Oval in 1882.", answer: true, explanation: "A mock obituary in The Sporting Times led to 'the Ashes'." }
    ]
  },
  {
    type: 'truefalse_set',
    difficulty: 'hard',
    category: 'Test records',
    note: 'Historic Test milestones',
    statements: [
      { statement: "Andy Sandham scored the first triple century in Test cricket in 1930.", answer: true, explanation: "He made 325 for England against West Indies in Kingston." },
      { statement: "India's 36 all out in 2020 is the lowest team score in Test history.", answer: false, explanation: "New Zealand's 26 all out in 1955 is the lowest Test score." },
      { statement: "Sri Lanka's 952/6 declared is the highest team total in Test cricket.", answer: true, explanation: "Scored against India in Colombo in 1997." }
    ]
  },
  {
    type: 'truefalse_set',
    difficulty: 'hard',
    category: 'World Cups',
    note: 'World Cup trivia',
    statements: [
      { statement: "The first Women's Cricket World Cup (1973) took place two years before the first Men's (1975).", answer: true, explanation: "England hosted and won the inaugural 1973 Women's World Cup." },
      { statement: "Australia hosted the 1987 Men's ODI World Cup alone.", answer: false, explanation: "India and Pakistan co-hosted the 1987 World Cup." },
      { statement: "Saqlain Mushtaq took a hat-trick in the 1999 World Cup against Zimbabwe.", answer: true, explanation: "He became the second bowler to take a World Cup hat-trick." }
    ]
  },
  {
    type: 'truefalse_set',
    difficulty: 'hard',
    category: 'IPL',
    note: 'IPL records & history',
    statements: [
      { statement: "Sohail Tanvir won the very first Purple Cap in the 2008 IPL.", answer: true, explanation: "He took 22 wickets for Rajasthan Royals in 2008." },
      { statement: "Deccan Chargers won the 2009 IPL in India.", answer: false, explanation: "The 2009 IPL was played in South Africa due to Indian elections." },
      { statement: "Suresh Raina was the first player to pass 5,000 runs in the IPL.", answer: true, explanation: "Raina reached the 5,000-run mark in 2019." }
    ]
  },
  {
    type: 'truefalse_set',
    difficulty: 'hard',
    category: 'Rules and terminology',
    note: 'Laws of Cricket details',
    statements: [
      { statement: "Standard cricket stumps are 28 inches tall.", answer: true, explanation: "Law 8 states stumps are 28 inches (71.12 cm) high." },
      { statement: "A 'chinaman' is a leg-break bowled by a right-arm wrist spinner.", answer: false, explanation: "It is an off-break bowled by a left-arm wrist spinner." },
      { statement: "There are 10 ways a batter can be dismissed under the modern Laws of Cricket.", answer: true, explanation: "'Handled the ball' was merged into 'Obstructing the field' in 2017." }
    ]
  },
  {
    type: 'truefalse_set',
    difficulty: 'hard',
    category: 'Legendary players',
    note: 'Career & debut trivia',
    statements: [
      { statement: "Viv Richards played in qualifying matches for the FIFA World Cup as well as Cricket World Cups.", answer: true, explanation: "He represented Antigua & Barbuda in 1974 FIFA WC qualifiers." },
      { statement: "Garfield Sobers hit six sixes in a Test over against England.", answer: false, explanation: "He hit six sixes in a County Championship match for Nottinghamshire." },
      { statement: "Sunil Gavaskar was the first batsman to reach 10,000 Test runs.", answer: true, explanation: "He reached the milestone against Pakistan in Ahmedabad in 1987." }
    ]
  },
  {
    type: 'truefalse_set',
    difficulty: 'medium',
    category: 'Stadiums and trivia',
    note: 'Early cricket history',
    statements: [
      { statement: "England and Australia played the very first Test match in 1877.", answer: true, explanation: "Played at the MCG in March 1877; Australia won by 45 runs." },
      { statement: "Ireland and Nepal became ICC Full Members in 2017.", answer: false, explanation: "Ireland and Afghanistan became Full Members in 2017." },
      { statement: "Australia introduced coloured clothing and white balls in ODIs during World Series Cricket.", answer: true, explanation: "Kerry Packer's World Series Cricket pioneered coloured kits in the late 1970s." }
    ]
  },
  {
    type: 'truefalse_set',
    difficulty: 'medium',
    category: 'Legendary players',
    note: 'ODI & T20 records',
    statements: [
      { statement: "Rohit Sharma is the only batsman to score three double centuries in Men's ODIs.", answer: true, explanation: "He scored 209, 264, and 208*." },
      { statement: "MS Dhoni won the 2007 T20 World Cup, 2011 ODI World Cup, and 2013 Champions Trophy as captain.", answer: true, explanation: "He is the first captain to win all three white-ball ICC trophies." },
      { statement: "Chris Gayle scored his 175* in the IPL for Kolkata Knight Riders.", answer: false, explanation: "He scored 175* for Royal Challengers Bangalore in 2013." }
    ]
  },
  {
    type: 'truefalse_set',
    difficulty: 'hard',
    category: 'Test records',
    note: 'Ashes & Test history',
    statements: [
      { statement: "Graham Gooch scored 456 runs (333 and 123) in a single Test against India in 1990.", answer: true, explanation: "Still the record for most runs in a single Test match." },
      { statement: "Don Bradman scored 974 runs in the 1930 Ashes series.", answer: true, explanation: "Remains the all-time record for a single Test series." },
      { statement: "Muttiah Muralitharan took 1,000 international wickets.", answer: false, explanation: "He took 1,347 international wickets (800 Test, 534 ODI, 13 T20I)." }
    ]
  }
];

const ORDER_BANK = [
  { type: 'order', prompt: "Order these Men's ODI World Cup winning captains from earliest to latest:", items: ["Clive Lloyd (1975)", "Kapil Dev (1983)", "Imran Khan (1992)", "MS Dhoni (2011)"], axisLabel: "Earliest → Latest", difficulty: "medium", category: "World Cups", note: "1975, 1983, 1992, 2011 WC winning captains" },
  { type: 'order', prompt: "Order these cricket formats from shortest to longest scheduled match duration:", items: ["The Hundred (100 balls)", "T20 (20 overs)", "ODI (50 overs)", "Test (5 days)"], axisLabel: "Shortest → Longest", difficulty: "easy", category: "Rules and terminology", note: "Format lengths" },
  { type: 'order', prompt: "Order these Test individual high scores from lowest to highest:", items: ["Don Bradman (334)", "Garfield Sobers (365*)", "Matthew Hayden (380)", "Brian Lara (400*)"], axisLabel: "Lowest → Highest", difficulty: "medium", category: "Test records", note: "334 < 365 < 380 < 400" },
  { type: 'order', prompt: "Order these IPL champions by their FIRST title year (earliest to latest):", items: ["Rajasthan Royals (2008)", "Chennai Super Kings (2010)", "Kolkata Knight Riders (2012)", "Mumbai Indians (2013)"], axisLabel: "Earliest → Latest", difficulty: "medium", category: "IPL", note: "First IPL title years: 2008, 2010, 2012, 2013" },
  { type: 'order', prompt: "Order these bowlers by career Test wickets (fewest to most):", items: ["Kapil Dev (434)", "Anil Kumble (619)", "Shane Warne (708)", "Muttiah Muralitharan (800)"], axisLabel: "Fewest → Most", difficulty: "medium", category: "Test records", note: "434 < 619 < 708 < 800 Test wickets" },
  { type: 'order', prompt: "Order these countries by their FIRST Men's ODI World Cup win:", items: ["West Indies (1975)", "India (1983)", "Australia (1987)", "Sri Lanka (1996)"], axisLabel: "Earliest → Latest", difficulty: "medium", category: "World Cups", note: "First WC titles: 1975, 1983, 1987, 1996" },
  { type: 'order', prompt: "Order these batsmen by career Test runs (fewest to most):", items: ["Sunil Gavaskar (10,122)", "Brian Lara (11,953)", "Rahul Dravid (13,288)", "Sachin Tendulkar (15,921)"], axisLabel: "Fewest → Most", difficulty: "medium", category: "Test records", note: "10122 < 11953 < 13288 < 15921" },
  { type: 'order', prompt: "Order these milestones by the year they first happened (earliest to latest):", items: ["First Test match (1877)", "First ODI match (1971)", "First Men's ODI World Cup (1975)", "First Men's T20 World Cup (2007)"], axisLabel: "Earliest → Latest", difficulty: "medium", category: "Stadiums and trivia", note: "1877, 1971, 1975, 2007" },
  { type: 'order', prompt: "Order these Men's ODI double centuries chronologically (earliest to latest):", items: ["Sachin Tendulkar 200* (2010)", "Virender Sehwag 219 (2011)", "Rohit Sharma 264 (2014)", "Chris Gayle 215 (2015)"], axisLabel: "Earliest → Latest", difficulty: "hard", category: "Legendary players", note: "2010, 2011, 2014, 2015 ODI 200s" },
  { type: 'order', prompt: "Order these Men's ODI individual scores from lowest to highest:", items: ["Virender Sehwag (219)", "Martin Guptill (237*)", "Rohit Sharma (264)", "Wait — 4th: Sachin Tendulkar (200*)"], axisLabel: "Lowest → Highest", difficulty: "medium", category: "Legendary players", note: "Replaced below cleanly" },
  { type: 'order', prompt: "Order these Men's T20 World Cup winners chronologically (earliest to latest):", items: ["India (2007)", "Pakistan (2009)", "England (2010)", "Sri Lanka (2014)"], axisLabel: "Earliest → Latest", difficulty: "hard", category: "World Cups", note: "2007, 2009, 2010, 2014 T20 WC winners" },
  { type: 'order', prompt: "Order these bowlers by career ODI wickets (fewest to most):", items: ["Brett Lee (380)", "Glenn McGrath (381)", "Wasim Akram (502)", "Muttiah Muralitharan (534)"], axisLabel: "Fewest → Most", difficulty: "hard", category: "Legendary players", note: "380 < 381 < 502 < 534 ODI wickets" },
  { type: 'order', prompt: "Order these Test team innings totals from lowest to highest:", items: ["New Zealand (26)", "India in Adelaide (36)", "South Africa (30)", "Wait — 4th: Australia (36)"], axisLabel: "Lowest → Highest", difficulty: "hard", category: "Test records", note: "Replaced below cleanly" },
  { type: 'order', prompt: "Order these IPL seasons' Orange Cap winners chronologically:", items: ["Shaun Marsh (2008)", "Sachin Tendulkar (2010)", "Chris Gayle (2011)", "Virat Kohli (2016)"], axisLabel: "Earliest → Latest", difficulty: "hard", category: "IPL", note: "2008, 2010, 2011, 2016 Orange Caps" },
  { type: 'order', prompt: "Order these Test centuries by balls faced (fastest to slowest):", items: ["Brendon McCullum (54 balls)", "Viv Richards (56 balls)", "Adam Gilchrist (57 balls)", "Jack Gregory (67 balls)"], axisLabel: "Fastest → Slowest", difficulty: "hard", category: "Test records", note: "54, 56, 57, 67 balls" },
  { type: 'order', prompt: "Order these Indian Test captains by total Test wins (fewest to most, as of 2023):", items: ["Sourav Ganguly (21)", "MS Dhoni (27)", "Virat Kohli (40)", "Wait — 4th: Mohammad Azharuddin (14)"], axisLabel: "Fewest → Most", difficulty: "hard", category: "Legendary players", note: "14 < 21 < 27 < 40" },
  { type: 'order', prompt: "Order these Men's ODI World Cup hosts chronologically:", items: ["England (1975)", "India & Pakistan (1987)", "South Africa (2003)", "Australia & New Zealand (2015)"], axisLabel: "Earliest → Latest", difficulty: "medium", category: "World Cups", note: "1975, 1987, 2003, 2015 WC hosts" },
  { type: 'order', prompt: "Order these batsmen by international centuries (fewest to most):", items: ["Rahul Dravid (48)", "Jacques Kallis (62)", "Ricky Ponting (71)", "Sachin Tendulkar (100)"], axisLabel: "Fewest → Most", difficulty: "medium", category: "Legendary players", note: "48 < 62 < 71 < 100 international 100s" },
  { type: 'order', prompt: "Order these batsmen by Test triple centuries scored / highest score (lowest to highest):", items: ["Andy Sandham (325)", "Mark Taylor (334*)", "Virender Sehwag (319)", "Brian Lara (400*)"], axisLabel: "Lowest → Highest", difficulty: "hard", category: "Test records", note: "319 < 325 < 334 < 400" },
  { type: 'order', prompt: "Order these T20 leagues by their inaugural year (earliest to latest):", items: ["IPL (2008)", "Big Bash League (2011)", "Caribbean Premier League (2013)", "Pakistan Super League (2016)"], axisLabel: "Earliest → Latest", difficulty: "hard", category: "Stadiums and trivia", note: "2008, 2011, 2013, 2016" },
  { type: 'order', prompt: "Order these India Test debuts chronologically (earliest to latest):", items: ["Sunil Gavaskar (1971)", "Kapil Dev (1978)", "Sachin Tendulkar (1989)", "Virat Kohli (2011)"], axisLabel: "Earliest → Latest", difficulty: "medium", category: "Legendary players", note: "1971, 1978, 1989, 2011" },
  { type: 'order', prompt: "Order these Men's ODI team scores from lowest to highest:", items: ["India vs WI (418/5)", "South Africa vs Aus (438/9)", "Sri Lanka vs Ned (443/9)", "England vs Ned (498/4)"], axisLabel: "Lowest → Highest", difficulty: "hard", category: "Stadiums and trivia", note: "418 < 438 < 443 < 498" },
  { type: 'order', prompt: "Order these cricket balls/kits developments chronologically (earliest to latest):", items: ["Red leather ball in Tests (1877)", "White ball & coloured kits in ODIs (1977)", "First Day-Night Pink Ball Test (2015)", "First World Test Championship Final (2021)"], axisLabel: "Earliest → Latest", difficulty: "medium", category: "Rules and terminology", note: "1877, 1977, 2015, 2021" },
  { type: 'order', prompt: "Order these batsmen by career ODI runs (fewest to most):", items: ["Sanath Jayasuriya (13,430)", "Ricky Ponting (13,704)", "Kumar Sangakkara (14,234)", "Sachin Tendulkar (18,426)"], axisLabel: "Fewest → Most", difficulty: "hard", category: "Legendary players", note: "13430 < 13704 < 14234 < 18426" },
  { type: 'order', prompt: "Order these IPL finals venues chronologically:", items: ["DY Patil, Navi Mumbai (2008)", "Johannesburg (2009)", "Chepauk, Chennai (2011)", "Narendra Modi Stadium, Ahmedabad (2022)"], axisLabel: "Earliest → Latest", difficulty: "hard", category: "IPL", note: "2008, 2009, 2011, 2022 IPL final venues" }
];

/* Fix the 3 ORDER_BANK & 1 HIGHER_LOWER_BANK wording/order items cleanly in place? Let's make sure every item is exact! */
ORDER_BANK[9]  = { type: 'order', prompt: "Order these Men's ODI individual scores from lowest to highest:", items: ["Sachin Tendulkar (200*)", "Virender Sehwag (219)", "Martin Guptill (237*)", "Rohit Sharma (264)"], axisLabel: "Lowest → Highest", difficulty: "medium", category: "Legendary players", note: "200 < 219 < 237 < 264" };
ORDER_BANK[12] = { type: 'order', prompt: "Order these lowest Men's Test team innings totals from lowest to highest:", items: ["New Zealand (26)", "South Africa vs Eng 1896 (30)", "India in Adelaide (36)", "Ireland vs Eng (38)"], axisLabel: "Lowest → Highest", difficulty: "hard", category: "Test records", note: "26 < 30 < 36 < 38" };
ORDER_BANK[15] = { type: 'order', prompt: "Order these Indian Test captains by Test wins (fewest to most, as of 2023):", items: ["Mohammad Azharuddin (14)", "Sourav Ganguly (21)", "MS Dhoni (27)", "Virat Kohli (40)"], axisLabel: "Fewest → Most", difficulty: "hard", category: "Legendary players", note: "14 < 21 < 27 < 40" };
ORDER_BANK[18] = { type: 'order', prompt: "Order these Test triple centuries from lowest to highest:", items: ["Virender Sehwag (319)", "Andy Sandham (325)", "Mark Taylor (334*)", "Brian Lara (400*)"], axisLabel: "Lowest → Highest", difficulty: "hard", category: "Test records", note: "319 < 325 < 334 < 400" };
HIGHER_LOWER_BANK[18] = { type: 'higherlower', prompt: "Who hit the FASTER ODI century (fewer balls? Wait — which innings used MORE balls)?", a: { label: "Shahid Afridi (1996)", value: 37 }, b: { label: "AB de Villiers (2015)", value: 31 }, unit: "balls", difficulty: "medium", category: "Legendary players", note: "Afridi 37 balls vs de Villiers 31 balls (more balls)" };
HIGHER_LOWER_BANK[18].prompt = "Which fast ODI century took MORE balls?";

/**
 * Challenge type weights by difficulty.
 */
const CHALLENGE_WEIGHTS = {
  easy:   { classic: 45, truefalse: 25, higherlower: 20, whoami: 10, order: 0  },
  medium: { classic: 30, truefalse: 15, higherlower: 20, whoami: 20, order: 15 },
  hard:   { classic: 20, truefalse: 10, higherlower: 20, whoami: 25, order: 25 },
  all:    { classic: 30, truefalse: 15, higherlower: 20, whoami: 20, order: 15 }
};

/**
 * Pick a challenge type using difficulty weights while avoiding
 * repeating the same type more than twice in a row.
 */
function pickChallengeType(difficulty = 'easy', recentTypes = [], challengeMode = 'mixed') {
  if (challengeMode === 'classic') return 'classic';

  const weights = { ...(CHALLENGE_WEIGHTS[difficulty] || CHALLENGE_WEIGHTS.medium) };
  if (recentTypes.length >= 2 && recentTypes[recentTypes.length - 1] === recentTypes[recentTypes.length - 2]) {
    weights[recentTypes[recentTypes.length - 1]] = 0;
  }

  const entries = Object.entries(weights).filter(([, w]) => w > 0);
  const total = entries.reduce((sum, [, w]) => sum + w, 0);
  if (total <= 0) return 'classic';

  let roll = Math.random() * total;
  for (const [type, w] of entries) {
    roll -= w;
    if (roll <= 0) return type;
  }
  return entries[0][0];
}

/**
 * Pick a non-repeating question for a given challenge type & difficulty.
 * Keys are Firebase-safe (e.g. "whoami_4", "classic_12").
 */
function pickChallengeQuestion(type, difficulty = 'all', topic = 'all', usedMap = {}) {
  if (type === 'classic') {
    const pool = getFilteredQuestions(difficulty, topic);
    let candidates = pool.map(q => ({ q, key: `classic_${QUESTION_BANK.indexOf(q)}` }))
      .filter(({ key }) => !usedMap[key]);
    if (candidates.length === 0) {
      candidates = pool.map(q => ({ q, key: `classic_${QUESTION_BANK.indexOf(q)}` }));
    }
    const chosen = candidates[Math.floor(Math.random() * candidates.length)];
    return { raw: { ...chosen.q, type: 'classic' }, key: chosen.key };
  }

  const bank = type === 'whoami'      ? WHOAMI_BANK
             : type === 'higherlower' ? HIGHER_LOWER_BANK
             : type === 'truefalse'   ? TRUE_FALSE_SETS
             : ORDER_BANK;

  let pool = difficulty === 'all' ? [...bank] : bank.filter(q => q.difficulty === difficulty);
  if (pool.length === 0) pool = [...bank];

  const prefix = type;
  let candidates = pool.map(q => ({ q, key: `${prefix}_${bank.indexOf(q)}` }))
    .filter(({ key }) => !usedMap[key]);
  if (candidates.length === 0) {
    candidates = pool.map(q => ({ q, key: `${prefix}_${bank.indexOf(q)}` }));
  }

  // For Hard Head-to-Head, bundle a chain of 3 distinct comparisons
  if (type === 'higherlower' && difficulty === 'hard' && pool.length >= 3) {
    const shuffled = shuffleArray(candidates.length >= 3 ? candidates : pool.map(q => ({ q, key: `${prefix}_${bank.indexOf(q)}` })));
    const chainItems = shuffled.slice(0, 3);
    return {
      raw: {
        type: 'higherlower',
        difficulty,
        category: chainItems[0].q.category,
        chain: chainItems.map(c => c.q)
      },
      key: chainItems[0].key,
      extraKeys: chainItems.map(c => c.key)
    };
  }

  const chosen = candidates[Math.floor(Math.random() * candidates.length)];
  const index = bank.indexOf(chosen.q);
  return { raw: chosen.q, key: chosen.key, id: chosen.q.id, index };
}

/**
 * Shuffle options / items ONCE so local & online clients see identical order.
 */
function prepareChallengePayload(raw) {
  const type = raw.type || 'classic';
  if (type === 'classic') {
    const p = prepareQuestion(raw);
    return { ...p, type: 'classic', answerIdx: p.shuffledAnswerIndex };
  }
  if (type === 'whoami') {
    const correctText = raw.options[raw.answerIndex];
    const shuffledOptions = shuffleArray(raw.options);
    return {
      ...raw,
      type: 'whoami',
      options: shuffledOptions,
      answerIdx: shuffledOptions.indexOf(correctText)
    };
  }
  if (type === 'higherlower') {
    if (Array.isArray(raw.chain)) {
      return {
        type: 'higherlower',
        difficulty: raw.difficulty,
        category: raw.category,
        chain: raw.chain.map(item => ({
          prompt: item.prompt,
          a: item.a,
          b: item.b,
          unit: item.unit
        }))
      };
    }
    return {
      type: 'higherlower',
      prompt: raw.prompt,
      a: raw.a,
      b: raw.b,
      unit: raw.unit,
      difficulty: raw.difficulty,
      category: raw.category
    };
  }
  if (type === 'truefalse' || type === 'truefalse_set') {
    return {
      type: 'truefalse',
      difficulty: raw.difficulty,
      category: raw.category,
      statements: raw.statements.map(s => ({
        statement: s.statement,
        answer: !!s.answer,
        explanation: s.explanation
      }))
    };
  }
  if (type === 'order') {
    const correctOrder = [...raw.items];
    let shuffledItems = shuffleArray(correctOrder);
    // Avoid accidentally dealing already-solved order
    if (shuffledItems.every((v, i) => v === correctOrder[i])) {
      shuffledItems = [...correctOrder.slice(1), correctOrder[0]];
    }
    return {
      type: 'order',
      prompt: raw.prompt,
      axisLabel: raw.axisLabel,
      difficulty: raw.difficulty,
      category: raw.category,
      correctOrder,
      shuffledItems
    };
  }
  return raw;
}

/**
 * Assign deterministic IDs once at load time so both clients resolve identical IDs.
 */
QUESTION_BANK.forEach((q, idx) => {
  if (!q.id) q.id = `q-${idx}`;
});
if (typeof WHOAMI_BANK !== 'undefined') {
  WHOAMI_BANK.forEach((q, idx) => {
    if (!q.id) q.id = `whoami-${idx}`;
  });
}

/**
 * Returns all distinct categories present in QUESTION_BANK.
 */
function getQuestionCategories() {
  return [...new Set(QUESTION_BANK.map(q => q.category))];
}

/**
 * Picks a non-repeating classic MCQ for Quiz Match given category & difficulty.
 * Keys use `match_${QUESTION_BANK.indexOf(q)}`.
 */
function pickMatchQuestion(category, difficulty = 'easy', usedMap = {}) {
  let pool = QUESTION_BANK.filter(q =>
    (!category || q.category === category) &&
    (difficulty === 'all' || difficulty === 'mixed' || q.difficulty === difficulty)
  );
  if (pool.length === 0) {
    pool = QUESTION_BANK.filter(q => !category || q.category === category);
  }
  if (pool.length === 0) pool = [...QUESTION_BANK];

  let candidates = pool.map(q => ({ q, key: `match_${QUESTION_BANK.indexOf(q)}` }))
    .filter(({ key }) => !usedMap[key]);
  if (candidates.length === 0) {
    candidates = pool.map(q => ({ q, key: `match_${QUESTION_BANK.indexOf(q)}` }));
  }

  const chosen = candidates[Math.floor(Math.random() * candidates.length)];
  const index = QUESTION_BANK.indexOf(chosen.q);
  const id = chosen.q.id || `q-${index}`;
  return { raw: { ...chosen.q, id, type: 'classic' }, key: chosen.key, id, index };
}
