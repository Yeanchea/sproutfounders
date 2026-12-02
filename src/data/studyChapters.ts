import type { StudyChapter } from '../types';

export const STUDY_CHAPTERS: StudyChapter[] = [
  {
    id: 'ch_problem_spotting',
    chapterNumber: 1,
    title: 'Spotting Problems & Big Ideas',
    subtitle: 'Learn how entrepreneurs look closely at daily life to discover ideas people actually need.',
    accent: 'amber',
    lessons: [
      {
        id: 'les_1_what_is_entrepreneur',
        lessonNumber: '1.1',
        title: 'What Is an Entrepreneur?',
        summary: 'Discover what turns an ordinary kid with curiosity into a young founder.',
        ageLevel: 'Ages 8-17',
        readMinutes: 4,
        coreDefinition: {
          term: 'Entrepreneur',
          meaning:
            'A person who spots an everyday problem, builds a helpful solution, and organizes a way to share or sell it to others.',
          kidExample:
            'Seeing younger neighbors struggle to remember watering their potted plants and creating a simple color-changing soil marker kit.',
        },
        keyTerms: [
          {
            term: 'Startup',
            explanation:
              'A brand-new project or small business testing whether people love and want to buy a new solution.',
          },
          {
            term: 'Value',
            explanation:
              'How much time, money, stress, or effort your product saves for the person using it.',
          },
          {
            term: 'Founder Mindset',
            explanation:
              'Staying curious when something breaks or feels annoying and asking, "How could I make this better?"',
          },
        ],
        details: [
          {
            heading: 'Entrepreneurs Start With Curiosity, Not Giant Budgets',
            explanation:
              'Many people assume you need an office or thousands of dollars to start a business. In reality, young founders start with cardboard, kitchen ingredients, coding blocks, or neighborhood services.',
            actionStep:
              'Carry a small notebook or use a notes app for 2 days and write down 3 tiny annoyances you notice at school or home.',
          },
          {
            heading: 'Solving a Real Need Beats Having a "Fancy" Idea',
            explanation:
              'A simple product that fixes a daily headache will always beat a complicated invention nobody needs. Focus on who your idea helps and what changes in their day.',
            actionStep:
              'Finish this sentence for your top idea: "My project helps [who] fix [what problem] so they can [result]."',
          },
        ],
        kidScenario: {
          ventureName: 'HydroPod Snack Bottle',
          story:
            'Maya noticed teammates forgetting trail mix after soccer practice. Instead of inventing a smart fridge, she combined a water bottle with a twist-on snack pod at the bottom.',
        },
        quickCheck: {
          question: 'What is the very best starting point for a kid entrepreneurship project?',
          options: [
            'Buying expensive ads before talking to anyone',
            'Spotting a real everyday problem that affects people around you',
            'Copying a big company name word for word',
          ],
          correctIndex: 1,
          explanation:
            'Great startups begin by solving a real, noticeable problem for specific people.',
        },
      },
      {
        id: 'les_1_pain_points',
        lessonNumber: '1.2',
        title: 'Problem Hunting in Daily Life',
        summary: 'Use observation walks to spot frustrations people overlook.',
        ageLevel: 'Ages 8-17',
        readMinutes: 5,
        coreDefinition: {
          term: 'Pain Point',
          meaning:
            'A specific, repeated frustration or hassle that wastes someone’s time, energy, or money.',
          kidExample:
            'Backpack zippers snagging on rainy mornings or dog treats crumbling into pockets during walks.',
        },
        keyTerms: [
          {
            term: 'Observation Walk',
            explanation:
              'A 15-minute walk around your school, park, or kitchen strictly looking for workarounds people use (like rubber bands, tape, or sticky notes).',
          },
          {
            term: 'Workaround',
            explanation:
              'A messy temporary fix someone invented because no proper product exists yet—a huge clue for founders.',
          },
          {
            term: 'Root Cause',
            explanation:
              'The real underlying reason a problem keeps happening, not just the surface symptom.',
          },
        ],
        details: [
          {
            heading: 'Look for Tape, Rubber Bands, and Extra Bags',
            explanation:
              'Whenever you see someone using tape to hold something together or carrying two bags where one should work, you have uncovered a pain point.',
            actionStep:
              'Spot 2 workarounds used by family members, teachers, or coaches this week and sketch why they happen.',
          },
          {
            heading: 'Pick One Sharp Problem Instead of Five',
            explanation:
              'Trying to fix everything makes your project confusing. Narrow down to one moment—like keeping bike riders visible at dusk—and make that moment effortless.',
            actionStep:
              'Circle the single pain point you can test safely within 7 days using materials you already have.',
          },
        ],
        kidScenario: {
          ventureName: 'BrightSpoke Clip Light',
          story:
            'Omar noticed friends taping flashlights onto bike forks because disposable button batteries kept dying. He designed a motion-powered spoke reflector clip instead.',
        },
        quickCheck: {
          question: 'Why are "workarounds" (like tape or sticky notes) exciting clues for entrepreneurs?',
          options: [
            'They prove people already care enough about the problem to improvise a fix',
            'They mean nobody wants to spend any money',
            'They show the problem is impossible to solve',
          ],
          correctIndex: 0,
          explanation:
            'When people invent messy workarounds, it shows the problem truly bothers them and is worth solving cleanly.',
        },
      },
      {
        id: 'les_1_target_customer',
        lessonNumber: '1.3',
        title: 'Finding Your Target Customer',
        summary: 'Define exactly who benefits most from your solution.',
        ageLevel: 'Ages 8-17',
        readMinutes: 4,
        coreDefinition: {
          term: 'Target Customer',
          meaning:
            'The specific group of people most likely to need, love, and pay for your product or service.',
          kidExample:
            'Instead of "everyone with pets," Tessa focused on "weekend dog walkers visiting the neighborhood park."',
        },
        keyTerms: [
          {
            term: 'Customer Persona',
            explanation:
              'A short profile describing your ideal customer’s age, daily routine, favorite hobbies, and biggest annoyance.',
          },
          {
            term: 'Early Adopter',
            explanation:
              'The very first curious customers who are excited to try Version 1 and give honest advice.',
          },
          {
            term: 'Niche',
            explanation:
              'A small, well-defined corner of a market where a new startup can stand out right away.',
          },
        ],
        details: [
          {
            heading: '"Everyone" Is Too Big for Version 1',
            explanation:
              'When you build for "everyone," your features and posters feel vague. Picking a focused niche makes it 10x easier to know where to find customers and what words make them smile.',
            actionStep:
              'Name 1 specific place where your target customers already gather every week (e.g., soccer fields, book clubs, dog parks).',
          },
          {
            heading: 'Separate the User From the Buyer',
            explanation:
              'In kids’ products, kids are often the users (playing a card game), while parents or teachers are the buyers paying for it. Great pitches speak clearly to both.',
            actionStep:
              'Write one benefit for the kid using your product and one benefit for the parent or teacher buying it.',
          },
        ],
        kidScenario: {
          ventureName: 'MathQuest Flash Decks',
          story:
            'Dev realized 4th-grade tutoring students loved fast card games, while teachers wanted zero-screen math practice. Designing for both made classrooms adopt his decks.',
        },
        quickCheck: {
          question: 'Who is the "buyer" vs. the "user" for an elementary school math card game?',
          options: [
            'Both are always the exact same person',
            'Students are the users, while parents or teachers are often the buyers',
            'Only toy store managers can be users',
          ],
          correctIndex: 1,
          explanation:
            'Understanding both who uses your product and who pays for it helps you design better packaging and messages.',
        },
      },
    ],
  },
  {
    id: 'ch_prototyping_testing',
    chapterNumber: 2,
    title: 'Designing & Building Prototypes',
    subtitle: 'Turn rough sketches into real, testable Version 1 models without spending lots of money.',
    accent: 'cobalt',
    lessons: [
      {
        id: 'les_2_version_one',
        lessonNumber: '2.1',
        title: 'From Sketch to Version 1',
        summary: 'Build fast mockups using paper, cardboard, or simple digital slides.',
        ageLevel: 'Ages 8-17',
        readMinutes: 5,
        coreDefinition: {
          term: 'Prototype',
          meaning:
            'An early, low-cost sample or model built to test how an idea looks, feels, and works before making final versions.',
          kidExample:
            'Cutting a cereal box and taping a fabric pocket to test where a solar charger fits best on a backpack.',
        },
        keyTerms: [
          {
            term: 'MVP (Minimum Viable Product)',
            explanation:
              'The simplest working version of your product that still solves the core problem for early testers.',
          },
          {
            term: 'Mockup',
            explanation:
              'A non-working visual model (like paper screens or clay shapes) used to test size, layout, and buttons.',
          },
          {
            term: 'Constraint',
            explanation:
              'A smart limit—like a $5 budget or 45-minute timer—that sparks creative solutions.',
          },
        ],
        details: [
          {
            heading: 'Follow the 45-Minute Cardboard Rule',
            explanation:
              'Never spend three weeks perfecting something in secret. Build a rough paper, clay, or slide prototype in 45 minutes so you can hold it and spot flaws right away.',
            actionStep:
              'Sketch 3 different shapes for your idea on scrap paper, pick the clearest one, and build a quick physical or paper model.',
          },
          {
            heading: 'Test Safety and Durability Early',
            explanation:
              'Check for sharp corners, loose small parts, or fragile glue joints before handing a prototype to friends or younger kids.',
            actionStep:
              'Do a "Drop & Shake Check" on physical models or a "Clear Text Check" on paper app screens.',
          },
        ],
        kidScenario: {
          ventureName: 'SunPack Field Pack',
          story:
            'Before sewing real ripstop nylon, Julian taped a paper rectangle onto his school bag to measure pocket angles and make sure his charger cable reached cleanly.',
        },
        quickCheck: {
          question: 'Why should your first prototype be inexpensive and quick to make?',
          options: [
            'So you can test it early and learn what needs changing without wasting supplies',
            'Because customers prefer broken cardboard forever',
            'So you never have to ask anyone for feedback',
          ],
          correctIndex: 0,
          explanation:
            'Quick, low-cost prototypes let you discover surprises early while changes are easy.',
        },
      },
      {
        id: 'les_2_listening_feedback',
        lessonNumber: '2.2',
        title: 'Listening Without Guessing',
        summary: 'Ask friendly, unbiased questions that uncover the truth.',
        ageLevel: 'Ages 9-17',
        readMinutes: 4,
        coreDefinition: {
          term: 'Customer Feedback',
          meaning:
            'Honest reactions, questions, and suggestions shared by real users after trying or examining your prototype.',
          kidExample:
            'Watching three classmates try your card game and noticing they skip reading a confusing rule card.',
        },
        keyTerms: [
          {
            term: 'User Testing',
            explanation:
              'Handing your prototype to a real tester and watching quietly where they smile, hesitate, or get stuck.',
          },
          {
            term: 'Leading Question',
            explanation:
              'A biased question like "Don’t you love how awesome this color is?" that pressures people to say yes politely.',
          },
          {
            term: 'Open-Ended Question',
            explanation:
              'A question starting with "What", "How", or "Which part" that invites detailed, honest answers.',
          },
        ],
        details: [
          {
            heading: 'Watch Hands First, Talk Second',
            explanation:
              'When someone holds your prototype, resist jumping in to explain every detail. Watch where they tap, pull, or squint—those moments reveal design upgrades immediately.',
            actionStep:
              'Hand Version 1 to 2 people outside your immediate family and stay quiet for 30 seconds while they explore it.',
          },
          {
            heading: 'Replace "Would You Buy This?" With Real Stories',
            explanation:
              'People are polite and often say "Sure!" even when they would never buy. Instead ask: "What did you use last time you needed this?" or "What is one thing that felt confusing?"',
            actionStep:
              'Write down 3 open-ended questions in your Customer Discovery template before your next test.',
          },
        ],
        kidScenario: {
          ventureName: 'BloomNote Seed Cards',
          story:
            'Nora saw people admiring her wildflower cards without realizing they were meant to be planted. Adding clear "Plant Me in Soil!" instructions on the back solved the confusion.',
        },
        quickCheck: {
          question: 'Which question gives you the most honest, useful feedback during user testing?',
          options: [
            '"This is super cool, right?"',
            '"Which part of using this felt tricky or unclear to you?"',
            '"Will you promise to buy ten next year?"',
          ],
          correctIndex: 1,
          explanation:
            'Open-ended questions invite honest clues that help you improve your product right away.',
        },
      },
      {
        id: 'les_2_iteration',
        lessonNumber: '2.3',
        title: 'Improving With Iteration',
        summary: 'Turn tester surprises into a sharper Version 2.',
        ageLevel: 'Ages 8-17',
        readMinutes: 4,
        coreDefinition: {
          term: 'Iteration',
          meaning:
            'The cycle of building a version, testing it with real people, learning what works or breaks, and making the next version better.',
          kidExample:
            'Switching a snack bottle lid from push-on to screw-on after a backpack spill test in Version 1.',
        },
        keyTerms: [
          {
            term: 'Pivot',
            explanation:
              'Changing direction on a key part of your idea—like your customer group or format—based on strong feedback.',
          },
          {
            term: 'Bug / Flaw',
            explanation:
              'Any spot where your product breaks, spills, confuses a user, or takes too long.',
          },
          {
            term: 'Quality Checklist',
            explanation:
              'A short list of checks every finished item must pass before it goes to a customer.',
          },
        ],
        details: [
          {
            heading: 'Version 1 Is Supposed to Change',
            explanation:
              'Every famous product started clunky. Treating Version 1 as an experiment takes away fear of mistakes—each surprise is just free information for Version 2.',
            actionStep:
              'List the top 2 surprises from user testing and pick 1 high-impact improvement to make tonight.',
          },
          {
            heading: 'Change One Big Thing at a Time',
            explanation:
              'If you change the size, price, and packaging all at once, you will not know which change helped. Test focused upgrades step by step.',
            actionStep:
              'Label your sketches V1, V2, and V3 with dates so you can show judges how far your idea evolved.',
          },
        ],
        kidScenario: {
          ventureName: 'Woof & Oat Bakery',
          story:
            'Tessa’s V1 biscuit boxes got crushed in tote bags. Switching to sturdier kraft gift boxes and adding an ingredient card on V2 boosted repeat orders.',
        },
        quickCheck: {
          question: 'What does "iteration" mean when building a startup?',
          options: [
            'Testing, learning from feedback, and improving through V1, V2, and V3',
            'Giving up if the very first version isn’t perfect',
            'Hiding your product until it is finished forever',
          ],
          correctIndex: 0,
          explanation:
            'Iteration means steadily upgrading your product based on real tests and observations.',
        },
      },
    ],
  },
  {
    id: 'ch_money_math',
    chapterNumber: 3,
    title: 'Money Math, Costs & Profit',
    subtitle: 'Master simple business math so every sale covers supplies and builds your savings.',
    accent: 'emerald',
    lessons: [
      {
        id: 'les_3_revenue_cost_profit',
        lessonNumber: '3.1',
        title: 'Revenue, Cost, and Profit',
        summary: 'Understand the three core numbers every young founder tracks.',
        ageLevel: 'Ages 8-17',
        readMinutes: 5,
        coreDefinition: {
          term: 'Profit',
          meaning:
            'The money left over after you subtract all of your supply and making costs from the total sales money (revenue) you collected.',
          kidExample:
            'If you sell a craft box for $8 and supplies + packaging cost $3, your profit is $5.',
        },
        keyTerms: [
          {
            term: 'Revenue',
            explanation:
              'The total amount of money customers pay you before subtracting any costs (Price × Quantity Sold).',
          },
          {
            term: 'Cost of Goods (Supplies)',
            explanation:
              'Everything directly used to make and package one item—ingredients, boxes, stickers, and tape.',
          },
          {
            term: 'Break-Even Point',
            explanation:
              'The exact number of sales needed to earn back the money you spent on starter tools and supplies.',
          },
        ],
        details: [
          {
            heading: 'Don’t Confuse Cash in the Jar With Profit',
            explanation:
              'If you collect $40 at a school fair, that $40 is revenue—not profit! You first pay back the $16 spent on supplies, leaving $24 in real profit.',
            actionStep:
              'Write down `Revenue - Costs = Profit` at the top of your sales notebook before every sale.',
          },
          {
            heading: 'Remember Hidden Supply Costs',
            explanation:
              'Young founders often count main ingredients (like peanut butter or card stock) and forget labels, ziplock bags, or tape. Add $0.25–$0.50 per item if needed.',
            actionStep:
              'List every physical piece inside one finished unit, including packaging and thank-you cards.',
          },
        ],
        kidScenario: {
          ventureName: 'Woof & Oat Bakery',
          story:
            'Tessa calculated $1.85 for oat & peanut butter ingredients plus $0.65 for her kraft box ($2.50 total cost). Selling at $7.00 gave her a healthy $4.50 profit per box.',
        },
        quickCheck: {
          question: 'You sell 5 bead bracelets for $6 each, and your beads/string cost $10 total. What is your profit?',
          options: ['$30', '$20', '$10'],
          correctIndex: 1,
          explanation:
            'Revenue is 5 × $6 = $30. Subtract the $10 supply cost, and your profit is $20!',
        },
      },
      {
        id: 'les_3_unit_cost_pricing',
        lessonNumber: '3.2',
        title: 'Smart Pricing & Bundles',
        summary: 'Calculate unit cost accurately and price fairly for families.',
        ageLevel: 'Ages 8-17',
        readMinutes: 5,
        coreDefinition: {
          term: 'Unit Cost',
          meaning:
            'The exact cost to produce and package one single item, found by dividing total pack costs by the number of items made.',
          kidExample:
            'A $12 bag of paracord that makes 12 wristbands has a unit material cost of $1.00 per wristband.',
        },
        keyTerms: [
          {
            term: 'Profit Margin',
            explanation:
              'The percentage of your selling price that stays as profit after paying for unit costs.',
          },
          {
            term: 'Bundle Pricing',
            explanation:
              'Offering 3 items together at a slight discount (e.g., 1 for $4 or 3 for $10) so customers buy more at once.',
          },
          {
            term: 'Value-Based Price',
            explanation:
              'Setting a price based on how helpful and well-made your product feels, not just the cheapest possible tag.',
          },
        ],
        details: [
          {
            heading: 'Divide Bulk Packs Into Single Units',
            explanation:
              'If a roll of 50 stickers costs $5, each sticker adds $0.10 to your unit cost. Doing this simple division prevents accidentally pricing too low.',
            actionStep:
              'Use the Pricing & Profit Margin Playbook in Resources to calculate your exact unit cost.',
          },
          {
            heading: 'Offer a Low-Cost Entry Item + Gift Bundle',
            explanation:
              'Having a $1–$2 starter option brings curious shoppers to your table, while a gift bundle lets excited families support your venture even more.',
            actionStep:
              'Design 2 price choices for your project: a Single Item price and a 3-Pack Bundle price.',
          },
        ],
        kidScenario: {
          ventureName: 'HydroPod Snack Bottle',
          story:
            'Maya priced single bottles at $12 and offered a "Team 2-Pack" for $21 so siblings and teammates bought together.',
        },
        quickCheck: {
          question: 'A pack of 20 blank greeting cards costs $10, and envelopes cost $4 for 20. What is the unit cost per card + envelope?',
          options: ['$0.70 per card', '$1.40 per card', '$14.00 per card'],
          correctIndex: 0,
          explanation:
            '$10 + $4 = $14 total supplies divided by 20 units equals $0.70 per finished card.',
        },
      },
      {
        id: 'les_3_reinvesting',
        lessonNumber: '3.3',
        title: 'Reinvesting & Giving Back',
        summary: 'Split profits thoughtfully between restocking, savings, and community impact.',
        ageLevel: 'Ages 8-17',
        readMinutes: 4,
        coreDefinition: {
          term: 'Reinvestment',
          meaning:
            'Using part of your earned profit to buy better tools, restock supplies, or upgrade packaging so your startup can keep growing.',
          kidExample:
            'Setting aside half of Saturday’s cookie profits to buy a larger baking tray and recycled boxes.',
        },
        keyTerms: [
          {
            term: 'Seed Money',
            explanation:
              'The small starter money used to buy your very first batch of ingredients or materials.',
          },
          {
            term: 'Three-Jar Method',
            explanation:
              'Dividing money into three purposeful buckets: Restock/Grow, Save, and Give Back.',
          },
          {
            term: 'Social Impact',
            explanation:
              'Positive change your business creates for neighbors, pets, schools, or the environment.',
          },
        ],
        details: [
          {
            heading: 'Always Pay Back Your Seed Supplies First',
            explanation:
              'If you spend all your cash right away, you will have zero supplies left for next week’s customers. Keep a "Restock Envelope" untouched for materials.',
            actionStep:
              'Choose a simple split rule for your profits—for example: 50% Restock, 30% Savings, 20% Community Cause.',
          },
          {
            heading: 'Purpose Makes People Cheer for You',
            explanation:
              'When customers hear that your startup plants trees, helps a school club, or buys shelter supplies, they love sharing your story with friends.',
            actionStep:
              'Write one clear impact pledge (even 10% or "1 tree per 5 orders") on your booth sign.',
          },
        ],
        kidScenario: {
          ventureName: 'Woof & Oat Bakery',
          story:
            'Tessa donated 20% of profits ($0.90 per box) to her local animal shelter while keeping $3.60 to restock oats and peanut butter for her next market.',
        },
        quickCheck: {
          question: 'Why should young founders reinvest a portion of their profits?',
          options: [
            'So they can restock materials and upgrade quality for future customers',
            'Because laws require kids to spend every dollar immediately',
            'To avoid tracking how much things cost',
          ],
          correctIndex: 0,
          explanation:
            'Reinvesting keeps your supply jar full and lets your project keep improving over time.',
        },
      },
    ],
  },
  {
    id: 'ch_branding_customers',
    chapterNumber: 4,
    title: 'Branding, Storytelling & First Customers',
    subtitle: 'Create a memorable identity, share your story kindly, and earn your first real customers.',
    accent: 'violet',
    lessons: [
      {
        id: 'les_4_brand_identity',
        lessonNumber: '4.1',
        title: 'Naming & Visual Identity',
        summary: 'Pick a clear name and honest look that people remember instantly.',
        ageLevel: 'Ages 8-17',
        readMinutes: 4,
        coreDefinition: {
          term: 'Brand Identity',
          meaning:
            'The name, colors, logo, voice, and packaging style that make your project instantly recognizable and trustworthy.',
          kidExample:
            'Using kraft paper, paw-print stamps, and clear ingredient cards so every Woof & Oat box feels warm and homemade.',
        },
        keyTerms: [
          {
            term: 'Tagline',
            explanation:
              'One short sentence (under 10 words) explaining what you make and why it matters.',
          },
          {
            term: 'Logo',
            explanation:
              'A clean, simple symbol or wordmark that stays easy to read even when shrunk onto a sticker.',
          },
          {
            term: 'Packaging Label',
            explanation:
              'Clear text showing product name, ingredients/safety notes, and how to contact your parent-assisted booth.',
          },
        ],
        details: [
          {
            heading: 'Pass the "Say It Twice" Name Test',
            explanation:
              'Pick a name that is easy to spell and fun to say out loud. Combining what it does with a playful noun ("HydroPod", "SunPack", "BloomNote") sticks fast.',
            actionStep:
              'Brainstorm 5 project names and ask 2 friends which one they still remember an hour later.',
          },
          {
            heading: 'Clarity Beats Fancy Fonts',
            explanation:
              'A bright hand-drawn sign with big readable letters works far better than cluttered text. Use 2 main brand colors and leave plenty of breathing room.',
            actionStep:
              'Write a 1-line tagline that passes the "Parent Passing By" test in 3 seconds.',
          },
        ],
        kidScenario: {
          ventureName: 'BloomNote Seed Cards',
          story:
            'Nora chose soft leaf-green ink on recycled cream cardstock and put "Read It, Plant It, Watch It Bloom" right across the front sleeve.',
        },
        quickCheck: {
          question: 'What makes a startup tagline strong on a booth sign or showcase card?',
          options: [
            'Long paragraphs using big dictionary words',
            'One short, plain sentence explaining what the product does and who it helps',
            'Leaving out what the product actually is',
          ],
          correctIndex: 1,
          explanation:
            'Short, crystal-clear taglines let passersby understand your value in seconds.',
        },
      },
      {
        id: 'les_4_marketing',
        lessonNumber: '4.2',
        title: 'Marketing Without Being Pushy',
        summary: 'Invite curiosity with live demos, helpful flyers, and word of mouth.',
        ageLevel: 'Ages 8-17',
        readMinutes: 4,
        coreDefinition: {
          term: 'Word of Mouth',
          meaning:
            'When happy customers naturally tell their friends, classmates, or neighbors about your product without you needing ads.',
          kidExample:
            'Classmates playing MathQuest at lunch and asking Dev where they can grab a deck for home.',
        },
        keyTerms: [
          {
            term: 'Hook / Demo',
            explanation:
              'A quick interactive sample or action at your booth that invites people to look closer.',
          },
          {
            term: 'Call to Action',
            explanation:
              'A clear, friendly invitation telling interested people what to do next (e.g., "Try a 30-second round!").',
          },
          {
            term: 'Booth Layout',
            explanation:
              'Arranging items at eye height with clear prices so shoppers feel comfortable browsing.',
          },
        ],
        details: [
          {
            heading: 'Invite People to Touch or Try Something',
            explanation:
              'Instead of shouting "Buy my product!", ask a friendly question like "Want to test how bright this bike light spins?" Curiosity starts natural conversations.',
            actionStep:
              'Prepare a 15-second hands-on demo prop people can safely hold or test.',
          },
          {
            heading: 'Put Visible Price Signs on Everything',
            explanation:
              'Many shoppers walk away simply because they feel shy asking the price. Bold, friendly price cards remove guesswork immediately.',
            actionStep:
              'Sketch your table layout on paper showing where your sign, demo prop, prices, and stock sit.',
          },
        ],
        kidScenario: {
          ventureName: 'BrightSpoke Clip Light',
          story:
            'Omar brought an extra bicycle wheel to his school makers fair so visitors could spin it with one hand and watch the clip light glow instantly.',
        },
        quickCheck: {
          question: 'Why are bold, visible price signs important at a student market booth?',
          options: [
            'They help shoppers feel comfortable without having to guess or feel shy asking',
            'They hide what you are selling',
            'They replace the need for a product prototype',
          ],
          correctIndex: 0,
          explanation:
            'Clear prices build confidence and make it easy for families to decide right away.',
        },
      },
      {
        id: 'les_4_customer_trust',
        lessonNumber: '4.3',
        title: 'Earning Trust & First Sales',
        summary: 'Keep promises, deliver safely with adult partners, and thank early supporters.',
        ageLevel: 'Ages 8-17',
        readMinutes: 4,
        coreDefinition: {
          term: 'Customer Trust',
          meaning:
            'The confidence customers feel that your product is safe, honest, fairly priced, and backed by someone who cares.',
          kidExample:
            'Listing every food ingredient clearly on dog treat boxes and following up with neighbors to ask if their pup enjoyed them.',
        },
        keyTerms: [
          {
            term: 'Pre-Order',
            explanation:
              'When a customer reserves an item ahead of time so you know how many supplies to buy.',
          },
          {
            term: 'Safety Co-Signer',
            explanation:
              'A parent, guardian, or teacher who checks allergies, online orders, and safe booth handling.',
          },
          {
            term: 'Repeat Customer',
            explanation:
              'Someone who loved your product enough to come back and buy again or bring a friend.',
          },
        ],
        details: [
          {
            heading: 'Never Over-Promise Delivery Dates',
            explanation:
              'If baking or crafting takes 3 days, tell customers "Ready Saturday morning!" Delivering on time—or early—turns first buyers into fans.',
            actionStep:
              'Estimate how long making 5 units takes before accepting pre-orders.',
          },
          {
            heading: 'Safety First Builds Serious Credibility',
            explanation:
              'Always team up with a parent or trusted adult for online listings, food allergen labels, and money handling. Professionalism at any age earns respect.',
            actionStep:
              'Review the Young Founder Safety & Launch Checklist in the Resource Library with an adult.',
          },
        ],
        kidScenario: {
          ventureName: 'HydroPod Snack Bottle',
          story:
            'Maya tested her first 12 pre-orders with teammates, wrote handwritten thank-you notes, and asked Coach Sam which size fit gym bags best.',
        },
        quickCheck: {
          question: 'What is the smartest way to turn a first-time buyer into a repeat supporter?',
          options: [
            'Promise delivery tomorrow even when you need five days',
            'Deliver safely on time, list clear ingredients/care notes, and thank them sincerely',
            'Never ask if the product worked well for them',
          ],
          correctIndex: 1,
          explanation:
            'Honest promises, safety care, and friendly thank-yous build lasting trust.',
        },
      },
    ],
  },
  {
    id: 'ch_pitching',
    chapterNumber: 5,
    title: 'Pitching Like a Young Founder',
    subtitle: 'Share your venture story in 60 crisp seconds with proof, energy, and poise.',
    accent: 'rose',
    lessons: [
      {
        id: 'les_5_elevator_pitch',
        lessonNumber: '5.1',
        title: 'The 60-Second Pitch Formula',
        summary: 'Structure your pitch into four memorable beats: Hook, Solution, Proof, and Ask.',
        ageLevel: 'Ages 8-17',
        readMinutes: 5,
        coreDefinition: {
          term: 'Elevator Pitch',
          meaning:
            'A short, energetic 30-to-60-second explanation of your startup that anyone can understand in one short ride.',
          kidExample:
            '"Have you ever opened your backpack to crushed crackers? Meet HydroPod—the insulated bottle with a hard snack vault on the bottom!"',
        },
        keyTerms: [
          {
            term: 'Opening Hook',
            explanation:
              'A quick relatable question or vivid moment in the first 10 seconds that grabs attention.',
          },
          {
            term: 'Value Proposition',
            explanation:
              'The clearest 1-sentence explanation of how your solution makes life better.',
          },
          {
            term: 'The Ask',
            explanation:
              'Your closing sentence stating what feedback, starter supplies, or milestone support you need next.',
          },
        ],
        details: [
          {
            heading: 'Four Beats = 60 Seconds Flat',
            explanation:
              'Time each part: 10s Opening Hook -> 20s Your Solution & Demo -> 15s Real Proof So Far -> 15s What You Need Next. Skipping long backstories keeps listeners hooked.',
            actionStep:
              'Fill out the 60-Second Pitch Deck Outline in Resources and time yourself out loud twice.',
          },
          {
            heading: 'Hold Up Your Prototype in the First 15 Seconds',
            explanation:
              'Judges and parents listen twice as closely when they can see a prototype, sketch, or card deck in your hands right as you speak.',
            actionStep:
              'Practice pointing to the main feature of your prototype while speaking your Solution line.',
          },
        ],
        kidScenario: {
          ventureName: 'MathQuest Flash Decks',
          story:
            'Dev used to spend 45 seconds reading game rules. Switching to a 10-second live card flip ("Biggest fraction wins!") gave him time to share classroom results.',
        },
        quickCheck: {
          question: 'What are the four parts of a crisp 60-second young founder pitch?',
          options: [
            'Long history, secret recipe, 20 prices, goodbye',
            'Opening Hook, Solution, Real Proof, and Next Step / Ask',
            'Reading every single word off a poster board',
          ],
          correctIndex: 1,
          explanation:
            'Hook -> Solution -> Proof -> Ask tells a complete, memorable story in one minute.',
        },
      },
      {
        id: 'les_5_traction_proof',
        lessonNumber: '5.2',
        title: 'Showing Proof Over Hype',
        summary: 'Use real numbers, tester quotes, and version photos to prove your idea works.',
        ageLevel: 'Ages 9-17',
        readMinutes: 4,
        coreDefinition: {
          term: 'Traction',
          meaning:
            'Real-world evidence that people care about your startup—such as prototypes tested, interviews completed, pre-orders, or sales.',
          kidExample:
            '"We tested MathQuest across 3 classrooms with 42 students, and 18 families asked for home decks."',
        },
        keyTerms: [
          {
            term: 'Social Proof',
            explanation:
              'Short, honest quotes from real testers, teachers, or coaches describing why your idea helped.',
          },
          {
            term: 'Unit Economics',
            explanation:
              'Showing you know your unit cost, price, and profit per item—judges love when kids know their numbers!',
          },
          {
            term: 'Before & After',
            explanation:
              'Photos comparing your rough V1 sketch with your improved V2 prototype.',
          },
        ],
        details: [
          {
            heading: 'Small Honest Numbers Beat Big Guesses',
            explanation:
              'Saying "12 neighbors tried Version 1 and 7 bought a box" sounds 100x more believable than guessing "millions of people will buy this!"',
            actionStep:
              'Count 3 real proof points from your project so far: testers interviewed, prototypes built, or sales made.',
          },
          {
            heading: 'Know Your Cost and Price by Heart',
            explanation:
              'Being able to answer "It costs $2.50 to make and sells for $7.00" shows true founder ownership.',
            actionStep:
              'Write your Cost, Price, and Profit on one sticky note and practice saying them smoothly.',
          },
        ],
        kidScenario: {
          ventureName: 'MathQuest Flash Decks',
          story:
            'Sharing that "42 students played across 3 classrooms" showed judges real demand, even before Dev printed store-bought boxes.',
        },
        quickCheck: {
          question: 'Which statement shows strong "traction" during a pitch?',
          options: [
            '"Everyone on Earth is going to buy this someday!"',
            '"15 classmates tested Version 1, and 9 pre-ordered a pack for $8."',
            '"I haven’t shown it to anyone yet because I want it to be a surprise."',
          ],
          correctIndex: 1,
          explanation:
            'Specific, honest numbers from real testers and early buyers prove your startup solves a real need.',
        },
      },
      {
        id: 'les_5_qa_readiness',
        lessonNumber: '5.3',
        title: 'Answering Tough Questions Calmly',
        summary: 'Prepare for common mentor and judge questions with confidence and honesty.',
        ageLevel: 'Ages 8-17',
        readMinutes: 4,
        coreDefinition: {
          term: 'Q&A Readiness',
          meaning:
            'Being prepared to listen closely, thank the questioner, and give a calm, honest answer after your pitch.',
          kidExample:
            'Saying "That’s a great question—we haven’t tested waterproof glue yet, so that’s our next experiment for Version 3!"',
        },
        keyTerms: [
          {
            term: 'Competitive Advantage',
            explanation:
              'What makes your project special, faster, safer, or more thoughtful than existing options.',
          },
          {
            term: 'Next Milestone',
            explanation:
              'The very next measurable goal on your Founder Progress Tracker.',
          },
          {
            term: 'Growth Mindset',
            explanation:
              'Treating tough feedback from mentors as fuel to make your startup stronger rather than taking it personally.',
          },
        ],
        details: [
          {
            heading: 'It Is Always Okay to Say "I Will Test That Next"',
            explanation:
              'Nobody expects a young founder to know everything on day one. Never make up numbers—honestly saying "We haven’t tested that yet, and here’s how we plan to test it" impresses mentors.',
            actionStep:
              'Ask a parent, friend, or mentor in Mentorship Chat to throw 3 surprise questions at your pitch.',
          },
          {
            heading: 'Connect Study to Action',
            explanation:
              'You now know how to spot problems, prototype, price for profit, earn trust, and pitch! Head to your Progress Tracker or Launch Startup to put Chapter 1–5 into action.',
            actionStep:
              'Pick one open milestone in the Tracker or share a question with a mentor today.',
          },
        ],
        kidScenario: {
          ventureName: 'SunPack Field Pack',
          story:
            'When a judge asked how SunPack handles rainstorms, Julian explained his clear vinyl pocket test and his next milestone: adding a waterproof seam flap.',
        },
        quickCheck: {
          question: 'What should you say if a judge asks a question you haven’t tested yet?',
          options: [
            'Guess a random statistic quickly',
            'Thank them, admit you haven’t tested it yet, and explain your next experiment',
            'Ignore the question and repeat your hook',
          ],
          correctIndex: 1,
          explanation:
            'Honesty paired with a concrete next test shows maturity and genuine founder thinking.',
        },
      },
    ],
  },
];
