export const advancedRounds = {
  'echo-court': [
    {
      title: 'The archive access log',
      brief: 'Set the tribunal’s level of certainty for each claim.',
      evidence: [['Access', 'Only Ada and Bo had working keys. An automatic log confirms that one key opened the door.'], ['Camera', 'The camera shows one person entering, but the file is too blurred to identify them.'], ['Third person', 'Cai’s key was deactivated before the door opened. Nobody else followed the entrant in.']],
      claims: [['Someone with a working key … entered.', 0], ['Ada … been the entrant.', 1], ['Cai … entered using their own key.', 2]],
      hint: 'A fact can prove that one person in a group did it without identifying which one.',
      explain: 'A valid key must have opened the door. Ada might have entered because Bo is also possible. Cai can’t have used a key that was already deactivated.',
    },
    {
      title: 'At the flooded pier',
      brief: 'Separate what the records prove from what they merely allow.',
      evidence: [['Meter', 'A meter confirms that water rose above the lower platform.'], ['Footage', 'The platform camera was off, and nobody checked whether the equipment box got wet.'], ['Seal', 'The metal cabinet was sealed overnight. The seal was still unbroken when the crew arrived.']],
      claims: [['The box … got wet.', 1], ['The water … risen above the platform.', 0], ['Someone … opened the sealed cabinet overnight.', 2]],
      explain: 'The box might have got wet. The measurement proves the water must have risen above the platform. The unbroken seal rules out the cabinet having been opened.',
    },
    {
      title: 'The test broadcast',
      brief: 'Judge only the claims the technician’s notes support.',
      evidence: [['Receiver', 'The receiver logged the test tone at 300 Hz.'], ['Source', 'A powered tower or the emergency unit could each send that tone.'], ['Spare unit', 'The spare generator had no fuel and was disconnected throughout the test.']],
      claims: [['The tone … come from the emergency unit.', 1], ['The spare generator … powered the test.', 2], ['The receiver … picked up a 300 Hz tone.', 0]],
      explain: 'The emergency unit might have sent the tone. The disconnected generator can’t have powered the test, and the log confirms the receiver must have detected the tone.',
    },
  ],
  'fine-print': [
    {
      title: 'A request to a visiting lecturer',
      brief: 'Mark phrases that sound accusatory or pushy. Keep the courteous, professional wording.',
      edits: [
        ['Thank you for agreeing to speak at the workshop.', null],
        ['You obviously forgot to send your title.', 'We haven’t yet received your talk title.'],
        ['I demand that you send it today.', 'Could you send it by the end of today?'],
        ['Please let me know if you need more time.', null],
      ],
      explain: '“Obviously forgot” assigns blame without evidence. “I demand” sounds unnecessarily forceful here. State the situation and make a specific, polite request.',
    },
    {
      title: 'A note to a close teammate',
      brief: 'Mark the wording that sounds stiff or overformal for a friendly team chat.',
      edits: [
        ['Hey, are you free for a quick chat?', null],
        ['I wish to apprise you of a change to our schedule.', 'I wanted to let you know our schedule has changed.'],
        ['Could we move our call to three?', null],
        ['I await your response with great anticipation.', 'Let me know what works for you.'],
      ],
      explain: '“Apprise you” and “I await your response” sound formal in a close team chat. Conversational phrasing fits the audience and makes the request easier to act on.',
    },
    {
      title: 'A museum research note',
      brief: 'The sample was small. Mark every phrase that overstates the strength of the findings.',
      edits: [
        ['Attendance increased during the trial period.', null],
        ['This proves the new layout always increases attendance.', 'The results suggest the new layout may increase attendance.'],
        ['The trial involved only one gallery.', null],
        ['There can be no other explanation.', 'Other explanations remain possible.'],
      ],
      explain: 'Use “suggest” and “may” when the evidence is limited. A single trial can show what happened in that trial without establishing a universal cause.',
    },
    {
      title: 'A repair update for residents',
      brief: 'An engineer is due at noon. Mark phrases that blame residents or hide what will happen next.',
      edits: [
        ['The lift is out of service this morning.', null],
        ['Residents clearly failed to report the fault properly.', 'We received the first fault report this morning.'],
        ['Remedial action will be actioned in due course.', 'An engineer will inspect the lift at noon.'],
        ['We’ll post a further update after the inspection.', null],
      ],
      explain: 'Replace speculation about fault with a verifiable fact. A named action and time make the update concrete.',
    },
  ],
  'argument-relay': [
    {
      title: 'An extra ferry crossing',
      brief: 'Reassemble the argument for a trial crossing. Follow the references between segments.',
      actions: [
        'For that reason, the trial should run on Fridays only.',
        'Friday evening ferries leave some commuters waiting for an hour.',
        'However, an extra crossing every evening would be expensive.',
        'One way to reduce that wait would be to add a late crossing.',
      ], order: [1, 3, 2, 0],
      hint: '“That wait” needs an earlier sentence that names the wait.',
      explain: 'Introduce the wait, propose the extra crossing, qualify the proposal with “however”, then use “for that reason” to justify a limited trial.',
    },
    {
      title: 'Repairing the night lights',
      brief: 'Restore a proposal whose cause, objection and compromise have been scrambled.',
      actions: [
        'This cheaper approach would keep the most dangerous section visible.',
        'A survey found that the steps were hardest to see at the eastern end.',
        'Instead of replacing lights along the whole path, we could focus on that section.',
        'Replacing lights along the entire path would cost more than the current budget allows.',
      ], order: [1, 3, 2, 0],
      hint: '“This cheaper approach” must follow the alternative that costs less.',
      explain: 'The survey identifies the eastern end. The next line gives the budget problem, then “instead of” introduces a cheaper alternative. The final line explains its benefit.',
    },
    {
      title: 'Opening the public archive',
      brief: 'Put the report together so that each consequence follows its own cause.',
      actions: [
        'As a result of those requests, the archive digitised its most popular maps.',
        'That growth in online visits led the archive to add a second server.',
        'After the maps went online, visits to the archive’s website doubled.',
        'Researchers kept asking for copies of the harbour maps.',
      ], order: [3, 0, 2, 1],
      explain: 'The requests led to digitisation, which preceded increased web traffic. “That growth” refers to the visits having doubled.',
    },
    {
      title: 'Comparing two repairs',
      brief: 'Connect the comparison to a decision. Check the referents of “that time” and “the latter”.',
      actions: [
        'Because the crossing must reopen in two days, the council chose the latter.',
        'Replacing the deck would take at least a week.',
        'A temporary repair, by contrast, would take less than half that time.',
        'The council considered two options: replacing the deck and carrying out a temporary repair.',
      ], order: [3, 1, 2, 0],
      explain: 'Introduce the two options, then establish the time for the first. “By contrast” compares the temporary repair, and “the latter” refers to that second option.',
    },
  ],
  'crossword-crypt': [
    {
      title: 'The fact checker’s grid',
      brief: 'Build words from their roots. The crossing letters will help you catch mistakes.',
      entries: [
        ['EVIDENCE', 'The photographs provided ___ that the door had been moved. (evident)', 1, 0, 'across'],
        ['RELIABLE', 'We need a ___ source that we can depend on. (rely)', 0, 0, 'down'],
        ['DISTINCT', 'The report identifies two ___ phases of construction. (distinction)', 1, 3, 'down'],
        ['CLARITY', 'The editor asked for greater ___ in the instructions. (clear)', 1, 6, 'down'],
      ],
      explain: 'EVIDENCE is the noun related to “evident”. RELIABLE and DISTINCT are adjectives. CLARITY is an abstract noun related to “clear”.',
    },
    {
      title: 'The council chamber grid',
      brief: 'Fill the grid with precise words for a formal discussion.',
      entries: [
        ['NEGOTIATION', 'The contract took months of ___. (negotiate)', 2, 0, 'across'],
        ['RENEWAL', 'The licence is due for ___ next month. (renew)', 1, 1, 'down'],
        ['TOLERANCE', 'A useful chair shows ___ for opposing views. (tolerate)', 2, 4, 'down'],
        ['STRATEGIC', 'They made a ___ decision to preserve both options. (strategy)', 1, 7, 'down'],
        ['CONCISE', 'Please keep your summary brief and ___. (concision)', 0, 10, 'down'],
      ],
      explain: 'Negotiation, renewal and tolerance all name processes or qualities. Strategic and concise describe the decision and the summary.',
    },
    {
      title: 'The review board grid',
      brief: 'Complete the editorial vocabulary crossing the centre of the grid.',
      entries: [
        ['PERSUASIVE', 'The team put forward a ___ case for extending the trial. (persuade)', 2, 0, 'across'],
        ['APPROVAL', 'The proposal is waiting for official ___. (approve)', 1, 0, 'down'],
        ['SUSPICION', 'The unexplained change raised ___. (suspect)', 2, 3, 'down'],
        ['ASSESSMENT', 'The project needs an independent ___. (assess)', 1, 6, 'down'],
        ['REASONING', 'Several readers questioned the ___ behind the decision. (reason)', 1, 9, 'down'],
      ],
      explain: 'Persuasive is the adjective. Approval, suspicion, assessment and reasoning are nouns whose forms change in different ways from their roots.',
    },
  ],
  spotlight: [
    {
      title: 'Who fixed the beacon?',
      brief: 'The audience knows a beacon was fixed. Correct the mistaken impression that Tariq fixed it. Use an it-cleft.',
      cue: 'Focus: the person',
      choices: ['It was Nina who fixed the beacon.', 'What Nina fixed was the beacon.', 'Only after dusk did Nina fix the beacon.'], answer: 0,
      explain: 'In “It was Nina who …”, the phrase after “It was” supplies the focus, so the sentence corrects the person.',
    },
    {
      title: 'When did the signal start?',
      brief: 'The timing is surprising: the signal only started after the power came back. Lead with “Only after” and use inversion.',
      cue: 'Focus: the time',
      choices: ['Only after the power came back the signal began.', 'Only after the power came back did the signal begin.', 'Only after did the power come back the signal began.'], answer: 1,
      explain: 'With a fronted “Only after …” phrase, the main clause inverts: “did the signal begin”. The subordinate clause keeps ordinary word order.',
    },
    {
      title: 'What made the difference?',
      brief: 'The viewers know the crew reached shore. Emphasise the thing that helped them most using a what-cleft.',
      cue: 'Focus: the decisive thing',
      choices: ['It was the crew who reached shore.', 'What the pilot said was hard to hear.', 'What helped the crew most was the second flare.'], answer: 2,
      explain: '“What helped the crew most” introduces the known question. The focus, “the second flare”, comes after “was”.',
    },
    {
      title: 'A rare view',
      brief: 'Make the rare visibility the opening emphasis. Use a fronted negative adverb and formal inversion.',
      cue: 'Focus: the rarity',
      choices: ['Rarely do we see the far island so clearly.', 'Rarely we see the far island so clearly.', 'What we see rarely the far island is.'], answer: 0,
      explain: 'A fronted restrictive adverb like “rarely” triggers inversion in a formal main clause: “do we see”.',
    },
  ],
  'deadline-orbit': [
    {
      title: 'The midnight check',
      brief: 'Use midnight as the reference point. Dock each report according to its relationship to midnight.',
      buckets: ['Already complete', 'Still in progress', 'Scheduled later'],
      cards: [
        ['By midnight, the crew had installed the new lens.', 0],
        ['At midnight, they were still testing the receiver.', 1],
        ['The mechanic wasn’t due to arrive until one.', 2],
        ['The supply ship had left the bay before midnight.', 0],
      ],
      explain: '“Had installed” and “had left” give completed earlier actions. “Were still testing” shows an ongoing action at midnight. “Not due until one” puts arrival later.',
    },
    {
      title: 'Next year’s launch',
      brief: 'Place the reports relative to the launch on 1 June.',
      buckets: ['Finished by launch', 'Continuing at launch', 'Starting after launch'],
      cards: [
        ['By the launch, the crew will have rebuilt the engine.', 0],
        ['At the launch, the staff will still be training the volunteers.', 1],
        ['The overnight service will begin a week after the launch.', 2],
        ['The certificates will have been issued by launch day.', 0],
      ],
      explain: 'The future perfect marks work complete by a future reference time. “Will still be training” is ongoing at launch, and “will begin a week after” starts later.',
    },
    {
      title: 'The inspector’s arrival',
      brief: 'Classify what the reports say about the instant the inspector arrived.',
      buckets: ['Already over', 'Underway', 'Yet to begin'],
      cards: [
        ['They had been clearing the path for two hours and were still doing it.', 1],
        ['The team had signed the report and put it away.', 0],
        ['The demonstration wouldn’t start for another fifteen minutes.', 2],
        ['As she arrived, the engineers were adjusting the motor.', 1],
      ],
      explain: '“Had been clearing” gives a duration before the reference point. “Still doing it” establishes that it continued. The signed report was complete and the demonstration was still ahead.',
    },
  ],
  'phrase-auction': [
    {
      title: 'The council reporter’s commission',
      brief: 'Buy any three natural collocations suitable for a report on a council vote.',
      budget: 11, count: 3,
      lots: [
        ['reach a consensus', 4, true], ['do a decision', 2, false], ['cast a vote', 3, true],
        ['pose a question', 3, true], ['impose a restriction', 5, true], ['make a vote', 2, false],
      ],
      hint: 'Try reading each verb and noun together. We “make a decision” but “cast a vote”.',
      explain: 'Natural options include “reach a consensus”, “cast a vote”, “pose a question” and “impose a restriction”. The cheapest valid set costs 10 coins.',
    },
    {
      title: 'The science editor’s commission',
      brief: 'Buy three natural collocations for a report about research findings.',
      budget: 10, count: 3,
      lots: [
        ['conduct an experiment', 4, true], ['give a hypothesis', 2, false], ['draw a conclusion', 3, true],
        ['raise an objection', 3, true], ['do a conclusion', 2, false], ['gather evidence', 5, true],
      ],
      explain: '“Conduct an experiment”, “draw a conclusion” and “raise an objection” fit the budget. “Gather evidence” is natural but too expensive as part of a set of three.',
    },
    {
      title: 'The community newsletter',
      brief: 'Buy any three natural combinations for a report about a clean-up campaign.',
      budget: 12, count: 3,
      lots: [
        ['raise awareness', 3, true], ['hold a fundraiser', 4, true], ['take a donation campaign', 3, false],
        ['make a contribution', 5, true], ['take responsibility', 4, true], ['do awareness', 2, false],
      ],
      explain: 'We can “raise awareness”, “hold a fundraiser”, “make a contribution” or “take responsibility”. Choose any affordable three.',
    },
  ],
  'inference-observatory': [
    {
      title: 'A review of the pilot',
      brief: 'The producer says: “The first episode looks fantastic. I’m less sure what would make someone watch a second.”',
      fields: [
        ['Likely implication', ['The pilot has a strong hook.', 'The pilot looks good but may lack a reason to keep watching.', 'The images need to be improved.'], 1],
        ['Strongest evidence', ['“looks fantastic” alone', '“make someone watch a second” alone', '“I’m less sure what would make someone watch a second.”'], 2],
      ],
      explain: '“I’m less sure” hedges the criticism. The producer is concerned about audience retention, even though the visuals were praised.',
    },
    {
      title: 'The overdue delivery',
      brief: 'After missing the last three deadlines, a courier says, “Well, we’re nothing if not consistent.”',
      fields: [
        ['Likely implication', ['The courier is joking about their repeated lateness.', 'The courier wants people to trust their punctuality.', 'The courier says each delivery had a different result.'], 0],
        ['Strongest evidence', ['The word “courier”', 'The three missed deadlines make the apparent compliment ironic.', '“Well” is a measurement of reliability.'], 1],
      ],
      explain: 'Consistency sounds positive in isolation. Here it refers to missing deadlines repeatedly, creating irony.',
    },
    {
      title: 'A reply from the venue',
      brief: 'A manager writes: “We could possibly fit you in on the 12th, subject to confirmation from our regular group.”',
      fields: [
        ['Likely implication', ['The 12th is definitely booked for you.', 'The venue has confirmed that your group was refused.', 'The date is an option, depending on someone else’s plans.'], 2],
        ['Strongest evidence', ['“fit you in” guarantees a booking.', 'The date is written as a number.', '“subject to confirmation from our regular group” makes it conditional.'], 2],
      ],
      explain: '“Possibly” hedges the offer. “Subject to” makes the availability depend on confirmation, so the date remains tentative.',
    },
    {
      title: 'The minutes of a tense meeting',
      brief: 'The chair says, “I wouldn’t describe the proposal as ready for a vote just yet.”',
      fields: [
        ['Likely implication', ['The proposal should be revised or discussed before a vote.', 'The vote has already passed.', 'The chair is asking for an immediate vote.'], 0],
        ['Strongest evidence', ['“the proposal” refers to a document.', '“wouldn’t describe … as ready … just yet” softens a call to wait.', '“a vote” is an indefinite noun phrase.'], 1],
      ],
      explain: 'The negative phrasing and “just yet” soften the chair’s position while keeping the possibility of a later vote open.',
    },
  ],
};
