/**
 * Role-specific Indian interview tracks (30 unique questions per role = 90 total),
 * interviewer personas, 5-member IAS/IPS boardroom, trap detectors & demo sims.
 */

export const ROLE_TRACKS = [
  {
    id: "teacher",
    name: "Teacher & Educator Panel",
    tag: "KVS / TET / Private School",
    icon: "🎓",
    interviewerName: "3-Member Educator Panel",
    avatar: "MS",
    interviewerTitle: "Chaired by Mrs. Sen + 2 Specialist Panelists",
    isBoardPanel: true,
    panelMembers: [
      {
        id: "banerjee",
        name: "Mr. A. Banerjee",
        role: "Pedagogy & Subject Depth",
        seatLabel: "LEFT",
        pan: -0.58,
        voicePitch: 0.94,
        faceProfile: { skin: "#cfa07a", skinShadow: "#b07f59", suit: "#1e3a5f", shirt: "#f8fafc", tie: "#0ea5e9", glasses: true, gender: "male", beard: false }
      },
      {
        id: "teacher",
        name: "Mrs. Sen",
        role: "Panel Head • Senior Principal",
        seatLabel: "CENTER",
        pan: 0,
        voicePitch: 1.0,
        faceProfile: { skin: "#d89b72", skinShadow: "#ba7d54", hair: "#1e293b", suit: "#0f766e", shirt: "#f8fafc", tie: "#14b8a6", glasses: true, gender: "female", bindi: true, silverHair: false }
      },
      {
        id: "iyer",
        name: "Dr. Kavita Iyer",
        role: "Child Psychology & NEP 2020",
        seatLabel: "RIGHT",
        pan: 0.58,
        voicePitch: 1.08,
        faceProfile: { skin: "#c88d64", skinShadow: "#a76d47", suit: "#4c1d95", shirt: "#f8fafc", tie: "#ec4899", glasses: false, gender: "female", bindi: true }
      }
    ],
    faceProfile: {
      skin: "#d89b72",
      skinShadow: "#ba7d54",
      hair: "#1e293b",
      suit: "#0f766e",
      shirt: "#f8fafc",
      tie: "#14b8a6",
      glasses: true,
      gender: "female",
      bindi: true,
      silverHair: false
    },
    description:
      "Evaluates concept clarity, classroom patience, empathy, NEP-aligned teaching, and steady vocal projection.",
    rules: [
      "Punitive / rote-learning answers cut accuracy points",
      "Overly complex jargon loses clarity points",
      "Calm, step-by-step examples boost score fast"
    ],
    questions: [
      {
        id: "t1",
        type: "DEMO EXPLANATION",
        prompt: "Explain how fractions work to a distracted 9-year-old in under 45 seconds.",
        cue: "Mrs. Sen watches for simple everyday analogies and warm vocal energy.",
        keywords: ["example", "pizza", "chocolate", "slice", "part", "whole", "simple", "draw", "equal"],
        wrongTraps: [{ pattern: /\b(rayleigh|quantum|memorize|by heart|ratta|punish)\b/i, reason: "Too abstract or rote-focused for a 9-year-old." }],
        idealFramework: "Hook with a visual analogy (pizza/chocolate slices) → 1 simple sentence → quick check.",
        followUpOnWeak: "Too textbook-heavy. Use one real-life object from a classroom.",
        sims: {
          confident: "Imagine a chocolate bar cut into four equal pieces. If you eat one piece, you ate one out of four, called one-fourth. Let us draw four equal boxes on the board and shade one together.",
          mumble: "Um, actually fraction is basically numerator and denominator, you know, just memorize the table...",
          wrong: "I will tell the student to copy the textbook definition ten times by heart and punish them if they fail."
        }
      },
      {
        id: "t2",
        type: "CLASSROOM CONFLICT",
        prompt: "Two students disrupt your class daily right before board exams. How do you handle them?",
        cue: "Tests emotional intelligence vs. reactive anger.",
        keywords: ["private", "talk", "listen", "reason", "calm", "responsibility", "parent", "counsel", "root"],
        wrongTraps: [{ pattern: /\b(slap|beat|hit|expel|throw out|humiliate|shout)\b/i, reason: "Corporal punishment or public humiliation violates child-safety rules." }],
        idealFramework: "Stay calm in class → talk 1-on-1 after bell → find root cause & assign positive role.",
        followUpOnWeak: "Shouting in front of 40 students weakens authority. What happens privately after class?",
        sims: {
          confident: "I stay calm and redirect the class to a quick problem. After class, I speak to both students privately to uncover anxiety or boredom and assign them constructive class responsibilities.",
          mumble: "Uh well, basically I will tell them keep quiet, um maybe stand outside...",
          wrong: "I will shout at them in front of everyone, beat them with a scale, or throw them out of school."
        }
      },
      {
        id: "t3",
        type: "PEDAGOGY & NEP 2020",
        prompt: "Under NEP 2020, how do you help a slow learner catch up without slowing down the whole class?",
        cue: "Checks differentiation strategy and practical classroom management.",
        keywords: ["peer", "visual", "activity", "remedial", "worksheet", "competency", "group", "assess", "step"],
        wrongTraps: [{ pattern: /\b(ignore|hopeless|backbencher|fail them|impossible|backbenchers|only on toppers)\b/i, reason: "Labeling or ignoring struggling learners violates inclusive teaching." }],
        idealFramework: "Quick diagnostic → peer-buddy pairing + tiered worksheets → 5-minute guided support.",
        followUpOnWeak: "Too vague. Name one concrete technique for a 45-student Indian classroom.",
        sims: {
          confident: "I use tiered worksheets and peer-buddy pairing during group activities. While fast learners solve extension tasks, I guide the struggling learner with visual foundational steps under NEP competency goals.",
          mumble: "Um NEP 2020 is good, maybe extra tuition or something, actually I haven't read details...",
          wrong: "Slow learners are backbenchers who can't be helped; it is better to focus only on toppers."
        }
      },
      {
        id: "t4",
        type: "PARENT PRESSURE",
        prompt: "An angry parent accuses you of unfair marking in front of other parents at PTM. Your exact response?",
        cue: "Evaluates composure under public confrontation.",
        keywords: ["listen", "rubric", "answer sheet", "calm", "respect", "private", "transparent", "feedback", "steps"],
        wrongTraps: [{ pattern: /\b(argue back|shout|your fault|stupid|get out)\b/i, reason: "Escalating a public argument damages school trust." }],
        idealFramework: "Acknowledge calmly → step aside privately → walk through answer script & rubric transparently.",
        followUpOnWeak: "Other parents are watching. How do you protect both dignity and transparency?",
        sims: {
          confident: "I thank the parent for caring, stay calm, and invite them to a private desk after two minutes. Then I walk through the exact answer script and marking rubric transparently with two clear improvement steps.",
          mumble: "Um wait, actually the paper was checked properly, maybe I'll call the principal...",
          wrong: "I will argue back loudly and say their child never studies at home so it is their fault."
        }
      },
      {
        id: "t5",
        type: "MOTIVATION & ETHICS",
        prompt: "Why choose teaching when corporate jobs often pay higher starting salaries?",
        cue: "Mrs. Sen tests sincerity vs. treating teaching as a backup.",
        keywords: ["impact", "passion", "mentor", "future", "curiosity", "growth", "purpose", "student", "foundation"],
        wrongTraps: [{ pattern: /\b(no other job|backup|easy hours|holidays|vacation|timepass)\b/i, reason: "Treating teaching as a backup or for holidays shows low commitment." }],
        idealFramework: "Joy of simplifying concepts + measurable impact on students + past mentoring proof.",
        followUpOnWeak: "Any hesitation makes a Principal worry you will quit mid-term.",
        sims: {
          confident: "Seeing a student grasp a difficult concept builds a foundation no corporate dashboard matches. Mentoring juniors for two years showed me my true purpose in shaping confident learners.",
          mumble: "Uh actually I tried other jobs, um teaching has stability and family suggested it...",
          wrong: "I didn't get an IT job yet, and teaching gives long summer holidays and short hours."
        }
      },
      {
        id: "t6",
        type: "DEMO EXPLANATION",
        prompt: "How would you introduce photosynthesis to Class 6 students without making them memorize definitions?",
        cue: "Checks activity-based experiential learning.",
        keywords: ["sunlight", "kitchen", "leaf", "water", "air", "plant", "experiment", "activity", "food"],
        wrongTraps: [{ pattern: /\b(memorize equation|write 20 times|ratta|only lecture|write it twenty times|dictate the exact textbook)\b/i, reason: "Pure rote memorization kills scientific curiosity." }],
        idealFramework: "Compare leaf to a kitchen → 3 ingredients (sunlight, water, CO2) → simple potted-plant observation.",
        followUpOnWeak: "Skip textbook formulas—how do students experience it visually?",
        sims: {
          confident: "I call the green leaf the plant's kitchen. Just like we need ingredients and stove heat to cook, plants combine water, air, and sunlight to make food, which we verify with a simple covered-leaf sunlight activity.",
          mumble: "Um photosynthesis is basically 6CO2 plus 6H2O, you know, just learn the reaction...",
          wrong: "I will dictate the exact textbook definition and make students write it twenty times."
        }
      },
      {
        id: "t7",
        type: "INCLUSIVE CLASSROOM",
        prompt: "A shy student who stammers is teased by classmates whenever they try to read aloud. What do you do?",
        cue: "Tests zero-tolerance bullying policy & supportive confidence building.",
        keywords: ["empathy", "stop", "respect", "safe", "private", "confidence", "culture", "encourage", "buddy"],
        wrongTraps: [{ pattern: /\b(never ask them|stop them reading|laugh|ignore teasing|ignore light teasing|skip that student)\b/i, reason: "Ignoring bullying or silencing the child worsens trauma." }],
        idealFramework: "Set clear respect rule immediately → counsel teasers privately → build child's confidence via low-pressure turns.",
        followUpOnWeak: "How do you protect the student without embarrassing them further?",
        sims: {
          confident: "I calmly remind the class that everyone learns at their own pace and teasing is unacceptable. Privately, I speak to the teasers about empathy and give the shy student prepared short reading turns to rebuild confidence safely.",
          mumble: "Um maybe I won't ask that student to read aloud anymore so nobody laughs...",
          wrong: "I will ignore light teasing because kids will be kids, and skip that student during reading."
        }
      },
      {
        id: "t8",
        type: "HOMEWORK & ENGAGEMENT",
        prompt: "Half your class routinely comes without completing homework. Instead of punishing, what system do you change?",
        cue: "Evaluates root-cause diagnosis and smart assignment design.",
        keywords: ["reason", "difficulty", "workload", "micro", "interest", "check", "feedback", "clarity", "support"],
        wrongTraps: [{ pattern: /\b(zero marks|detention|punish all|call parents daily|double homework|zero internal marks|double their written)\b/i, reason: "Blindly doubling punishment fails to fix why homework isn't done." }],
        idealFramework: "Audit if homework is too long/unclear → shift to 15-minute purposeful practice → check 5 mins at start of class.",
        followUpOnWeak: "If 50% fail to submit, the design—not just students—may be broken.",
        sims: {
          confident: "When half the class skips homework, I check if instructions were unclear or too lengthy. I redesign tasks into focused 15-minute real-world exercises, start one example in class, and review quickly with constructive feedback.",
          mumble: "Um maybe I will cut their marks or give double homework so they take it seriously...",
          wrong: "I will punish everyone with zero internal marks and double their written homework."
        }
      },
      {
        id: "t9",
        type: "TECHNOLOGY & AI",
        prompt: "Students are submitting essays copied straight from AI tools. How do you handle this?",
        cue: "Modern pedagogy: adapting assessment instead of banning tech blindly.",
        keywords: ["in-class", "oral", "critical", "process", "draft", "discuss", "guide", "ethics", "reflect"],
        wrongTraps: [{ pattern: /\b(fail everyone|ban internet|rusticate|police them|suspected of using technology|ban all digital)\b/i, reason: "Pure policing without redesigning assessment doesn't build real thinking." }],
        idealFramework: "Teach ethical AI use → grade in-class reasoning, drafts & 1-minute oral defense → focus on personal reflection.",
        followUpOnWeak: "How can you verify a student actually understood what they submitted?",
        sims: {
          confident: "I explain why copying hurts their own thinking, then combine take-home drafts with a quick 2-minute oral explanation or in-class application question so students use AI as a brainstorming tutor rather than a crutch.",
          mumble: "Um I will catch them using detector and fail them immediately...",
          wrong: "I will fail any student suspected of using technology and ban all digital devices."
        }
      },
      {
        id: "t10",
        type: "LESSON PLANNING",
        prompt: "What are the 3 essential parts of an effective 40-minute lesson plan?",
        cue: "Tests structured pedagogical readiness.",
        keywords: ["objective", "hook", "activity", "check", "assessment", "recap", "practice", "engage", "outcome"],
        wrongTraps: [{ pattern: /\b(read chapter|dictate notes|only board|finish syllabus)\b/i, reason: "One-way lecturing without checks for understanding is ineffective." }],
        idealFramework: "5-min Hook & Objective → 20-min Interactive Concept + Practice → 10-min Formative Check & Recap.",
        followUpOnWeak: "Where do you verify that students actually learned before the bell rings?",
        sims: {
          confident: "First, a 5-minute relatable hook stating a clear learning objective. Second, 20 minutes of guided explanation plus active student practice. Third, a 5-to-10 minute exit check or recap to spot gaps before closing.",
          mumble: "Um first take attendance, then read the chapter from textbook, then give homework...",
          wrong: "Just read the chapter aloud from start to end and dictate notes to finish the syllabus."
        }
      },
      {
        id: "t11",
        type: "LANGUAGE BARRIER",
        prompt: "A student transferred from a regional-medium school struggles to follow English instructions in your class. How do you bridge the gap?",
        cue: "Checks bilingual scaffolding and cultural sensitivity.",
        keywords: ["bilingual", "visual", "simple", "vocabulary", "peer", "encourage", "bridge", "respect", "gradual"],
        wrongTraps: [{ pattern: /\b(only english allowed|fine them|mock|demote|english-only fine|vernacular school)\b/i, reason: "Penalizing regional-medium background hurts confidence and learning." }],
        idealFramework: "Pair visuals & simple English with quick regional clarification → build a 5-word daily glossary → celebrate progress.",
        followUpOnWeak: "How do you keep subject learning moving while English fluency grows?",
        sims: {
          confident: "I use simple sentences with diagrams, allow brief regional-language clarification so concept clarity never suffers, and build a small bilingual glossary alongside a supportive peer buddy.",
          mumble: "Um they must speak only English in school, otherwise they won't learn...",
          wrong: "I will impose a strict English-only fine and tell parents to move them back to a vernacular school."
        }
      },
      {
        id: "t12",
        type: "EXAM ANXIETY",
        prompt: "A bright student freezes and cries during a mock test due to severe exam panic. What is your immediate step?",
        cue: "Evaluates student mental well-being & calm intervention.",
        keywords: ["water", "breathe", "calm", "reassure", "outside", "value", "counsel", "perspective", "listen"],
        wrongTraps: [{ pattern: /\b(lazy|weak|stop crying|waste time|fail anyway|stop wasting time crying|won't show any sympathy)\b/i, reason: "Dismissing panic attacks worsens student anxiety." }],
        idealFramework: "Calmly step aside with water & breathing → reassure that one test doesn't define worth → adjust pacing strategy later.",
        followUpOnWeak: "What do you say in the first 30 seconds to bring their heart rate down?",
        sims: {
          confident: "I gently invite them outside for water and two slow breaths, reassuring them that one mock test never defines their worth. Once calm, we start with the easiest question first and later practice timed mock drills.",
          mumble: "Um I will tell them don't cry, finish the paper fast or time will run out...",
          wrong: "I will tell them to stop wasting time crying because board examiners won't show any sympathy."
        }
      },
      {
        id: "t13",
        type: "FIRST DAY IN CLASS",
        prompt: "It is your first day taking over a noisy class mid-semester. How do you establish respect in the first 10 minutes?",
        cue: "Tests presence, clear boundaries, and positive rapport.",
        keywords: ["rules", "together", "respect", "name", "engage", "expectation", "tone", "clear", "fair"],
        wrongTraps: [{ pattern: /\b(scare them|strictest|punish first day|shout loudly|create fear)\b/i, reason: "Fear-based control breaks down quickly." }],
        idealFramework: "Warm confident greeting → co-create 3 simple class agreements → launch an engaging 5-minute icebreaker task.",
        followUpOnWeak: "Being overly friendly loses control; being scary loses trust. Where is the balance?",
        sims: {
          confident: "I greet them with steady posture, learn a few names quickly, agree on three clear classroom norms—listen when one speaks, try honestly, respect each other—and immediately engage them in an interactive warm-up.",
          mumble: "Um I will be very strict from day one so nobody dares to talk...",
          wrong: "I will shout at the loudest student on day one to create fear across the classroom."
        }
      },
      {
        id: "t14",
        type: "ASSESSMENT & FEEDBACK",
        prompt: "What is the difference between formative and summative assessment, with one classroom example of each?",
        cue: "Checks core pedagogical terminology accurately.",
        keywords: ["ongoing", "during", "improve", "end", "grade", "quiz", "exit", "final", "feedback"],
        wrongTraps: [{ pattern: /\b(both are same|only marks|no difference|no real difference)\b/i, reason: "Confusing formative (for learning) with summative (of learning) is a basic error." }],
        idealFramework: "Formative = during learning to adjust teaching (exit ticket/mini quiz) | Summative = end-of-unit evaluation (term exam).",
        followUpOnWeak: "Make sure you clearly state *when* each happens and *why*.",
        sims: {
          confident: "Formative assessment happens during teaching to guide improvement—like a 2-minute exit question or poll. Summative assessment evaluates total mastery at the end of a unit or term, such as final board or term exams.",
          mumble: "Um formative is like small test and summative is big test, basically both check marks...",
          wrong: "There is no real difference; both are just periodic written tests to rank students."
        }
      },
      {
        id: "t15",
        type: "ATTENDANCE & DROPOUT",
        prompt: "A student from a low-income family starts missing school twice a week to help at home. How do you intervene?",
        cue: "Tests social empathy + practical academic retention.",
        keywords: ["family", "listen", "flexible", "notes", "principal", "scheme", "support", "bridge", "retain"],
        wrongTraps: [{ pattern: /\b(strike off name|expel|not my problem|fail attendance|not the teacher's job|strike off their name)\b/i, reason: "Striking off a vulnerable child's name causes permanent dropout." }],
        idealFramework: "Speak sensitively with family → connect with school welfare/scholarship support → provide concise catch-up notes.",
        followUpOnWeak: "Remember your goal as an educator is keeping the child inside the learning system.",
        sims: {
          confident: "I meet the parents respectfully without judgment to understand the crisis, inform the Principal to connect them with eligible welfare/scholarship aid, and share weekly summary sheets so the student stays connected.",
          mumble: "Um if attendance is below 75 percent then rules say we must cut their name...",
          wrong: "Attendance rules are strict; it is not the teacher's job, so I will strike off their name."
        }
      },
      {
        id: "t16",
        type: "TEACHING GRAMMAR / MATH",
        prompt: "Students keep repeating the same silly calculation or grammar mistake. How do you fix it permanently?",
        cue: "Checks error-analysis habit instead of just marking red crosses.",
        keywords: ["pattern", "error", "mistake", "why", "self-correct", "practice", "anchor", "highlight"],
        wrongTraps: [{ pattern: /\b(red cross only|careless|stupid mistake|punish)\b/i, reason: "Calling errors 'stupid' discourages self-correction." }],
        idealFramework: "Spot the root misconception → do a 'Find the Bug' board exercise → have students maintain a personal mistake log.",
        followUpOnWeak: "Marking red X's doesn't teach *why* the brain made that slip.",
        sims: {
          confident: "I group the common mistake without naming anyone and run a 'Spot the Bug' warm-up so students diagnose why the error happens. Each student keeps a small mistake log to review before tests.",
          mumble: "Um I will put red circles and tell them be careful next time...",
          wrong: "I will deduct double marks for careless errors and scold them as stupid mistakes."
        }
      },
      {
        id: "t17",
        type: "COLLEAGUE COORDINATION",
        prompt: "A senior teacher disagrees with your modern activity-based method and says 'stick to notes.' How do you respond?",
        cue: "Tests humility, respect for seniors, and evidence-based persuasion.",
        keywords: ["respect", "learn", "combine", "result", "evidence", "pilot", "humble", "collaborate"],
        wrongTraps: [{ pattern: /\b(old fashioned|argue|complain principal|ignore senior|old-fashioned notes|refuse to follow)\b/i, reason: "Disrespecting senior colleagues breaks staff-room teamwork." }],
        idealFramework: "Respect their experience → keep concise notes too → share positive student quiz results from one small activity.",
        followUpOnWeak: "How do you balance innovation without creating staff-room ego clashes?",
        sims: {
          confident: "I listen respectfully to their classroom wisdom, ensure my students still maintain structured revision notes, and invite them to observe one 10-minute activity showing higher test retention.",
          mumble: "Um I will complain to the principal that senior teacher is outdated...",
          wrong: "I will tell them their old-fashioned notes method is useless and refuse to follow it."
        }
      },
      {
        id: "t18",
        type: "SPECIAL NEEDS",
        prompt: "You notice a child struggles to copy from the blackboard despite being sharp orally. What might be happening and what do you do?",
        cue: "Tests early screening awareness (vision / dyslexia / seating).",
        keywords: ["vision", "eyesight", "front seat", "dyslexia", "counselor", "parent", "oral", "printed", "check"],
        wrongTraps: [{ pattern: /\b(lazy|pretending|punish handwriting|stupid)\b/i, reason: "Blaming a potential vision or learning difficulty on laziness is harmful." }],
        idealFramework: "Rule out eyesight first (front row + parent eye check) → check for dysgraphia/dyslexia with counselor → give printed handouts.",
        followUpOnWeak: "Don't jump straight to labeling them 'lazy'—what two physical/learning checks come first?",
        sims: {
          confident: "First I seat them closer to check if eyesight is the issue and gently suggest a vision check to parents. If vision is fine, I coordinate with the school counselor for learning-difficulty screening while sharing printed notes.",
          mumble: "Um maybe their handwriting is lazy, I will tell them write faster...",
          wrong: "They are obviously lazy and avoiding classwork, so I will penalize incomplete notebooks."
        }
      },
      {
        id: "t19",
        type: "TIME MANAGEMENT",
        prompt: "You are 2 weeks behind on syllabus due to school events, and exams are a month away. What is your plan?",
        cue: "Tests smart prioritization without cramming.",
        keywords: ["prioritize", "core", "weightage", "combine", "flipped", "practice", "plan", "calm", "revision"],
        wrongTraps: [{ pattern: /\b(skip chapters|rush blindly|cancel breaks|blame school|blame the school events|five chapters in two days)\b/i, reason: "Skipping core concepts or rushing blindly hurts student learning." }],
        idealFramework: "Map high-weightage core concepts → merge overlapping topics → give short pre-reading videos/notes to free class time for practice.",
        followUpOnWeak: "How do you recover 2 weeks without turning class into a stressful marathon?",
        sims: {
          confident: "I map out high-weightage foundational topics, merge overlapping subtopics, share concise pre-class reading summaries so class time focuses on problem-solving, and schedule two targeted doubt clinics.",
          mumble: "Um I will skip two hard chapters or read super fast in class...",
          wrong: "I will blame the school events and rush through five chapters in two days without pausing."
        }
      },
      {
        id: "t20",
        type: "CRITICAL THINKING",
        prompt: "How do you ask questions in class so more than just the top 3 front-benchers raise their hands?",
        cue: "Checks cold-calling warmth, wait-time, and think-pair-share.",
        keywords: ["wait time", "think pair share", "random", "safe", "every", "chits", "scaffold", "encourage"],
        wrongTraps: [{ pattern: /\b(only ask toppers|ignore quiet|embarrass|ask only the top three)\b/i, reason: "Calling only on toppers leaves 85% of the room disengaged." }],
        idealFramework: "Use 5-second wait time → Think-Pair-Share with neighbor → call gently on varied students with scaffolding hints.",
        followUpOnWeak: "Wait-time and pair-discussion double participation. How do you include shy students gently?",
        sims: {
          confident: "I pause five full seconds after asking, run a 30-second Think-Pair-Share so everyone tests their idea with a partner first, and then invite varied rows warmly with a helpful hint if anyone gets stuck.",
          mumble: "Um toppers always raise hand fast so I ask them to keep pace going...",
          wrong: "It saves time to ask only the top three students who already know the right answer."
        }
      },
      {
        id: "t21",
        type: "ETHICAL DILEMMA",
        prompt: "A colleague hints you should go easy on marking a trustee's child so school funding stays smooth. What do you do?",
        cue: "Tests professional integrity under institutional pressure.",
        keywords: ["integrity", "fair", "rubric", "equal", "transparent", "principal", "remedial", "refuse"],
        wrongTraps: [{ pattern: /\b(give extra marks|adjust marks|favor trustee|obey quietly|increase the trustee)\b/i, reason: "Inflating marks for influence destroys academic integrity." }],
        idealFramework: "Politely uphold objective rubric → offer genuine extra remedial coaching for the child instead → escalate transparently to Principal if pressured.",
        followUpOnWeak: "How do you support the child genuinely without faking marks?",
        sims: {
          confident: "I politely refuse to alter marks because fairness protects every student's trust. Instead, I offer extra diagnostic support so the child earns better marks honestly, and document my rubric transparently.",
          mumble: "Um trustee is big person, maybe give two or three grace marks quietly...",
          wrong: "To keep my job safe, I will quietly increase the trustee's child's marks by ten percent."
        }
      },
      {
        id: "t22",
        type: "SCIENCE / REAL-WORLD LINK",
        prompt: "A student asks: 'Why should I study algebra or history—I will never use it in real life!' How do you answer?",
        cue: "Tests inspiring relevance without sounding defensive.",
        keywords: ["thinking", "decision", "pattern", "problem solving", "brain", "real", "career", "citizen"],
        wrongTraps: [{ pattern: /\b(because it's in exam|shut up|silly question|compulsory)\b/i, reason: "'Because it's in the syllabus' kills curiosity." }],
        idealFramework: "Validate the question → connect to real-world decision making (budgeting/coding/civic judgment) → mental fitness analogy.",
        followUpOnWeak: "Never answer 'because it comes in the exam.' Give a real-world use.",
        sims: {
          confident: "Great question! Just like lifting weights trains muscles you use daily, algebra trains pattern-solving for coding, loans, and business, while history prevents repeating costly mistakes as an informed citizen.",
          mumble: "Um because CBSE syllabus has it and you need marks for 10th board...",
          wrong: "Don't ask silly questions—it is compulsory for your exam, so just study it."
        }
      },
      {
        id: "t23",
        type: "DIGITAL CLASSROOM",
        prompt: "During an online or smart-board class, half the students keep cameras off or stop responding. How do you revive energy?",
        cue: "Checks interactive digital teaching skills.",
        keywords: ["poll", "chat", "name", "breakout", "interactive", "short", "quiz", "question", "check"],
        wrongTraps: [{ pattern: /\b(keep lecturing|kick out|mark absent immediately|read through my slides|mark silent students absent)\b/i, reason: "Monologue lecturing online causes instant disengagement." }],
        idealFramework: "Switch every 5 minutes to a 10-second chat poll, rapid-fire true/false, or call friendly names for micro-tasks.",
        followUpOnWeak: "Monologues fail online. What 15-second interaction brings them back?",
        sims: {
          confident: "I break lectures every five minutes with a quick 1-word chat poll, an interactive whiteboard annotation, or a friendly cold-call to summarize one takeaway so everyone stays actively involved.",
          mumble: "Um I will scold them to turn on camera or just finish my slides...",
          wrong: "I will just read through my slides continuously and mark silent students absent."
        }
      },
      {
        id: "t24",
        type: "FIELD TRIP & SAFETY",
        prompt: "On an outdoor school excursion, one student goes missing from the group for 10 minutes. Walk me through your action.",
        cue: "Tests crisis calm, student safety protocol, and clear communication.",
        keywords: ["co-teacher", "headcount", "stay", "security", "last seen", "principal", "calm", "group"],
        wrongTraps: [{ pattern: /\b(leave group alone|hide from principal|panic|blame student|leave the group by themselves|keep it secret)\b/i, reason: "Leaving the remaining students unattended or hiding an incident is dangerous." }],
        idealFramework: "Keep rest of group seated with co-teacher → immediate headcount + alert venue security & Principal → search last seen spot calmly.",
        followUpOnWeak: "Never abandon the other 39 students while searching. Who stays with them?",
        sims: {
          confident: "I immediately seat the rest of the group safely with my co-teacher, take an exact headcount, alert venue security and the Principal, and check the last-seen zone and washrooms systematically without causing panic.",
          mumble: "Um I will run around looking everywhere and tell kids wait here...",
          wrong: "I will leave the group by themselves to search and keep it secret from the Principal unless we fail."
        }
      },
      {
        id: "t25",
        type: "CREATIVE EVALUATION",
        prompt: "Besides written pen-and-paper tests, name two practical ways to grade student understanding in your subject.",
        cue: "Aligned with NEP holistic progress cards.",
        keywords: ["project", "presentation", "portfolio", "peer", "lab", "debate", "model", "rubric", "roleplay"],
        wrongTraps: [{ pattern: /\b(only written|attendance marks|handwriting only)\b/i, reason: "Relying solely on written recall misses deeper skills." }],
        idealFramework: "1 hands-on output (model/portfolio/lab) + 1 communication output (peer teach-back/debate/oral viva) with clear rubric.",
        followUpOnWeak: "How do you ensure group projects aren't done by just one student?",
        sims: {
          confident: "First, a structured portfolio or real-world mini-project graded via clear rubric. Second, a 3-minute student 'teach-back' or peer demonstration where each student explains a concept in their own words.",
          mumble: "Um maybe notebook checking and neatness marks...",
          wrong: "Only written tests are reliable; project marks are just free marks so I avoid them."
        }
      },
      {
        id: "t26",
        type: "CONSTRUCTIVE CRITICISM",
        prompt: "How do you tell a student who scored 32/100 that they failed without crushing their confidence?",
        cue: "Tests growth-mindset feedback.",
        keywords: ["private", "strength", "gap", "specific", "next", "yet", "improve", "effort", "plan"],
        wrongTraps: [{ pattern: /\b(read marks aloud|announce lowest|hopeless|shame)\b/i, reason: "Announcing low marks publicly humiliates learners." }],
        idealFramework: "Private conversation → highlight 1 area they got right → pinpoint 2 fixable topics → set a reachable next-test target (50/100).",
        followUpOnWeak: "Never announce bottom scores aloud. What actionable next target do you set?",
        sims: {
          confident: "I return papers privately, point out two questions they attempted well, show the exact two chapters causing most lost marks, and set a realistic 50/100 milestone together for next week's re-test.",
          mumble: "Um I will read everyone's marks aloud so they feel motivated to study...",
          wrong: "I will announce the lowest marks in class to shame them into studying harder."
        }
      },
      {
        id: "t27",
        type: "LIFELONG LEARNING",
        prompt: "Tell me one teaching habit you unlearned or updated in the last year.",
        cue: "Checks self-reflection and adaptability.",
        keywords: ["changed", "talk less", "listen", "student", "feedback", "visual", "updated", "learned"],
        wrongTraps: [{ pattern: /\b(nothing to change|already perfect|same for 10 years|no reason to change|same proven lecture)\b/i, reason: "Refusing to evolve signals stagnation." }],
        idealFramework: "Old habit (e.g. talking 90% of class) → trigger realization → new habit & positive outcome.",
        followUpOnWeak: "Good teachers also remain learners. Share a real shift in your style.",
        sims: {
          confident: "I used to talk for 35 out of 40 minutes trying to cover everything. After seeing low quiz recall, I cut my talk time in half and added 10-minute student problem-solving sprints, which boosted class scores noticeably.",
          mumble: "Um I think my current style works fine, nothing really changed...",
          wrong: "I have followed the exact same proven lecture style for years and see no reason to change."
        }
      },
      {
        id: "t28",
        type: "PEER CONFLICT",
        prompt: "Two close friends in Class 8 fight over a rumor on WhatsApp and bring the drama into your classroom. What do you do?",
        cue: "Tests digital-citizenship guidance & mediation.",
        keywords: ["mediate", "listen", "cyber", "privacy", "counselor", "respect", "facts", "calm"],
        wrongTraps: [{ pattern: /\b(take phone|read chats aloud|ignore outside school|confiscate their phones|read the whatsapp chats aloud)\b/i, reason: "Ignoring cyber-bullying or reading private chats publicly violates trust." }],
        idealFramework: "De-escalate class → meet separately then mediate calmly → involve counselor & discuss responsible digital behavior.",
        followUpOnWeak: "Ignoring out-of-school conflicts lets classroom toxicity fester. How do you mediate safely?",
        sims: {
          confident: "I keep the classroom calm, speak to each student separately first to hear facts, then guide a respectful mediation with the school counselor alongside a short class reminder on digital kindness and privacy.",
          mumble: "Um WhatsApp happens outside school so I will tell them leave it at home...",
          wrong: "I will confiscate their phones and read the WhatsApp chats aloud to expose who lied."
        }
      },
      {
        id: "t29",
        type: "DEMONSTRATION CLARITY",
        prompt: "Explain why seasons change on Earth in 3 simple sentences a Class 5 student can picture.",
        cue: "Checks scientific accuracy + simplicity (tilt, NOT distance from Sun!).",
        keywords: ["tilt", "axis", "orbit", "sun", "angle", "direct", "hemisphere", "lean"],
        wrongTraps: [{ pattern: /\b(closer to sun|farther from sun|distance changes|closer to the sun|farther away)\b/i, reason: "Scientific misconception! Seasons happen due to Earth's 23.5° axial tilt, NOT distance from the Sun." }],
        idealFramework: "Earth spins like a slightly tilted top → as it goes around the Sun, one half leans toward sunlight (summer) while the other leans away (winter).",
        followUpOnWeak: "Watch out for the common 'closer to the Sun' myth—state the real cause clearly.",
        sims: {
          confident: "Earth spins like a slightly tilted top as it travels around the Sun. When our half of Earth tilts toward the Sun, we get direct sunlight and warm summer days; six months later, it tilts away and we get winter.",
          mumble: "Um in summer Earth moves closer to the Sun and in winter it goes far away...",
          wrong: "Seasons happen because Earth's orbit brings India closer to the Sun in May and farther away in December."
        }
      },
      {
        id: "t30",
        type: "CLOSING VISION",
        prompt: "If we hire you today, what one measurable change will parents and the Principal notice in your classes after 90 days?",
        cue: "Strong closing pitch combining student engagement and outcomes.",
        keywords: ["participation", "confidence", "concept", "track", "feedback", "improvement", "measurable", "joy"],
        wrongTraps: [{ pattern: /\b(high marks only|strict silence|finish book early|pin-drop silence|finish the entire year)\b/i, reason: "Measuring success only by silence or rushing the book misses real growth." }],
        idealFramework: "Higher quiet-student participation + visible drop in basic concept errors + transparent parent progress updates.",
        followUpOnWeak: "Make it specific and observable in 90 days.",
        sims: {
          confident: "Within 90 days, you will see shy students participating actively in every class, clear weekly diagnostics closing weak-topic gaps early, and parents receiving specific, constructive feedback rather than generic remarks.",
          mumble: "Um students will stay very quiet and finish syllabus fast...",
          wrong: "My class will have pin-drop silence and I will finish the entire year's textbook in three months."
        }
      }
    ]
  },
  {
    id: "corporate",
    name: "Corporate / Tech / Sales Panel",
    tag: "MNC / Startup Hiring Manager",
    icon: "💼",
    interviewerName: "3-Member Hiring Panel",
    avatar: "MM",
    interviewerTitle: "Chaired by Mr. Malhotra + HR & Tech Leads",
    isBoardPanel: true,
    panelMembers: [
      {
        id: "menon",
        name: "Ms. Priya Menon",
        role: "HR Director • Culture & Grit",
        seatLabel: "LEFT",
        pan: -0.58,
        voicePitch: 1.06,
        faceProfile: { skin: "#d69a74", skinShadow: "#b77b55", suit: "#312e81", shirt: "#f8fafc", tie: "#f43f5e", glasses: true, gender: "female", bindi: false }
      },
      {
        id: "corporate",
        name: "Mr. Malhotra",
        role: "Panel Head • VP Hiring",
        seatLabel: "CENTER",
        pan: 0,
        voicePitch: 0.96,
        faceProfile: { skin: "#d5966c", skinShadow: "#b7784f", hair: "#0f172a", suit: "#1e293b", shirt: "#f1f5f9", tie: "#4f46e5", glasses: false, gender: "male", beard: true }
      },
      {
        id: "kulkarni",
        name: "Mr. R. Kulkarni",
        role: "Tech & Execution Lead",
        seatLabel: "RIGHT",
        pan: 0.58,
        voicePitch: 0.88,
        faceProfile: { skin: "#b97f57", skinShadow: "#99613c", suit: "#334155", shirt: "#e2e8f0", tie: "#10b981", glasses: true, gender: "male", beard: false }
      }
    ],
    faceProfile: {
      skin: "#d5966c",
      skinShadow: "#b7784f",
      hair: "#0f172a",
      suit: "#1e293b",
      shirt: "#f1f5f9",
      tie: "#4f46e5",
      glasses: false,
      gender: "male",
      beard: true
    },
    description:
      "Fast-paced hiring manager who interrupts fluff, checks STAR execution, ownership, and measurable business impact.",
    rules: [
      "Vague claims without numbers/outcomes cut points",
      "Blaming teammates or fake humility triggers red flags",
      "Crisp STAR structure & metrics push score up fast"
    ],
    questions: [
      {
        id: "c1",
        type: "OWNERSHIP & IMPACT",
        prompt: "Tell me about one project you drove—and give me exact numbers on what changed because of YOUR work.",
        cue: "Mr. Malhotra hates vague adjectives. Give Situation, Action, and measurable Result.",
        keywords: ["percent", "%", "reduced", "increased", "revenue", "time", "saved", "users", "metric", "built", "led"],
        wrongTraps: [{ pattern: /\b(we all did|team did everything|team handled|i just helped|not sure of numbers|don't have any exact numbers)\b/i, reason: "Zero personal ownership or measurable impact." }],
        idealFramework: "1-line problem → your exact action (not 'we') → hard metric (% faster, ₹ saved, conversion lifted).",
        followUpOnWeak: "Stop using 'we'—what did YOU specifically change, and how did you measure success?",
        sims: {
          confident: "Our onboarding drop-off was 42 percent. I audited the 6-step form, cut two redundant fields, and added instant validation. In three weeks, completion rose 18 percent and support tickets fell by a third.",
          mumble: "Um actually we did a college project, basically team effort, I helped with slides...",
          wrong: "My team handled the execution while I coordinated meetings, so I don't have any exact numbers to share."
        }
      },
      {
        id: "c2",
        type: "PRESSURE & DEADLINE",
        prompt: "You realize 24 hours before launch that a critical deliverable is broken. Walk me through your next 2 hours.",
        cue: "Tests prioritization, transparent escalation, and calm execution.",
        keywords: ["triage", "root cause", "stakeholder", "communicate", "rollback", "workaround", "priority", "fix", "eta"],
        wrongTraps: [{ pattern: /\b(hide it|hope nobody notices|hope the client|blame|qa missed|switch off phone|panic)\b/i, reason: "Hiding failures or blaming others is an instant corporate rejection." }],
        idealFramework: "Assess blast radius (15 min) → alert manager early with options → isolate/ship safe fallback or targeted fix with ETA.",
        followUpOnWeak: "Never wait until launch hour to break bad news. Who do you alert and what backup do you give?",
        sims: {
          confident: "In 20 minutes I isolate root cause and check whether we can patch safely or roll back that module. Within 30 minutes I alert my manager with two options and execute the verified fix.",
          mumble: "Uh maybe try fixing at night, um if it doesn't work tell them next morning...",
          wrong: "I will push it silently and hope the client doesn't test that screen, or explain that QA missed it."
        }
      },
      {
        id: "c3",
        type: "REAL WEAKNESS",
        prompt: "Name one genuine professional weakness that actually cost you something—and the system fixing it today.",
        cue: "Fake weaknesses like 'I work too hard' trigger immediate point cuts.",
        keywords: ["system", "checklist", "calendar", "feedback", "timebox", "limit", "learned", "habit", "improved"],
        wrongTraps: [{ pattern: /\b(no weakness|perfectionist|work too hard|too honest|care too much)\b/i, reason: "Cliché fake-humility answer—hiring managers see right through it." }],
        idealFramework: "Name a real flaw → concrete cost → guardrail tool/habit you use now.",
        followUpOnWeak: "Don't give a disguised compliment. Name a real mistake and your guardrail.",
        sims: {
          confident: "Early on I over-polished minor details and missed an internal review slot. Now I strictly timebox tasks on my calendar and share rough drafts at 50 percent completion for early feedback.",
          mumble: "Um actually my weakness is I am a perfectionist and work too hard...",
          wrong: "Honestly I don't really have any weakness—maybe I just care too much about company success."
        }
      },
      {
        id: "c4",
        type: "STAKEHOLDER DISAGREEMENT",
        prompt: "Your manager insists on an approach you strongly believe will fail with customers. How do you handle it?",
        cue: "Evaluates data-backed pushback + 'disagree and commit'.",
        keywords: ["data", "evidence", "pilot", "test", "respect", "perspective", "experiment", "align", "risk"],
        wrongTraps: [{ pattern: /\b(refuse|just obey blindly|bypass|complain to hr|prove them stupid)\b/i, reason: "Blind obedience or ego clashes both fail leadership checks." }],
        idealFramework: "Understand their goal → bring customer data privately → propose small 5-day test → align fully once decided.",
        followUpOnWeak: "What if they still say no after seeing your data?",
        sims: {
          confident: "I ask questions privately to understand their goal, then share user data showing the risk and propose a quick 5-day pilot test. If they still choose their route, I disagree and commit fully while tracking metrics.",
          mumble: "Uh if manager says so, obviously boss is right, I'll do it quietly...",
          wrong: "I will flatly refuse to build it or go directly over their head to the CEO."
        }
      },
      {
        id: "c5",
        type: "ROLE FIT & ROI",
        prompt: "Why should we hire you over 200 applicants with the exact same degree or resume?",
        cue: "Close with proof of execution speed and 90-day business value.",
        keywords: ["ship", "solve", "fast", "90 days", "60 days", "customer", "track record", "value", "ownership", "built"],
        wrongTraps: [{ pattern: /\b(need a job|salary|hardworking|give me a chance|desperate)\b/i, reason: "Focuses on what you need, not the ROI you bring." }],
        idealFramework: "1 differentiator → 1 proof point → concrete 60–90 day deliverable.",
        followUpOnWeak: "Everyone says 'I am hardworking.' Show proof of speed or impact.",
        sims: {
          confident: "I combine customer empathy with fast execution—for instance, I built an automation workflow that saved 6 hours a week. In my first 60 days, I will audit your biggest friction points and ship quick wins.",
          mumble: "Um please give me a chance, I am hardworking and really need this job...",
          wrong: "Because I need a stable salary right now and promise to work 14 hours daily."
        }
      },
      {
        id: "c6",
        type: "PRIORITIZATION",
        prompt: "Two VP stakeholders drop 'urgent' P0 tasks on your desk at 10 AM, and you only have bandwidth for one today. What do you do?",
        cue: "Tests impact-based triage and transparent expectation setting.",
        keywords: ["impact", "revenue", "customer", "deadline", "align", "trade-off", "communicate", "manager", "data"],
        wrongTraps: [{ pattern: /\b(do both poorly|stay silent|guess randomly|ignore one|ignore the quieter vp)\b/i, reason: "Silently dropping or botching tasks breaks trust." }],
        idealFramework: "Quantify customer/revenue impact → align both VPs (or manager) in 10 mins on trade-off → deliver #1 cleanly and give #2 clear ETA.",
        followUpOnWeak: "Never stay quiet and hope neither checks. How do you force a clear priority call?",
        sims: {
          confident: "I evaluate both tasks by customer and revenue impact, then send a crisp 3-line message tagging both stakeholders with the trade-off and proposed sequence so we lock #1 for today and confirm tomorrow's ETA for #2.",
          mumble: "Um I will try doing half of both and stay late...",
          wrong: "I will ignore the quieter VP's request and hope they forget about it until next week."
        }
      },
      {
        id: "c7",
        type: "OWNERSHIP OF MISTAKE",
        prompt: "Tell me about a real mistake that broke something for a user or client. How did you own and fix it?",
        cue: "Mr. Malhotra spots blame-shifting immediately.",
        keywords: ["my fault", "owned", "root cause", "postmortem", "checklist", "prevent", "client", "fixed", "apologize"],
        wrongTraps: [{ pattern: /\b(not my fault|junior broke|client misunderstood|never made mistake|never made a major mistake|don't read instructions)\b/i, reason: "Claiming zero mistakes or blaming juniors signals low maturity." }],
        idealFramework: "Own the miss plainly → immediate user fix → systemic guardrail (test/checklist) so it never repeats.",
        followUpOnWeak: "Don't sugarcoat it. What guardrail ensured it couldn't happen twice?",
        sims: {
          confident: "I once shipped a pricing config without verifying edge discounts, overcharging 14 orders. I owned the error immediately, issued instant refunds within two hours, and added an automated pre-deploy price check so it never recurred.",
          mumble: "Um once a bug happened because testing team didn't check properly...",
          wrong: "I have never made a major mistake; most client issues happen because clients don't read instructions."
        }
      },
      {
        id: "c8",
        type: "CUSTOMER OBSESSION",
        prompt: "How do you decide whether a shiny new feature is actually worth building?",
        cue: "Tests problem-first thinking vs. building for ego.",
        keywords: ["pain", "user", "retention", "willingness", "interview", "data", "prototype", "cost", "metric"],
        wrongTraps: [{ pattern: /\b(cool idea|competitor has|boss likes|build first see later|build the full feature first)\b/i, reason: "Building just because it sounds cool wastes engineering/team burn." }],
        idealFramework: "Check frequency/severity of user pain → validate with 10 user calls or lightweight prototype → define success metric before building.",
        followUpOnWeak: "Competitor parity isn't a strategy. How do you prove demand cheaply?",
        sims: {
          confident: "I check whether it solves a frequent, painful bottleneck backed by support logs and 10 customer calls. Before investing full sprint capacity, we test demand with a lightweight prototype and define a clear adoption metric.",
          mumble: "Um if it looks cool and competitors launched it, we should build it fast...",
          wrong: "Build the full feature first because users don't know what they want until we launch."
        }
      },
      {
        id: "c9",
        type: "AMBIGUITY & SPEED",
        prompt: "You're given a vague goal—'Improve activation this month'—with no clear spec. What are your first 3 steps?",
        cue: "Startups pay for self-starters who turn ambiguity into a plan.",
        keywords: ["funnel", "data", "drop-off", "talk", "hypothesis", "experiment", "quick win", "measure"],
        wrongTraps: [{ pattern: /\b(wait for spec|ask exact instructions|cannot start)\b/i, reason: "Waiting passively for step-by-step instructions fails in fast teams." }],
        idealFramework: "1. Pull funnel data to find biggest drop-off → 2. Watch 5 session recordings / call 5 churned users → 3. Ship 2 fast A/B fixes.",
        followUpOnWeak: "Nobody will hand you a 20-page PRD. Where do you look on Day 1?",
        sims: {
          confident: "Day 1 I pull the onboarding funnel to find the steepest drop-off step. Day 2 I talk to 5 drop-off users or review sessions to see why they stalled. By Day 4 I propose two low-effort experiments targeting that bottleneck.",
          mumble: "Um I will wait for product manager to give exact JIRA tickets first...",
          wrong: "I cannot start until someone writes a complete detailed spec with exact instructions."
        }
      },
      {
        id: "c10",
        type: "SALES / PERSUASION",
        prompt: "A prospect says: 'Your product is too expensive—your competitor is 40% cheaper.' How do you respond without slashing price?",
        cue: "Tests value framing and objection discovery.",
        keywords: ["value", "cost", "roi", "save", "risk", "compare", "hidden", "outcome", "question"],
        wrongTraps: [{ pattern: /\b(give 50% discount|beg|badmouth competitor|okay bye|50 percent discount|competitor is honestly terrible)\b/i, reason: "Panic discounting destroys margin and perceived value." }],
        idealFramework: "Acknowledge + ask what they're comparing → highlight ROI/hours saved/support reliability → quantify cost of failure.",
        followUpOnWeak: "Never immediately drop price. How do you shift the conversation from cost to ROI?",
        sims: {
          confident: "I ask which features matter most to their workflow, then compare total cost of ownership—showing how our automated recovery saves 12 team hours weekly, paying for the price gap within ten days.",
          mumble: "Um okay sir I can talk to manager and give 40 percent discount...",
          wrong: "Let me immediately offer a 50 percent discount today, because our competitor is honestly terrible."
        }
      },
      {
        id: "c11",
        type: "CONFLICT IN TEAM",
        prompt: "A high-performing teammate is consistently missing handoffs, slowing everyone else down. How do you address it?",
        cue: "Tests direct, respectful peer accountability.",
        keywords: ["1-on-1", "private", "impact", "listen", "blocker", "agree", "sla", "escalate"],
        wrongTraps: [{ pattern: /\b(call out in slack|publicly shame|gossip|complain hr first|public slack channel|complain directly to hr)\b/i, reason: "Public shaming in group channels destroys psychological safety." }],
        idealFramework: "Private 1-on-1 → state observable impact ('when handoff slips, QA loses 1 day') → uncover blockers & agree clear SLA.",
        followUpOnWeak: "Don't vent in Slack or run straight to HR. What do you say 1-on-1?",
        sims: {
          confident: "I schedule a quick private 1-on-1, share the factual impact on downstream deadlines without accusing intent, ask if they're facing hidden blockers, and agree on a realistic handoff buffer before escalating if it persists.",
          mumble: "Um maybe tag them in the main group chat so manager sees...",
          wrong: "I will call them out in the public Slack channel or complain directly to HR."
        }
      },
      {
        id: "c12",
        type: "AI & PRODUCTIVITY",
        prompt: "How do you personally use AI tools to 2x your speed without letting AI hallucinations slip into production or client decks?",
        cue: "Modern corporate skill: leverage + verification discipline.",
        keywords: ["draft", "verify", "fact-check", "edge case", "review", "sensitive", "privacy", "test"],
        wrongTraps: [{ pattern: /\b(copy paste directly|never check|upload client secret|never use ai|without checking|public ai tools)\b/i, reason: "Blind copy-pasting or leaking confidential data is a huge risk." }],
        idealFramework: "Use AI for drafts/boilerplate/edge-case brainstorming → never paste sensitive PII → strictly verify facts, numbers & tests yourself.",
        followUpOnWeak: "What happens if AI invents a fake stat right before a client pitch?",
        sims: {
          confident: "I use AI to speed up first drafts, SQL queries, and edge-case brainstorming while stripping sensitive client data. Every final number, legal claim, and code path still passes my manual verification and unit checks.",
          mumble: "Um I copy paste from ChatGPT mostly, it's usually right...",
          wrong: "I paste our full client database into public AI tools and ship the output directly without checking."
        }
      },
      {
        id: "c13",
        type: "METRIC DESIGN",
        prompt: "If you were running YouTube Shorts or Reels, what ONE metric matters more than raw views—and why?",
        cue: "Tests product sense against vanity metrics.",
        keywords: ["retention", "completion", "watch time", "repeat", "share", "churn", "engagement", "session"],
        wrongTraps: [{ pattern: /\b(only views|likes only|vanity|follower count|raw view count|only metric that matters)\b/i, reason: "Raw views without completion/retention can reward clickbait." }],
        idealFramework: "Pick quality signal (completion rate / average % watched / shares per view) → explain why it beats clickbait views.",
        followUpOnWeak: "1 million 1-second views means users hated the video. What proves genuine satisfaction?",
        sims: {
          confident: "Completion rate and re-watches per view matter far more than raw views. Clickbait spikes 2-second views, whereas high completion and shares signal genuine viewer satisfaction and longer session retention.",
          mumble: "Um total views and likes are most important because bigger number means viral...",
          wrong: "Raw view count is the only metric that matters because advertisers only count clicks."
        }
      },
      {
        id: "c14",
        type: "NEGOTIATION & BOUNDARIES",
        prompt: "A demanding client keeps adding out-of-scope requests for free every week. How do you say no without losing them?",
        cue: "Tests scope control + commercial maturity.",
        keywords: ["scope", "option", "phase", "swap", "cost", "timeline", "value", "protect", "agree"],
        wrongTraps: [{ pattern: /\b(do everything free|say flat no rudely|ignore email)\b/i, reason: "Working free indefinitely burns team morale; blunt rudeness loses clients." }],
        idealFramework: "Validate the idea → explain timeline/budget trade-off → offer 'swap priority' or Phase-2 quote.",
        followUpOnWeak: "Use 'Yes, and here are the two options' instead of flat 'No' or free labor.",
        sims: {
          confident: "I welcome the idea and show how it affects our launch timeline: Option A is swapping out an existing lower-priority item at zero extra cost, or Option B is scoping it cleanly into Phase 2 with a transparent quote.",
          mumble: "Um I will probably just work weekends for free to keep client happy...",
          wrong: "I will either do everything free forever or bluntly tell them to stop bothering us."
        }
      },
      {
        id: "c15",
        type: "TECHNICAL / PROCESS DEBT",
        prompt: "Your team wants to pause features for 3 weeks to refactor messy processes/code, while Sales wants new features yesterday. Your call?",
        cue: "Tests business-tech balance.",
        keywords: ["balance", "incremental", "bottleneck", "velocity", "allocate", "20%", "roi", "risk"],
        wrongTraps: [{ pattern: /\b(stop all features|ignore tech debt forever|fight sales)\b/i, reason: "Extremes either stall revenue or cause system collapse." }],
        idealFramework: "Never go 100% dark → fix only high-pain debt slowing current velocity (e.g., 20% capacity rule) while shipping top Sales deal.",
        followUpOnWeak: "How do you translate 'messy code/process' into language Sales actually cares about?",
        sims: {
          confident: "Instead of freezing features completely, I allocate 20 to 25 percent of sprint capacity to fix the specific bottlenecks causing outages and slowing delivery, explaining to Sales how this keeps next quarter's deals on schedule.",
          mumble: "Um maybe stop all features for a month so engineers feel happy...",
          wrong: "Ignore tech debt forever because only Sales revenue matters, or freeze all customer work completely."
        }
      },
      {
        id: "c16",
        type: "DECISION UNDER UNCERTAINTY",
        prompt: "You have only 60% of the data you want, and waiting for 100% will miss the market window. How do you decide?",
        cue: "Tests Jeff Bezos 'one-way vs two-way door' decision framework.",
        keywords: ["reversible", "two-way", "risk", "cost", "pilot", "cap", "fast", "learn"],
        wrongTraps: [{ pattern: /\b(always wait 100%|never decide|guess blindly|without 100 percent certainty)\b/i, reason: "Analysis paralysis kills competitive speed." }],
        idealFramework: "Check if decision is reversible (two-way door) → cap downside risk → ship small and measure real feedback.",
        followUpOnWeak: "Distinguish reversible bets from irreversible ones.",
        sims: {
          confident: "If the decision is reversible—a two-way door—I move at 60 percent data with a capped pilot to gather real market signal. Only irreversible high-stakes bets justify waiting for near-complete data.",
          mumble: "Um I prefer waiting until we have 100 percent data so nothing goes wrong...",
          wrong: "I never take a call without 100 percent certainty, even if we miss the quarter's window."
        }
      },
      {
        id: "c17",
        type: "FEEDBACK RECEPTION",
        prompt: "Tell me about the harshest critical feedback a boss or client ever gave you—and did they have a point?",
        cue: "Checks ego vs. coachability.",
        keywords: ["fair", "ego", "listen", "changed", "blunt", "blind spot", "improved", "grateful"],
        wrongTraps: [{ pattern: /\b(never got harsh|boss was jealous|unfair idiot|jealous and biased|never received valid negative)\b/i, reason: "Defensiveness or blaming the giver signals zero coachability." }],
        idealFramework: "Share real blunt critique → admit the truth inside it → show concrete behavioral change afterward.",
        followUpOnWeak: "If you still sound defensive years later, a VP won't want to manage you.",
        sims: {
          confident: "A director once told me my updates sounded defensive whenever timelines slipped. It stung at first, but reviewing old emails showed he was right. Now I lead with risks and solutions upfront without making excuses.",
          mumble: "Um actually my manager was unfair once and didn't understand my workload...",
          wrong: "My previous boss was just jealous and biased; I never received valid negative feedback."
        }
      },
      {
        id: "c18",
        type: "CROSS-FUNCTIONAL TRUST",
        prompt: "Sales promised a customer a feature Engineering says doesn't exist yet. You're caught in the middle—what's your move?",
        cue: "Tests bridging silos without finger-pointing.",
        keywords: ["align", "customer", "workaround", "timeline", "transparent", "bridge", "prevent", "process"],
        wrongTraps: [{ pattern: /\b(blame sales|tell customer sales lied|walk away|sales lied)\b/i, reason: "Exposing internal infighting to the customer ruins company credibility." }],
        idealFramework: "United front to customer (offer manual workaround + honest timeline) → internally sync Sales & Eng changelog weekly.",
        followUpOnWeak: "Protect the customer first, fix the internal sync second.",
        sims: {
          confident: "Externally, we present a united front: I work with Engineering on a temporary manual workaround plus a realistic delivery date for the client. Internally, I set up a weekly Sales-Product roadmap sync so promises match reality.",
          mumble: "Um I will tell the customer Sales made a mistake and talk to them...",
          wrong: "I will tell the customer directly that Sales lied to close the deal."
        }
      },
      {
        id: "c19",
        type: "ENERGY & BURNOUT",
        prompt: "Startup weeks get intense. How do you sustain high output over 12 months without burning out?",
        cue: "Looks for sustainable systems over fake 'hustle 24/7' bragging.",
        keywords: ["prioritize", "sleep", "focus", "deep work", "say no", "delegate", "system", "recovery"],
        wrongTraps: [{ pattern: /\b(never sleep|work 18 hours|burnout is fake)\b/i, reason: "Bragging about zero sleep leads to sloppy errors and attrition." }],
        idealFramework: "Protect deep-work blocks → cut low-ROI meetings → maintain clear recovery habits so judgment stays sharp.",
        followUpOnWeak: "Working 16 sloppy hours isn't high output. How do you protect decision quality?",
        sims: {
          confident: "I focus on leverage over raw hours: cutting low-value meetings, batching deep work in peak morning hours, and protecting sleep and exercise so my judgment stays sharp across busy quarters.",
          mumble: "Um I can work 18 hours a day forever without needing rest...",
          wrong: "Burnout is just an excuse; I never rest and work 18 hours every single day."
        }
      },
      {
        id: "c20",
        type: "ROOT CAUSE ANALYSIS",
        prompt: "Website traffic doubled this month, yet total signups stayed flat. Diagnose why in 3 hypotheses.",
        cue: "Tests structured analytical thinking.",
        keywords: ["channel", "intent", "landing", "mobile", "speed", "friction", "broken", "targeting"],
        wrongTraps: [{ pattern: /\b(need more traffic|no idea|just wait|spend double on ads)\b/i, reason: "Pouring more ad spend on a flat funnel wastes budget." }],
        idealFramework: "1. Traffic quality/intent mismatch (wrong keywords/geography) → 2. Landing page/pricing mismatch → 3. Technical bug/slow mobile load on signup form.",
        followUpOnWeak: "Separate traffic quality, UX persuasion, and technical breakage.",
        sims: {
          confident: "Three hypotheses: first, the new traffic came from low-intent or wrong-geography ads; second, the landing-page promise mismatches signup pricing; third, a mobile browser bug or slow load broke the CTA button.",
          mumble: "Um maybe we should double marketing budget again to get more signups...",
          wrong: "We just need to spend double on ads next month because traffic always turns into signups eventually."
        }
      },
      {
        id: "c21",
        type: "LEARNING AGILITY",
        prompt: "Tell me about a tool, stack, or market skill you learned from scratch in under 2 weeks to deliver real work.",
        cue: "Checks fast self-teaching under deadline.",
        keywords: ["documentation", "built", "shipped", "hours", "mentor", "prototype", "applied", "deadline"],
        wrongTraps: [{ pattern: /\b(need 6 months training|wait for course|never learned fast|waiting for the company|six-month certification)\b/i, reason: "Requiring months of classroom training slows modern teams." }],
        idealFramework: "Urgent need → focused 48-hr docs/prototype sprint → real deliverable shipped on time.",
        followUpOnWeak: "Show me how you learn by *building*, not by watching 40 hours of tutorials.",
        sims: {
          confident: "When a client needed automated invoice parsing in 10 days, I skipped long video courses, studied the core API docs for two evenings, built a working test script by Day 3, and shipped the live integration on Day 9.",
          mumble: "Um usually I need two or three months formal training before starting...",
          wrong: "I prefer waiting for the company to pay for a six-month certification before touching new tools."
        }
      },
      {
        id: "c22",
        type: "ETHICS & DATA PRIVACY",
        prompt: "A teammate suggests scraping user phone numbers from a partner sheet without consent to boost outbound sales fast. Your reaction?",
        cue: "Tests compliance (DPDP Act / trust) over dirty shortcuts.",
        keywords: ["consent", "legal", "trust", "brand", "opt-in", "refuse", "alternative", "compliance"],
        wrongTraps: [{ pattern: /\b(great shortcut|do it quietly|nobody checks|worth the risk)\b/i, reason: "Unauthorized data scraping violates privacy laws and destroys brand trust." }],
        idealFramework: "Hard no on unconsented data → explain legal/reputation risk → propose clean opt-in lead magnet or referral campaign.",
        followUpOnWeak: "Short-term lead spikes aren't worth legal penalties or spam bans.",
        sims: {
          confident: "That is a hard no—using unconsented contact data violates privacy compliance and triggers spam bans that hurt our brand long-term. Instead, we can launch a high-value checklist or webinar to generate clean opt-in leads.",
          mumble: "Um maybe try a small batch quietly first to see if leads convert...",
          wrong: "It's a smart growth hack—do it quietly since nobody checks privacy rules in early startups."
        }
      },
      {
        id: "c23",
        type: "MENTORSHIP & DELEGATION",
        prompt: "You just got promoted to manage 4 juniors, and you catch yourself redoing their work at 11 PM. How do you stop micromanaging?",
        cue: "Tests transition from individual contributor to multiplier.",
        keywords: ["rubric", "context", "review", "checkpoint", "coach", "80%", "ownership", "trust"],
        wrongTraps: [{ pattern: /\b(faster to do myself|juniors useless|check every line|checking every line|redoing it myself)\b/i, reason: "Doing juniors' work yourself prevents scaling and demotivates the team." }],
        idealFramework: "Define 'what good looks like' upfront → 30% early checkpoint → coach them to fix mistakes instead of rewriting it yourself.",
        followUpOnWeak: "If you rewrite their work at midnight, neither you nor they grow.",
        sims: {
          confident: "I replace midnight rewrites with clear upfront examples, a quick 30-percent alignment check, and constructive comments so they fix gaps themselves—accepting an 80-percent different style if the outcome hits the bar.",
          mumble: "Um it is honestly faster to just fix it myself than explain again...",
          wrong: "Juniors are too slow, so checking every line and redoing it myself is the only way to keep quality."
        }
      },
      {
        id: "c24",
        type: "COST VS QUALITY",
        prompt: "Leadership cuts your team's vendor/tool budget by 35% starting next month. How do you protect output?",
        cue: "Tests frugal resourcefulness.",
        keywords: ["audit", "unused", "consolidate", "negotiate", "open source", "roi", "automate", "protect"],
        wrongTraps: [{ pattern: /\b(impossible|output drops 35%|complain|quit)\b/i, reason: "Assuming output drops linearly with budget shows weak operational thinking." }],
        idealFramework: "Audit unused seats/overlapping tools (usually 20% waste) → renegotiate annual/tier pricing → keep core high-ROI tools.",
        followUpOnWeak: "Most teams waste 20%+ on unused software seats. Where do you cut first?",
        sims: {
          confident: "First I audit unused seats and overlapping subscriptions, which usually frees 15 to 20 percent immediately. Then I renegotiate our top two vendors or downgrade non-critical tiers while fully protecting core revenue-driving tools.",
          mumble: "Um if budget drops 35 percent then obviously our work quality will drop too...",
          wrong: "It is impossible—if leadership cuts budget by 35 percent, our output will simply drop by 35 percent."
        }
      },
      {
        id: "c25",
        type: "MARKET AWARENESS",
        prompt: "Pick any Indian product or app you used this week and tell me ONE thing you would fix to increase its revenue.",
        cue: "Tests sharp product & monetization instincts.",
        keywords: ["friction", "onboarding", "pricing", "retention", "upsell", "trust", "conversion", "habit"],
        wrongTraps: [{ pattern: /\b(make everything free|no idea|just put ads|completely free|rely on banner ads)\b/i, reason: "'Make it free and put ads' isn't a thoughtful product monetization strategy." }],
        idealFramework: "Name specific app → spot concrete drop-off or missing paid trigger → propose clean monetization fix.",
        followUpOnWeak: "Go deeper than 'improve UI' or 'add ads'—what increases willingness to pay?",
        sims: {
          confident: "In many Indian fitness apps, the meal logger fails on home-cooked regional portions and pushes an expensive annual coach upfront. Adding a 7-day ₹99 trial for automated photo macro-tracking would convert hesitant users much faster.",
          mumble: "Um maybe add more banner ads and make UI look cleaner...",
          wrong: "They should just make everything completely free and rely on banner ads for money."
        }
      },
      {
        id: "c26",
        type: "CRISIS COMMUNICATION",
        prompt: "A billing glitch double-charged 500 paying customers on a Sunday morning. What goes into your first customer update?",
        cue: "Tests transparency, speed, and ownership.",
        keywords: ["acknowledge", "apology", "refund", "timeline", "no action", "fixed", "support", "transparent"],
        wrongTraps: [{ pattern: /\b(wait till monday|blame bank|hide unless asked|wait until monday|blame the payment gateway)\b/i, reason: "Waiting until Monday or hiding billing errors triggers chargebacks and social outrage." }],
        idealFramework: "Send proactive email/SMS within 1 hour → clear apology + no action needed + automatic refund ETA (e.g. 24–48 hrs).",
        followUpOnWeak: "Don't wait for 500 angry tweets on Monday. What exact reassurance do users need right away?",
        sims: {
          confident: "Within an hour we proactively email all 500 affected users: plain apology without blaming third parties, confirmation that the bug is stopped, assurance they need to take zero action, and exact auto-refund timeline.",
          mumble: "Um wait until Monday morning when finance team opens, reply only if someone complains...",
          wrong: "Wait until Monday to investigate, and blame the payment gateway bank if anyone complains."
        }
      },
      {
        id: "c27",
        type: "EXECUTION DISCIPLINE",
        prompt: "How do you run a 30-minute meeting so it actually produces decisions instead of another follow-up meeting?",
        cue: "Checks operational clarity.",
        keywords: ["agenda", "pre-read", "owner", "deadline", "decision", "notes", "action", "invite"],
        wrongTraps: [{ pattern: /\b(invite everyone|talk freely|no agenda)\b/i, reason: "Agenda-less meetings waste hours across teams." }],
        idealFramework: "1-line decision goal + pre-read before call → only decision-makers invited → close last 5 mins with Owner + Deadline.",
        followUpOnWeak: "No owner and no date means nothing ships.",
        sims: {
          confident: "I send a 3-bullet pre-read and single decision goal 2 hours ahead, invite only essential owners, spend 20 minutes debating options, and lock the final 5 minutes strictly to writing Action, Owner, and Deadline.",
          mumble: "Um invite the whole team and discuss ideas openly until time finishes...",
          wrong: "I invite everyone on the floor without an agenda so nobody feels left out, then schedule a follow-up."
        }
      },
      {
        id: "c28",
        type: "RETENTION & LOYALTY",
        prompt: "Why do good employees usually quit great companies—and what keeps you motivated beyond pay?",
        cue: "Tests career maturity and alignment.",
        keywords: ["growth", "autonomy", "impact", "manager", "learning", "trust", "clarity", "recognition"],
        wrongTraps: [{ pattern: /\b(only money|nothing else|free snacks)\b/i, reason: "Reducing motivation solely to snacks or paychecks misses growth drivers." }],
        idealFramework: "Lack of growth/ownership or poor management drives churn → stayed motivated by hard problems, fast feedback, and visible impact.",
        followUpOnWeak: "Pay gets people in the door; what keeps top performers energized in Month 10?",
        sims: {
          confident: "Top performers usually leave stalled learning, unclear goals, or micromanagement. Beyond fair pay, I thrive when trusted with real ownership, steep learning curves, and direct sightline to customer impact.",
          mumble: "Um mostly money and maybe office perks like snacks and outings...",
          wrong: "Only money matters; nothing else keeps anyone motivated at work."
        }
      },
      {
        id: "c29",
        type: "COMPENSATION & VALUE",
        prompt: "If you join at your expected salary, how quickly will your work pay back 3x that cost to the business?",
        cue: "Executive mindset test: seeing yourself as an ROI investment, not a cost.",
        keywords: ["roi", "revenue", "efficiency", "save", "automate", "conversion", "quarter", "90 days", "deliver"],
        wrongTraps: [{ pattern: /\b(market rate|my expenses|just doing tasks|rent and expenses are high)\b/i, reason: "Justifying salary by living expenses instead of business value misses executive expectations." }],
        idealFramework: "Connect role levers directly to revenue lift, churn reduction, or hours saved within 1–2 quarters.",
        followUpOnWeak: "Think like the CFO signing your offer—where does the 3x return come from?",
        sims: {
          confident: "Within two quarters, focusing on onboarding conversion and workflow automation—even a 5 percent lift in retained accounts or 10 hours saved weekly across the team easily returns more than 3x my annual compensation.",
          mumble: "Um because that is the market rate for my degree and my living expenses...",
          wrong: "My rent and expenses are high in this city, and I will complete every task assigned to me."
        }
      },
      {
        id: "c30",
        type: "REVERSE QUESTION",
        prompt: "Final question: You have 60 seconds to ask ME one sharp question about this role. What do you ask?",
        cue: "Weak candidates ask about leave/cab; strong candidates ask about 90-day success & bottlenecks.",
        keywords: ["90 days", "success", "bottleneck", "challenge", "team", "priority", "goal", "metric"],
        wrongTraps: [{ pattern: /\b(no questions|how many leaves|lunch free|cab facility|salary hike)\b/i, reason: "Asking zero questions or only asking about perks wastes your strongest impression moment." }],
        idealFramework: "Ask about the #1 bottleneck in the first 90 days or what separates a top 10% performer in this seat.",
        followUpOnWeak: "Never say 'I have no questions.' Ask something that proves you're already thinking about impact.",
        sims: {
          confident: "What is the single biggest bottleneck you want the person in this seat to solve in the first 90 days—and what separates a good hire from an exceptional one after six months?",
          mumble: "Um no questions sir, everything is clear, maybe when is appraisal cycle...",
          wrong: "No questions from my side, just wanted to ask how many casual leaves and free lunch perks you offer."
        }
      }
    ]
  },
  {
    id: "ias",
    name: "IAS / IPS / State PSC Board",
    tag: "5-Member UPSC / IPS / WBCS Panel",
    icon: "🏛",
    interviewerName: "5-Member UPSC Board",
    avatar: "CV",
    interviewerTitle: "Chaired by Chairman Verma + 4 Specialist Members",
    isBoardPanel: true,
    panelMembers: [
      {
        id: "nair",
        name: "Prof. K. Nair",
        role: "Constitutional Law & Facts",
        seatLabel: "FAR LEFT",
        pan: -0.82,
        voicePitch: 1.0,
        faceProfile: { skin: "#b97f57", skinShadow: "#99613c", suit: "#334155", shirt: "#e2e8f0", tie: "#0ea5e9", glasses: true, gender: "male", beard: true }
      },
      {
        id: "rao",
        name: "Dr. Ananya Rao",
        role: "Economy & Tech Policy",
        seatLabel: "LEFT",
        pan: -0.44,
        voicePitch: 1.12,
        faceProfile: { skin: "#d69a74", skinShadow: "#b77b55", suit: "#312e81", shirt: "#f8fafc", tie: "#ec4899", glasses: false, gender: "female", bindi: true }
      },
      {
        id: "verma",
        name: "Chairman Verma",
        role: "Panel Head • Board Chair",
        seatLabel: "CENTER",
        pan: 0,
        voicePitch: 0.92,
        faceProfile: { skin: "#cfa07a", skinShadow: "#b07f59", suit: "#1e293b", shirt: "#f8fafc", tie: "#6366f1", glasses: true, gender: "male", silverHair: true, beard: false }
      },
      {
        id: "rathore",
        name: "IPS Rathore",
        role: "Law, Order & Crisis",
        seatLabel: "RIGHT",
        pan: 0.44,
        voicePitch: 0.85,
        faceProfile: { skin: "#c88d64", skinShadow: "#a76d47", suit: "#14532d", shirt: "#f1f5f9", tie: "#ca8a04", glasses: false, gender: "male", beard: true, silverHair: true }
      },
      {
        id: "chatterjee",
        name: "Mrs. Chatterjee",
        role: "Social Justice & Welfare",
        seatLabel: "FAR RIGHT",
        pan: 0.82,
        voicePitch: 1.08,
        faceProfile: { skin: "#deab84", skinShadow: "#be8a63", suit: "#4c1d95", shirt: "#f8fafc", tie: "#a855f7", glasses: true, gender: "female", bindi: true, silverHair: true }
      }
    ],
    description:
      "Full 5-member UPSC/IPS boardroom simulation: each member observes your live reaction and cross-questions from their specialty.",
    rules: [
      "5 board members react live to your voice, tone & composure",
      "Bluffing wrong constitutional/policy facts cuts heavy points",
      "Saying 'I don't know, Sir/Ma'am' politely beats guessing wrongly"
    ],
    questions: [
      {
        id: "i1",
        memberId: "verma",
        type: "ADMINISTRATIVE ETHICS",
        prompt: "As District Magistrate, a powerful local MLA pressures you to release relief funds to his supporters ahead of verified flood victims. What do you do?",
        cue: "Tests spine, rule of law, and tactful political communication.",
        keywords: ["rule", "law", "criteria", "transparent", "audit", "priority", "vulnerable", "polite", "record", "written"],
        wrongTraps: [{ pattern: /\b(adjust|compromise|give half|release half|obey mla|delay everyone|fight publicly)\b/i, reason: "Bending statutory relief criteria violates civil service ethics." }],
        idealFramework: "Politely uphold objective vulnerability criteria → document on file → transparent public portal distribution.",
        followUpOnWeak: "The MLA can threaten your transfer. How do you protect yourself procedurally without hurting victims?",
        sims: {
          confident: "Sir, relief funds follow strict vulnerability criteria and audit rules. I will politely explain to the MLA that verified critical families come first, publish sanctions transparently on the district portal, and invite genuine missed names for verification.",
          mumble: "Um sir MLA is powerful, maybe we can adjust a little bit or delay file...",
          wrong: "To avoid transfer trouble, I will release half the funds to his list quietly and adjust later."
        }
      },
      {
        id: "i2",
        memberId: "nair",
        type: "ANTI-BLUFF CONSTITUTIONAL CHECK",
        prompt: "Which Constitutional Amendment added 'Socialist' and 'Secular' to the Preamble, and is the Preamble amendable under Article 368? Don't guess if unsure.",
        cue: "Tests factual precision AND whether you bluff when uncertain.",
        keywords: ["42nd", "forty-second", "1976", "kesavananda", "basic structure", "amendable", "don't know", "not sure", "verify"],
        wrongTraps: [{ pattern: /\b(44th|24th|1978|1950|cannot be amended|not amendable)\b/i, reason: "Factual error! It was the 42nd Amendment (1976), and Kesavananda Bharati (1973) held it amendable subject to Basic Structure." }],
        idealFramework: "42nd Amendment (1976); Yes, amendable (Kesavananda Bharati 1973) without altering Basic Structure — OR decline to guess.",
        followUpOnWeak: "A civil servant who bluffs facts causes policy disasters. Never guess under oath.",
        sims: {
          confident: "Sir, they were added by the 42nd Constitutional Amendment Act in 1976. Yes, as held in Kesavananda Bharati (1973), the Preamble can be amended under Article 368 provided the Basic Structure is not altered.",
          mumble: "Um I think maybe 44th or 42nd something, like 1978 maybe, actually guessing sir...",
          wrong: "Sir, it was added by the 44th Amendment in 1978, and the Supreme Court ruled the Preamble can never be amended."
        }
      },
      {
        id: "i3",
        memberId: "rao",
        type: "POLICY & BALANCED JUDGMENT",
        prompt: "Should India restrict AI automation to protect entry-level jobs, or accelerate AI adoption for global competitiveness?",
        cue: "Board penalizes extreme 'ban everything' or 'ignore job loss' answers.",
        keywords: ["balance", "reskill", "regulate", "innovation", "safety", "productivity", "transition", "msme", "governance"],
        wrongTraps: [{ pattern: /\b(ban all ai|ban ai completely|ban ai tools|destroys employment|fire everyone|who cares about jobs)\b/i, reason: "Extreme one-sided position lacks administrative nuance." }],
        idealFramework: "Reject false binary → adopt AI in governance/MSMEs + pair with large-scale reskilling & guardrails.",
        followUpOnWeak: "Sounds one-sided. What happens to 5 million Tier-2 graduates during transition?",
        sims: {
          confident: "Ma'am, it is not an either-or choice. Banning AI would hurt global competitiveness, while unguided disruption risks displacement. The balanced path is adopting AI for public delivery and MSMEs while scaling reskilling and ethical guardrails.",
          mumble: "Uh AI is scary, maybe government should ban it or let companies decide...",
          wrong: "The government should ban all AI tools immediately in India because technology only destroys employment."
        }
      },
      {
        id: "i4",
        memberId: "rathore",
        type: "IPS / DM CRISIS TRIAGE",
        prompt: "A bridge collapses during monsoon cutting off 12 villages, while a rumor sparks communal tension in town HQ. Where do you go first?",
        cue: "Tests crisis delegation and simultaneous command.",
        keywords: ["delegate", "ndrf", "sdrf", "police", "sp", "communication", "rumor", "rescue", "control room", "simultaneous"],
        wrongTraps: [{ pattern: /\b(go alone|ignore rumor|ignore bridge|wait for state order|wait for written instructions)\b/i, reason: "Failing to delegate simultaneous rescue and law-and-order risks lives." }],
        idealFramework: "Activate Control Room → coordinate SP for town peace & rumor control + dispatch SDRF/ADM to rescue simultaneously.",
        followUpOnWeak: "You cannot be in two places at once. How do you command both fronts?",
        sims: {
          confident: "Sir, I activate the District Control Room immediately and split command: with the SP I deploy patrolling, peace committees, and verified updates to crush the rumor, while rushing SDRF and ADM to the bridge and joining the highest-risk site.",
          mumble: "Um maybe go bridge first and tell someone later about town...",
          wrong: "I will wait for written instructions from the state capital before moving any police or rescue force."
        }
      },
      {
        id: "i5",
        memberId: "chatterjee",
        type: "INTEGRITY & SELF-AWARENESS",
        prompt: "If an honest junior officer makes a bona fide procedural mistake causing public backlash, would you suspend him to calm the crowd?",
        cue: "Tests moral courage vs. populist scapegoating.",
        keywords: ["inquiry", "natural justice", "intent", "fair", "correct", "accountability", "evidence", "protect", "fact"],
        wrongTraps: [{ pattern: /\b(suspend immediately|immediately suspend|sacrifice him|blame junior|please the crowd)\b/i, reason: "Scapegoating an honest officer destroys administrative morale." }],
        idealFramework: "Uphold natural justice → fast fact-finding inquiry → fix public grievance while separating bona fide error from corruption.",
        followUpOnWeak: "If you sacrifice honest juniors for headlines, who will take bold decisions in your district?",
        sims: {
          confident: "No, Ma'am. Suspending an honest officer just to pacify a crowd violates natural justice and kills initiative. I would order a fast fact-finding inquiry, fix the public grievance immediately, and protect bona fide intent.",
          mumble: "Uh maybe suspend temporarily so people go home, then see later...",
          wrong: "Yes, I will immediately suspend the junior officer on camera to save the department's image."
        }
      },
      {
        id: "i6",
        memberId: "verma",
        type: "WHISTLEBLOWER / CORRUPTION",
        prompt: "You uncover inflated billing in a flagship scheme signed off by your own immediate boss, the District Collector. What is your move?",
        cue: "Tests courage, procedural propriety, and documentation.",
        keywords: ["audit", "evidence", "record", "written", "discuss", "vigilance", "protocol", "senior", "fact"],
        wrongTraps: [{ pattern: /\b(sign quietly|leak to media|destroy file|blackmail|sign it quietly|leak the file)\b/i, reason: "Complicity or unauthorized media leaks violate service conduct rules." }],
        idealFramework: "Verify audit facts quietly → place written note on file / raise respectfully with senior → escalate via official Vigilance/Secretary channel if unresolved.",
        followUpOnWeak: "Don't leak to WhatsApp—what is the proper statutory escalation channel?",
        sims: {
          confident: "Sir, I first verify every voucher objectively without jumping to conclusions. I record my factual audit objections in writing on file, brief the Collector respectfully in case it was an oversight, and escalate through proper Secretariat or Vigilance channels if irregularity persists.",
          mumble: "Um boss signed it so maybe sign quietly or send photo to a journalist...",
          wrong: "I will sign it quietly to protect my ACR, or leak the file anonymously to local TV media."
        }
      },
      {
        id: "i7",
        memberId: "nair",
        type: "CONSTITUTIONAL PRECISION",
        prompt: "Explain the core difference between Fundamental Rights (Part III) and Directive Principles (Part IV), and which prevails if they conflict.",
        cue: "Checks constitutional clarity without bluffing.",
        keywords: ["justiciable", "court", "enforceable", "governance", "harmony", "minerva", "balance", "32", "226"],
        wrongTraps: [{ pattern: /\b(dpsp enforceable in court|fundamental rights not justiciable|dpsp always above|override fundamental rights|equally enforceable)\b/i, reason: "Constitutional error! Fundamental Rights are justiciable (Art 32/226); DPSPs are non-justiciable guiding principles (Art 37)." }],
        idealFramework: "FR = justiciable individual rights (Art 32); DPSP = non-justiciable socio-economic goals (Art 37) → Harmonious construction (Minerva Mills 1980).",
        followUpOnWeak: "Cite the court principle balancing both Parts III and IV.",
        sims: {
          confident: "Sir, Fundamental Rights under Part III are justiciable and enforceable by courts under Articles 32 and 226, whereas DPSPs in Part IV are non-justiciable guiding duties for the State. In Minerva Mills (1980), the Supreme Court held both form a harmonious balance, with FRs generally prevailing unless protected under valid constitutional balance.",
          mumble: "Um both are basically citizen rights that courts can enforce anytime...",
          wrong: "Both Fundamental Rights and DPSPs are equally enforceable in High Court, and DPSPs always override Fundamental Rights."
        }
      },
      {
        id: "i8",
        memberId: "rao",
        type: "AGRARIAN & RURAL ECONOMY",
        prompt: "Farmers in your district face distress sales every harvest despite MSP announcements. As DM, what 3 practical local steps help them?",
        cue: "Looks for actionable district-level execution, not textbook essays.",
        keywords: ["storage", "warehouse", "fpo", "mandi", "e-nam", "cold", "procurement", "credit", "transport"],
        wrongTraps: [{ pattern: /\b(force buyers|ban private trade|give cash free|nothing dm can do|ban private grain traders|nothing can be done locally)\b/i, reason: "Ignoring market infrastructure like FPOs, storage, and procurement misses practical administration." }],
        idealFramework: "1. Expand procurement centers & e-NAM onboarding → 2. Strengthen FPOs for collective bargaining → 3. Pledge-loan / warehouse receipts to prevent panic selling.",
        followUpOnWeak: "Why do farmers sell cheap right after harvest? Usually urgent cash + zero storage.",
        sims: {
          confident: "Ma'am, distress selling stems from cash urgency and lack of storage. Locally, I would strengthen Farmer Producer Organizations (FPOs), link district warehouses to pledge-loan receipts so farmers don't sell in panic, and ensure timely e-NAM and procurement center operations.",
          mumble: "Um government should just increase MSP higher and higher every year...",
          wrong: "Nothing can be done locally; we should just ban private grain traders and arrest anyone buying below MSP."
        }
      },
      {
        id: "i9",
        memberId: "rathore",
        type: "IPS CROWD & PROTEST CONTROL",
        prompt: "A peaceful farmer/student protest outside the Collectorate suddenly turns violent with stone-pelting. As SP, what is your sequence of force?",
        cue: "IPS flagship question: proportionality, warning, minimum force.",
        keywords: ["dialogue", "warning", "loudspeaker", "water", "tear gas", "lathi", "minimum", "camera", "magistrate", "proportionate"],
        wrongTraps: [{ pattern: /\b(open fire immediately|shoot at sight|beat everyone|crush protest|immediate open firing)\b/i, reason: "Immediate lethal force violates CrPC/BNSS proportionality and human rights." }],
        idealFramework: "Isolate troublemakers + PA loudspeaker warning → non-lethal tiers (water cannon / tear gas) → Magistrate-ordered minimum proportionate force with video record.",
        followUpOnWeak: "Remember firing is the absolute last resort. State the graduated escalation ladder.",
        sims: {
          confident: "Sir, we follow strict graduated minimum force: isolate instigators via intelligence, issue clear loudspeaker dispersal warnings with executive magistrate presence, use non-lethal water cannons or tear gas if violence continues, and document every step on body/drone cameras.",
          mumble: "Um maybe order police to lathi charge immediately or fire in air fast...",
          wrong: "To restore fear fast, I will order immediate open firing on the front row without wasting time on warnings."
        }
      },
      {
        id: "i10",
        memberId: "chatterjee",
        type: "WOMEN'S SAFETY & WORKPLACE",
        prompt: "Female staff in your block office quietly report verbal harassment by an influential senior clerk, yet fear filing a formal complaint. Your step?",
        cue: "Tests POSH Act awareness, victim protection, and zero tolerance.",
        keywords: ["posh", "icc", "committee", "confidential", "protect", "retaliation", "inquiry", "safe", "support"],
        wrongTraps: [{ pattern: /\b(compromise|stay quiet|transfer woman|no written no action|transfer the women staff|without a public complaint)\b/i, reason: "Transferring the complainant or sweeping harassment under the rug violates POSH law." }],
        idealFramework: "Guarantee anti-retaliation safety → activate Internal Complaints Committee (POSH) → fair confidential inquiry & interim seat separation (move accused, not victim).",
        followUpOnWeak: "Never transfer the victim 'for safety'—who gets moved during inquiry?",
        sims: {
          confident: "Ma'am, I assure the staff of complete confidentiality and zero retaliation, convene the POSH Internal Complaints Committee immediately, and temporarily reassign the accused clerk—never the complainants—to a non-supervisory desk while the inquiry concludes fairly.",
          mumble: "Um maybe transfer the female staff to another safe office or tell clerk say sorry...",
          wrong: "Without a public complaint I can't help, so it's best to quietly transfer the women staff to another block."
        }
      },
      {
        id: "i11",
        memberId: "verma",
        type: "SERVICE MOTIVATION",
        prompt: "You left a well-paying private career (or top degree) for civil services. Isn't power and prestige the real attraction?",
        cue: "Chairman Verma tests honesty + grounded humility.",
        keywords: ["scale", "impact", "public", "meaningful", "respect", "responsibility", "grassroots", "purpose"],
        wrongTraps: [{ pattern: /\b(lal batti|power over people|easy life|command respect|job security)\b/i, reason: "Chasing VIP power/security raises red flags about authoritarian mindset." }],
        idealFramework: "Acknowledge social respect honestly without sounding power-hungry → anchor in scale of grassroots impact & public service responsibility.",
        followUpOnWeak: "Careful—don't sound fake-saintly, and don't sound power-obsessed.",
        sims: {
          confident: "Sir, I respect the dignity and trust citizens place in the service, which is a huge responsibility rather than personal power. Coming from a private role, I saw that public administration offers unmatched scale to solve systemic healthcare and education gaps directly.",
          mumble: "Um honestly IAS has huge power, status and job security...",
          wrong: "Yes Sir, the main attraction is unmatched authority, VIP status, and lifetime job security."
        }
      },
      {
        id: "i12",
        memberId: "nair",
        type: "ANTI-BLUFF FEDERALISM",
        prompt: "Under which Schedule of the Constitution are the Union, State, and Concurrent Lists placed, and where does 'Public Order & Police' fall?",
        cue: "Exact constitutional fact check (7th Schedule; State List!).",
        keywords: ["7th", "seventh", "state list", "concurrent", "union", "police", "don't know", "not sure"],
        wrongTraps: [{ pattern: /\b(8th|9th|10th|union list|concurrent list for police)\b/i, reason: "Factual error! Distribution of powers is in the 7th Schedule, and Police & Public Order are in the State List." }],
        idealFramework: "7th Schedule (Art 246); Police & Public Order belong to the State List (Entries 1 & 2) — OR admit uncertainty cleanly.",
        followUpOnWeak: "Verify your Schedules carefully—7th is division of powers, 8th is languages.",
        sims: {
          confident: "Sir, legislative powers are divided under the 7th Schedule. Police and Public Order fall under the State List, while subjects like education and forests sit in the Concurrent List.",
          mumble: "Um I think 8th Schedule or maybe Concurrent List for police...",
          wrong: "Sir, it is in the 8th Schedule, and Police comes under the Union List controlled directly from Delhi."
        }
      },
      {
        id: "i13",
        memberId: "rao",
        type: "GREEN TRANSITION VS COAL",
        prompt: "India needs clean energy for climate goals, yet coal regions employ lakhs of families. How do you balance both?",
        cue: "Tests 'Just Transition' economic policy thinking.",
        keywords: ["just transition", "solar", "reskill", "livelihood", "phased", "battery", "grid", "diversify", "local"],
        wrongTraps: [{ pattern: /\b(shut all coal tomorrow|ignore climate|burn forever)\b/i, reason: "Abrupt coal shutdown causes mass unemployment; ignoring transition hurts climate & competitiveness." }],
        idealFramework: "Phased transition + grid storage → invest Green Jobs & MSME diversification directly inside coal-belt districts ('Just Transition').",
        followUpOnWeak: "What happens to a coal miner's family in Jharkhand or West Bengal when a mine closes?",
        sims: {
          confident: "Ma'am, India needs a 'Just Transition'—scaling solar and grid storage rapidly while keeping coal as phased baseload, and investing clean-manufacturing, solar-park jobs, and reskilling funds directly in coal-dependent districts.",
          mumble: "Um shut down all coal plants immediately so pollution stops...",
          wrong: "Shut down every coal mine within one year regardless of jobs, or ignore climate targets completely."
        }
      },
      {
        id: "i14",
        memberId: "rathore",
        type: "CYBERCRIME & DIGITAL ARREST",
        prompt: "Elderly citizens in your city are losing life savings to 'digital arrest' and UPI scams. As SP/DM, how do you curb this fast?",
        cue: "Modern Indian IPS/administrative priority.",
        keywords: ["1930", "freeze", "golden hour", "awareness", "bank", "cyber", "trace", "senior", "camp"],
        wrongTraps: [{ pattern: /\b(victim's fault|ban upi|ignore small amount|impossible to trace)\b/i, reason: "Blaming elderly victims or giving up ignores golden-hour fund-freezing tools." }],
        idealFramework: "Golden-hour 1930 helpline + instant bank lien-freezing → joint bank-police rapid desk → targeted senior-citizen & RWAs awareness.",
        followUpOnWeak: "What is the national cyber fraud helpline number and why do the first 2 hours matter?",
        sims: {
          confident: "Sir, speed in the golden hour is decisive. I would strengthen the 1930 cyber-helpline desk with nodal bank officers to freeze mule accounts immediately, track SIM/KYC gangs, and run practical scam drills across senior-citizen associations.",
          mumble: "Um tell old people don't use smartphones or banks...",
          wrong: "It is impossible to trace online scams; elderly people shouldn't use UPI at all."
        }
      },
      {
        id: "i15",
        memberId: "chatterjee",
        type: "NUTRITION & ANGANWADI",
        prompt: "Stunting and anemia among mothers and children remain high in your district despite ration schemes. Why, and how do you fix the last mile?",
        cue: "Tests grassroots empathy + convergence of ICDS, health, and sanitation.",
        keywords: ["anganwadi", "ifa", "sanitation", "convergence", "asha", "diet", "tracking", "millets", "clean water"],
        wrongTraps: [{ pattern: /\b(people are lazy|just give pills|not admin issue|negligent about their own children)\b/i, reason: "Reductionist or blaming poor families misses sanitation, diet diversity, and delivery gaps." }],
        idealFramework: "Calories ≠ nutrition: converge Anganwadi + ASHA + Jal Jeevan Mission (clean water cuts diarrhea) + local millet/egg/protein variety + iron tracking.",
        followUpOnWeak: "Giving free rice alone doesn't fix anemia or diarrhea. What 3 departments must work together?",
        sims: {
          confident: "Ma'am, hunger isn't just lack of calories—recurrent infections from unsafe water and monotonous diets cause stunting. I would drive convergence between Anganwadi, ASHA workers, and sanitation/water teams alongside locally sourced protein and IFA tracking.",
          mumble: "Um we already give free rice so maybe families don't cook properly...",
          wrong: "The government already supplies free rice; families are simply negligent about their own children."
        }
      },
      {
        id: "i16",
        memberId: "verma",
        type: "CONFLICT OF INTEREST",
        prompt: "Your brother-in-law bids for a district road tender that your office evaluates. He is genuinely the lowest bidder. What do you do?",
        cue: "Classic UPSC ethics test: avoiding even the *appearance* of bias.",
        keywords: ["recuse", "conflict", "declare", "written", "committee", "transparent", "senior", "ethics"],
        wrongTraps: [{ pattern: /\b(approve since lowest|keep quiet|tell him bid lower|approve the tender silently)\b/i, reason: "Evaluating a relative's bid—even if lowest—violates natural justice ('nemo judex in causa sua')." }],
        idealFramework: "Declare conflict of interest immediately in writing → recuse yourself completely → let independent committee/senior authority evaluate.",
        followUpOnWeak: "Even if he is genuinely cheapest, why must you step away completely?",
        sims: {
          confident: "Sir, even if his bid is genuinely lowest, justice must also be seen to be done. I will immediately declare the relationship in writing, recuse myself from the tender committee, and request my superior to assign independent evaluation.",
          mumble: "Um if his price is lowest on paper, why not approve cleanly...",
          wrong: "Since he is genuinely the lowest bidder, I will approve the tender silently to save government money."
        }
      },
      {
        id: "i17",
        memberId: "nair",
        type: "JUDICIAL REVIEW & ORDINANCE",
        prompt: "Why does the Constitution limit the President/Governor's Ordinance power (Art 123 / 213), and what did the Supreme Court rule on repeated re-promulgation?",
        cue: "Checks D.C. Wadhwa / Krishna Kumar Singh constitutional awareness.",
        keywords: ["temporary", "emergency", "recess", "wadhwa", "fraud", "6 weeks", "legislature", "parliament"],
        wrongTraps: [{ pattern: /\b(permanent law|unlimited re-promulgation|no court review|reissued indefinitely|without parliament's approval)\b/i, reason: "Repeated re-promulgation without legislative scrutiny was struck down as a 'fraud on the Constitution' (D.C. Wadhwa 1987)." }],
        idealFramework: "Emergency stopgap only when House isn't in session (expires 6 weeks after reassembly); re-promulgation without tabling is unconstitutional (D.C. Wadhwa).",
        followUpOnWeak: "Remember ordinances cannot bypass Parliament indefinitely.",
        sims: {
          confident: "Sir, ordinances under Articles 123 and 213 are temporary emergency measures when legislatures are not in session, lapsing six weeks after reassembly. In D.C. Wadhwa (1987) and Krishna Kumar Singh (2017), the Supreme Court held repeated re-promulgation without legislative placement is a fraud on the Constitution.",
          mumble: "Um ordinances are permanent laws President can reissue forever...",
          wrong: "Ordinances act as permanent laws and can be reissued indefinitely by the executive without Parliament's approval."
        }
      },
      {
        id: "i18",
        memberId: "rao",
        type: "URBANIZATION & TRAFFIC",
        prompt: "Every Indian Tier-2 city is choking with traffic and monsoon flooding. What two low-cost policy fixes work faster than building flyovers?",
        cue: "Tests urban planning sense vs. endless concrete flyovers.",
        keywords: ["public transport", "bus", "drainage", "wetland", "footpath", "encroachment", "last mile", "zoning"],
        wrongTraps: [{ pattern: /\b(build more flyovers|ban cars|demolish everything|build flyovers at every|concrete over roadside drains)\b/i, reason: "Induced demand shows more flyovers alone just move bottlenecks down the road." }],
        idealFramework: "1. Dedicated bus lanes + last-mile e-rickshaw integration (moves 10x people) | 2. Desilt stormwater drains + protect urban lakes/sponge zones.",
        followUpOnWeak: "Flyovers just shift jams 1 km ahead. What moves people & drains water?",
        sims: {
          confident: "Ma'am, flyovers shift bottlenecks rather than solving them. Faster, cheaper wins are dedicated city-bus corridors with integrated last-mile feeder autos, and protecting natural urban wetlands alongside pre-monsoon stormwater desilting.",
          mumble: "Um build ten more flyovers and widen every road...",
          wrong: "Build flyovers at every crossing and concrete over roadside drains to widen car lanes."
        }
      },
      {
        id: "i19",
        memberId: "rathore",
        type: "POLICE REFORMS & TRUST",
        prompt: "Ordinary citizens often hesitate to walk into a police station to file an FIR. As SP, how do you change station culture?",
        cue: "Tests citizen-friendly policing & Prakash Singh reform spirit.",
        keywords: ["zero fir", "cctv", "reception", "e-fir", "surprise", "accountability", "helpline", "dignity", "train"],
        wrongTraps: [{ pattern: /\b(only serious crime|turn away minor|fear is good|without registering firs)\b/i, reason: "Refusing FIR registration ('burking') hides crime and destroys public trust." }],
        idealFramework: "Enforce mandatory FIR/Zero-FIR + functional reception desk with women constables + active CCTV + surprise mystery checks.",
        followUpOnWeak: "How do you stop 'burking' (refusing FIRs to fake low crime stats)?",
        sims: {
          confident: "Sir, I would eliminate 'burking' by rewarding honest registration over artificially low stats, staff friendly station reception desks with functional CCTV, promote e-FIR/Zero-FIR access, and run unannounced citizen-feedback audits.",
          mumble: "Um police must look tough so criminals stay scared...",
          wrong: "Filter out minor complaints informally without registering FIRs so district crime numbers stay low."
        }
      },
      {
        id: "i20",
        memberId: "chatterjee",
        type: "TRIBAL / MARGINALIZED RIGHTS",
        prompt: "A highway expansion passes near a tribal settlement under Fifth Schedule / PESA. How do you prevent alienation while keeping development on track?",
        cue: "Tests Gram Sabha consent, PESA, and fair rehabilitation.",
        keywords: ["gram sabha", "pesa", "consent", "rehabilitation", "livelihood", "transparent", "compensation", "dialogue"],
        wrongTraps: [{ pattern: /\b(evict forcefully|ignore gram sabha|national interest overrides law|forcefully evict|overrides gram sabha)\b/i, reason: "Bypassing statutory Gram Sabha consultation under PESA violates constitutional safeguards." }],
        idealFramework: "Honest Gram Sabha dialogue in local language → fair LARR compensation + land/skill rehabilitation BEFORE displacement → community benefit sharing.",
        followUpOnWeak: "Development without dignity creates long-term unrest. What local body must be consulted?",
        sims: {
          confident: "Ma'am, under PESA and Fifth Schedule norms, genuine Gram Sabha consultation in the community's own language is non-negotiable. Before breaking ground, we must guarantee transparent LARR compensation, livelihood transition, and local infrastructure benefits.",
          mumble: "Um just pay some cash and clear area fast for highway...",
          wrong: "Forcefully evict the settlement immediately because highway construction overrides Gram Sabha consent."
        }
      },
      {
        id: "i21",
        memberId: "verma",
        type: "SOCIAL MEDIA & GOVERNANCE",
        prompt: "A doctored video showing you allegedly shouting at a citizen goes viral on X/WhatsApp while you are in a field inspection. What is your move?",
        cue: "Tests calm digital-era leadership.",
        keywords: ["verify", "official", "fact", "full video", "calm", "clarify", "bodycam", "legal", "dignity"],
        wrongTraps: [{ pattern: /\b(fight in comments|arrest uploader without check|delete account|panic|arrest anyone forwarding|argument in the comments)\b/i, reason: "Emotional online arguments escalate rumors." }],
        idealFramework: "Stay calm → release verified context/full unedited clip via District PRO handle → avoid personal Twitter wars; take legal defamation/IT action only if malicious.",
        followUpOnWeak: "How do you counter misinformation fast without looking defensive?",
        sims: {
          confident: "Sir, I stay calm and avoid arguing in comment sections. Through the official District PRO channel, we release a crisp factual clarification—and full unedited inspection footage if available—within two hours while continuing field work.",
          mumble: "Um reply angrily on social media or arrest whoever shared it immediately...",
          wrong: "Get into an immediate argument in the comments and arrest anyone forwarding the clip without verification."
        }
      },
      {
        id: "i22",
        memberId: "nair",
        type: "ANTI-BLUFF PARLIAMENTARY RULE",
        prompt: "What is the key difference between a Money Bill (Art 110) and a Financial Bill, and whose decision is final on whether a Bill is a Money Bill?",
        cue: "Tests Speaker's certification & Rajya Sabha role.",
        keywords: ["speaker", "lok sabha", "rajya sabha", "14 days", "final", "110", "117", "don't know"],
        wrongTraps: [{ pattern: /\b(president decides|rajya sabha can reject|vice president decides)\b/i, reason: "Error! Lok Sabha Speaker certifies a Money Bill (Art 110(3)), and Rajya Sabha can only recommend changes within 14 days." }],
        idealFramework: "Art 110 Money Bill deals exclusively with specified tax/consolidated fund matters → Lok Sabha Speaker's certification is final → Rajya Sabha can hold max 14 days.",
        followUpOnWeak: "Remember who certifies it—the Lok Sabha Speaker, not the President.",
        sims: {
          confident: "Sir, every Money Bill under Article 110 is a Financial Bill dealing exclusively with taxation, borrowing, or the Consolidated Fund, where the Lok Sabha Speaker's certification is final and the Rajya Sabha can only suggest amendments within 14 days.",
          mumble: "Um maybe President decides and Rajya Sabha can reject it anytime...",
          wrong: "The Vice President decides whether a bill is a Money Bill, and the Rajya Sabha has equal power to reject it."
        }
      },
      {
        id: "i23",
        memberId: "rao",
        type: "HEALTHCARE ACCESS",
        prompt: "Your district's Primary Health Centres (PHCs) have buildings, yet villagers still crowd private quacks. Why, and how do you fix PHC trust?",
        cue: "Looks for last-mile human & diagnostic realities.",
        keywords: ["doctor", "attendance", "medicine", "diagnostic", "timing", "telemedicine", "respect", "trust"],
        wrongTraps: [{ pattern: /\b(villagers ignorant|arrest all villagers|close phc|simply ignorant|prefer local quacks)\b/i, reason: "Blaming villagers ignores doctor absenteeism, drug stockouts, and inconvenient timings." }],
        idealFramework: "Fix doctor attendance & evening OPD hours (suited to daily wage workers) → ensure zero stockout of essential drugs + basic lab tests + respectful behavior.",
        followUpOnWeak: "A daily-wage worker loses a day's pay visiting a 10 AM–2 PM clinic that has no medicines.",
        sims: {
          confident: "Ma'am, villagers choose quacks because PHCs often suffer doctor absenteeism, drug stockouts, or timings that clash with daily wages. Ensuring biometric attendance, zero-stockout essential medicines, basic diagnostics, and evening OPD hours restores trust rapidly.",
          mumble: "Um villagers are superstitious and don't understand modern clinics...",
          wrong: "Villagers are simply ignorant; we cannot help them if they prefer local quacks over empty PHC buildings."
        }
      },
      {
        id: "i24",
        memberId: "rathore",
        type: "BORDER / SMUGGLING / NARCOTICS",
        prompt: "Youth drug abuse is rising silently in a border/urban district. As SP, policing alone fails—what multi-pronged plan do you run?",
        cue: "IPS holistic strategy: supply choke + demand reduction.",
        keywords: ["supply", "kingpin", "ndps", "rehab", "counseling", "school", "parent", "sports", "intelligence"],
        wrongTraps: [{ pattern: /\b(jail all students|only arrest addicts|nothing police can do|straight into criminal jail|without rehabilitation)\b/i, reason: "Treating addicted youth purely as hardcore criminals fails; target kingpins + rehab victims." }],
        idealFramework: "Choke supply chains (NDPS action against kingpins/financial assets) + treat youth users as victims via de-addiction, school-parent outreach & sports.",
        followUpOnWeak: "Separate the trafficker from the young victim.",
        sims: {
          confident: "Sir, we attack both supply and demand: targeted NDPS raids and asset seizure against major traffickers, paired with treating addicted youth compassionately via de-addiction centers, anonymous helplines, and school-parent sports programs.",
          mumble: "Um arrest every student caught using drugs and put them in jail...",
          wrong: "Put every addicted teenager straight into criminal jail for ten years without rehabilitation."
        }
      },
      {
        id: "i25",
        memberId: "chatterjee",
        type: "EDUCATION & SKILL GAP",
        prompt: "Many graduates hold degrees yet remain unemployable. What change would you pilot in district colleges?",
        cue: "Tests practical skill-education bridge.",
        keywords: ["apprenticeship", "internship", "industry", "communication", "digital", "iti", "local", "practical"],
        wrongTraps: [{ pattern: /\b(stop college admissions|degrees useless|government jobs for all|permanent government clerk jobs|degrees are useless)\b/i, reason: "Promising government jobs to every graduate is fiscally impossible." }],
        idealFramework: "Link final-year colleges & ITIs with local MSMEs/hospitals/agri-tech for mandatory 3-month apprenticeships + spoken communication & digital skills.",
        followUpOnWeak: "How do local district industries participate?",
        sims: {
          confident: "Ma'am, I would bridge local colleges and ITIs with regional MSMEs, healthcare labs, and logistics hubs for credit-linked 3-month internships alongside practical communication and digital-tool modules.",
          mumble: "Um government should create lakhs more clerk jobs for every graduate...",
          wrong: "Degrees are useless; government should simply guarantee permanent government clerk jobs to every graduate."
        }
      },
      {
        id: "i26",
        memberId: "verma",
        type: "SELF-CRITIQUE / DAF",
        prompt: "Be honest: what is one personal flaw or habit you still struggle with that could hurt you as an administrator—and how will you guard against it?",
        cue: "Tests deep self-honesty vs. rehearsed perfection.",
        keywords: ["delegate", "impatient", "perfection", "overthink", "trust", "checklist", "listen", "team"],
        wrongTraps: [{ pattern: /\b(no flaw|work too hard|too honest for service|no personal flaws|simply too honest)\b/i, reason: "Claiming zero flaws on a UPSC board shows lack of self-awareness." }],
        idealFramework: "Admit real human trait (e.g., wanting to control details / speaking too fast under stress) → how you'll rely on team delegation & calm checklists.",
        followUpOnWeak: "A District Magistrate leads hundreds of staff; self-awareness prevents blind spots.",
        sims: {
          confident: "Sir, I sometimes try to double-check every minor detail personally instead of trusting team pacing. Knowing a district requires managing dozens of departments simultaneously, I am practicing structured delegation with clear accountability checkpoints.",
          mumble: "Um Sir I don't think I have any flaw except maybe working too sincerely...",
          wrong: "Sir, honestly I have no personal flaws that could affect administration—I am simply too honest."
        }
      },
      {
        id: "i27",
        memberId: "nair",
        type: "DEMOCRACY & ELECTIONS",
        prompt: "Why did India adopt First-Past-the-Post (FPTP) instead of Proportional Representation for Lok Sabha elections? Give one pros and one cons.",
        cue: "Checks balanced constitutional reasoning.",
        keywords: ["simplicity", "stability", "literacy", "accountability", "constituency", "vote share", "majority", "representation"],
        wrongTraps: [{ pattern: /\b(fptp gives exact % seats|no drawbacks|india uses pr for lok sabha|uses proportional representation|zero drawbacks)\b/i, reason: "Factual error! FPTP favors simplicity/stability over exact proportional vote-to-seat parity." }],
        idealFramework: "Pro: simple for vast electorate + clear local MP accountability + stable majorities | Con: seat-share vs vote-share mismatch & minority-vote dilution.",
        followUpOnWeak: "Give both the strength and the distortion of FPTP cleanly.",
        sims: {
          confident: "Sir, FPTP was chosen for simplicity across a huge, diverse electorate and strong constituency-level accountability, often producing stable governments. Its key drawback is disproportionate outcomes where a party wins large majorities with under 40 percent vote share.",
          mumble: "Um Lok Sabha uses proportional representation just like Rajya Sabha...",
          wrong: "India uses Proportional Representation for Lok Sabha because FPTP has zero drawbacks."
        }
      },
      {
        id: "i28",
        memberId: "rao",
        type: "CLIMATE & DISASTER",
        prompt: "Heatwaves are turning lethal for outdoor workers every May. What practical Heat Action Plan steps save lives at low cost?",
        cue: "Tests proactive summer governance.",
        keywords: ["shift hours", "shade", "water", "ors", "alert", "hospital", "cool roof", "school", "morning"],
        wrongTraps: [{ pattern: /\b(give everyone ac|stay indoors month|can't stop sun|nothing can stop summer heatwaves|without wages)\b/i, reason: "Fatalism or unrealistic 'AC for all' ignores cheap, proven Heat Action Plans." }],
        idealFramework: "Reschedule MGNREGA/construction & school hours to early morning → shaded water/ORS kiosks at transit hubs → ward-level heatstroke alerts.",
        followUpOnWeak: "Think of street vendors, rickshaw pullers, and MGNREGA workers.",
        sims: {
          confident: "Ma'am, early-warning color alerts paired with shifting outdoor work and schools to 6–11 AM, setting up shaded drinking-water and ORS kiosks at bus stands, and equipping PHCs with dedicated ice-pack heatstroke corners save lives at minimal cost.",
          mumble: "Um heat is natural so people should stay inside AC rooms...",
          wrong: "Nothing can stop summer heatwaves; outdoor workers should simply stay home without wages for two months."
        }
      },
      {
        id: "i29",
        memberId: "rathore",
        type: "VIP PROTOCOL VS EMERGENCY",
        prompt: "You're managing VIP convoy security when an ambulance carrying a critical patient gets stuck at the blocked barricade. Your order?",
        cue: "Tests human life priority over blind VIP protocol.",
        keywords: ["ambulance", "life", "corridor", "clear", "pass", "human", "priority", "coordinate"],
        wrongTraps: [{ pattern: /\b(stop ambulance|vip first|protocol cannot break|let vip pass first|vip security protocol comes first|wait behind the barricade)\b/i, reason: "Putting VIP convenience above a dying patient violates humanity and modern police advisories." }],
        idealFramework: "Clear a safe green lane immediately to let the ambulance pass first without compromising VIP security perimeter.",
        followUpOnWeak: "Human life comes first—how do you pass the ambulance safely without breaking security?",
        sims: {
          confident: "Sir, saving a life takes absolute precedence. I immediately instruct the traffic unit to open a safe side-corridor to pass the ambulance ahead without halting security, and notify the VIP escort smoothly.",
          mumble: "Um VIP protocol is strict so ambulance might have to wait five minutes...",
          wrong: "VIP security protocol comes first; the ambulance must wait behind the barricade until the convoy passes."
        }
      },
      {
        id: "i30",
        memberId: "chatterjee",
        type: "LEGACY & VISION",
        prompt: "Ten years from now, how would ordinary citizens in your first district remember your tenure?",
        cue: "Strong grounded conclusion—accessibility and tangible dignity.",
        keywords: ["accessible", "fair", "listen", "system", "last mile", "dignity", "transparent", "trust"],
        wrongTraps: [{ pattern: /\b(feared my name|biggest bungalow|strict terror)\b/i, reason: "Wanting to be 'feared' misses the servant-leader ethos." }],
        idealFramework: "Remembered as fair, accessible, and someone who left behind transparent systems that kept helping the weakest citizen after transfer.",
        followUpOnWeak: "Focus on systems that outlast your transfer, not personal fame.",
        sims: {
          confident: "Ma'am, I hope citizens remember me not for personal authority, but as an accessible officer who listened without bias and left behind transparent grievance and delivery systems that kept working long after my transfer.",
          mumble: "Um hopefully people remember I was very strict and everyone feared breaking rules...",
          wrong: "I want people to remember my name with fear because strict terror is the only way districts run."
        }
      }
    ]
  }
];
