export const intermediateRounds = {
  'signal-tower': [
    {
      title: 'Maya’s evening call',
      brief: 'Relay the call two days later. Use conventional backshift and refer to times relative to Maya’s original call.',
      transcript: 'I am checking the lights now. I will send the list tomorrow.',
      audio: 'maya-call',
      fields: [
        ['Maya said she …', ['checks the lights', 'was checking the lights', 'had checked the lights'], 1],
        ['Time of the check', ['the next day', 'the day before', 'at that moment'], 2],
        ['… and would send the list …', ['the following day', 'the previous day', 'that morning'], 0],
      ],
      explain: 'Maya said she was checking the lights at that moment and would send the list the following day. In this report, “am checking” backshifts to “was checking”, and “tomorrow” becomes “the following day”.',
    },
    {
      title: 'A key at the station',
      brief: 'You’re relaying Jo’s call from another building two days later. Use conventional backshift and time expressions relative to the call.',
      transcript: 'The spare key is here. I found it yesterday.',
      audio: 'jo-call',
      fields: [
        ['The spare key …', ['had been found here', 'was there', 'will be there'], 1],
        ['Jo …', ['had found it', 'was finding it', 'has found it'], 0],
        ['Time of the discovery', ['the next day', 'today', 'the day before'], 2],
      ],
      explain: 'Jo said the spare key was there and that they had found it the day before. “Here” changes to “there” when the reporter is in a different place.',
    },
    {
      title: 'Instructions from the quay',
      brief: 'Relay Rafi’s warning to the rest of the crew. Start with “Rafi told us …” and report what he asked you to wait for.',
      transcript: 'Do not start the engine. Wait for my signal.',
      audio: 'rafi-call',
      fields: [
        ['Rafi told us …', ['not to start', 'to not starting', 'did not start'], 0],
        ['What to wait for', ['my signal', 'our signal', 'his signal'], 2],
        ['Rafi also told us …', ['waiting', 'to wait', 'we waiting'], 1],
      ],
      explain: 'Rafi told us not to start the engine and to wait for his signal. A reported instruction uses “tell + object + (not) to + verb”.',
    },
    {
      title: 'A question for the crew',
      brief: 'Last week, Nina called about that evening’s departure. Report her question today using backshift.',
      transcript: 'Will the ferry leave tonight?',
      audio: 'nina-call',
      fields: [
        ['Nina asked …', ['that', 'whether', 'what'], 1],
        ['The question becomes …', ['would the ferry leave', 'did the ferry leave', 'the ferry would leave'], 2],
        ['Time of departure', ['that night', 'last night', 'the next night'], 0],
      ],
      explain: 'Nina asked whether the ferry would leave that night. Reported yes/no questions take “if” or “whether” and statement word order.',
    },
  ],
  'alibi-line': [
    {
      title: 'The missing station clock',
      brief: 'Compare the statements with the log. One statement contradicts a verified time.',
      evidence: [['7:50', 'The clock stopped.'], ['8:00', 'The cleaners unlocked the station.'], ['8:10', 'The first passenger entered.']],
      choices: [
        'Eli: The clock had already stopped when the cleaners arrived.',
        'Ada: The cleaners had unlocked the doors by the time the passenger entered.',
        'Mar: The passenger came in before the clock stopped.',
      ], answer: 2,
      hint: '“Before” places one event earlier than the other.',
      explain: 'Mar’s claim contradicts the log: 8:10 is later than 7:50. “Had already stopped” correctly puts the stopping before a later past event.',
    },
    {
      title: 'Who was on the platform?',
      brief: 'Which statement describes an action that could not have been in progress?',
      evidence: [['14:00', 'Ava started painting the station sign.'], ['14:20', 'Ava finished painting and left.'], ['14:30', 'The inspector arrived.']],
      choices: [
        'The porter: Ava was painting when the inspector arrived.',
        'The guard: The inspector arrived after Ava had finished painting.',
        'The driver: Ava started painting half an hour before the inspector arrived.',
      ], answer: 0,
      explain: 'Painting was over by 14:20. “Was painting when …” would put the inspector’s arrival inside the painting interval, which ended ten minutes earlier.',
    },
    {
      title: 'The missing manifest',
      brief: 'Identify the version of events that the log rules out.',
      evidence: [['17:40', 'Ravi put the manifest in the drawer.'], ['17:45', 'Inez locked the office.'], ['18:00', 'A guard reopened the office.']],
      choices: [
        'Inez locked the office after Ravi had put the manifest away.',
        'The guard had reopened the office by the time Ravi put the manifest away.',
        'Ravi put the manifest in the drawer twenty minutes before the office reopened.',
      ], answer: 1,
      explain: 'The guard reopened the office at 18:00, after the manifest was put away at 17:40. The past perfect would put the reopening earlier.',
    },
    {
      title: 'The call during the signal check',
      brief: 'One operator’s statement puts two non-overlapping events together.',
      evidence: [['21:00–21:05', 'The siren was ringing continuously.'], ['21:06–21:10', 'Mina was checking the cables.'], ['21:08', 'The captain called.']],
      choices: [
        'Mina was checking the cables when the captain called.',
        'The captain called while the siren was ringing.',
        'The siren had stopped by the time the captain called.',
      ], answer: 1,
      explain: 'The siren stopped at 21:05 and the call came at 21:08. “While” would mean that the events overlapped.',
    },
  ],
  'forecast-bureau': [
    {
      title: 'Rules of the fog',
      brief: 'Run the morning desk. Heavy sea mist has just reached the eastern sensor. The western sensor is clear.',
      evidence: [['Sensor rule', 'If mist reaches a sensor, its icon turns grey.'], ['Beacon rule', 'If the eastern icon turns grey, the beacon switches to manual.']],
      fields: [
        ['Eastern icon', ['Grey', 'Clear'], 0],
        ['Western icon', ['Grey', 'Clear'], 1],
        ['Beacon', ['Automatic', 'Manual'], 1],
      ],
      explain: 'The eastern icon turns grey, the western icon stays clear and the beacon switches to manual. Zero conditionals describe rules that apply whenever the condition is true.',
    },
    {
      title: 'Tomorrow’s windy crossing',
      brief: 'Assume the forecast is right: winds will reach 35 knots and the road will remain open.',
      evidence: [['Ferry rule', 'If the wind reaches 30 knots, we’ll suspend the ferry.'], ['Shuttle rule', 'If we suspend the ferry and the road stays open, the shuttle will run.'], ['Stop rule', 'If the shuttle runs, it will stop at the east gate.']],
      fields: [
        ['Ferry', ['Sail', 'Suspend'], 1],
        ['Shuttle', ['Run', 'Cancel'], 0],
        ['Pick-up point', ['West gate', 'East gate'], 1],
      ],
      explain: 'Suspend the ferry and run the shuttle from the east gate. In a first conditional, the if-clause usually uses the present simple even when it refers to the future.',
    },
    {
      title: 'The bridge on the map',
      brief: 'The south bridge is closed today. The east path is open. Fill in the actual plan and the imagined alternative.',
      evidence: [['Route rule', 'If the south bridge were open, we would take the short route.'], ['Backup', 'While the bridge is closed, the convoy takes the east path.']],
      fields: [
        ['Today’s route', ['South bridge', 'East path'], 1],
        ['Imagined route if the bridge were open', ['Short route', 'East path'], 0],
      ],
      explain: 'Use the east path today. The second conditional describes an imagined present situation: the short route would be possible if the bridge were open.',
    },
    {
      title: 'The late supply boat',
      brief: 'Investigate yesterday’s delay. The ropes were left in the water, the boat missed its departure, and the gate was already shut when it arrived.',
      evidence: [['Departure', 'If the crew had moved the ropes earlier, the boat would have left on time.'], ['Arrival', 'If the boat had left on time, it would have reached the gate before it shut.']],
      fields: [
        ['Actual departure', ['Late', 'On time'], 0],
        ['Change in the imagined past', ['Close the gate sooner', 'Move the ropes earlier'], 1],
        ['Imagined arrival', ['Before closing', 'After closing'], 0],
      ],
      explain: 'Moving the ropes would have changed the past departure and arrival. The third conditional uses “if + past perfect” and “would have + past participle”.',
    },
  ],
  'verb-circuit': [
    {
      title: 'The repair crew',
      brief: 'Connect the phrases that tell the maintenance crew what to do.',
      pairs: [
        ['We lost the key. Help us ___ it.', 'look for'],
        ['The heater is too hot. Could you ___ it ___?', 'turn down'],
        ['There’s a fuel leak. Let’s ___ what’s causing it.', 'find out'],
        ['The old motor failed again. It tends to ___.', 'break down'],
      ],
      hint: '“Look for” means search. “Find out” means discover information.',
      explain: 'Look for the key, turn the heater down, find out what caused the leak and note that the motor tends to break down.',
    },
    {
      title: 'At the departure desk',
      brief: 'Reconnect the desk messages to the right phrasal verbs.',
      pairs: [
        ['We can’t sail in the storm. We must ___ the trip.', 'call off'],
        ['Please ___ the ferry by the front ramp.', 'get on'],
        ['Could you ___ our visitors from the bus stop?', 'pick up'],
        ['We’ve used the last clean towels. We’ve ___ them.', 'run out of'],
      ],
      explain: 'Call off = cancel, get on = board, pick up = collect, and run out of = use all of something.',
    },
    {
      title: 'The lost notebook',
      brief: 'Repair the messages in the reading room.',
      pairs: [
        ['I didn’t expect to find this notebook. I just ___ it.', 'came across'],
        ['Please ___ reading. I’ll be quiet.', 'carry on'],
        ['Nora said the story wasn’t real. She ___ it ___.', 'made up'],
        ['I don’t know that word. I should ___ it ___.', 'look up'],
      ],
      explain: 'Come across means find by chance. Carry on means continue. Make up can mean invent, and look up means search a reference.',
    },
    {
      title: 'The festival crew',
      brief: 'Finish the circuit before the crew opens the gates.',
      pairs: [
        ['Put the tables in place before we ___.', 'open up'],
        ['No one expected all those guests to ___.', 'turn up'],
        ['This queue is long, but please don’t ___.', 'give up'],
        ['The chair was torn, so we had to ___ it ___.', 'throw away'],
      ],
      explain: 'Open up means open for business. Turn up means arrive, give up means stop trying, and throw away means discard.',
    },
  ],
  'museum-press': [
    {
      title: 'The bronze compass exhibit',
      brief: 'Inez made the compass in 1890. The museum restored it in 2018 and now keeps it in a glass case. School groups visit the exhibit.',
      edits: [
        ['The compass was made by Inez in 1890.', null],
        ['The museum was restored by the compass in 2018.', 'The compass was restored by the museum in 2018.'],
        ['It is kept in a glass case.', null],
        ['The display is visit by school groups.', 'The display is visited by school groups.'],
      ],
      explain: 'Use “be + past participle”: “was restored” and “is visited”. In the passive, the thing receiving the action becomes the subject.',
    },
    {
      title: 'A photograph of the first ferry',
      brief: 'Archive facts: a passenger took the photograph in 1908. Officials sent it to the archive. The staff scan it every five years.',
      edits: [
        ['The photograph was taken by a passenger.', null],
        ['It was send to the archive in 1908.', 'It was sent to the archive.'],
        ['The staff are scanned by the photograph every five years.', 'The photograph is scanned by the staff every five years.'],
        ['The photograph is stored at the archive.', null],
      ],
      explain: 'The past participle of “send” is “sent”. The photograph is the object the staff scan, so it is the subject of the passive label.',
    },
    {
      title: 'Preparing the new gallery',
      brief: 'The team is painting the walls now, has already installed the lights, and will deliver the cabinet tomorrow.',
      edits: [
        ['The walls are being painted.', null],
        ['The lights have been installed.', null],
        ['The cabinet will delivered tomorrow.', 'The cabinet will be delivered tomorrow.'],
        ['The walls have painted by the team.', 'The walls are being painted by the team.'],
      ],
      explain: 'A future passive requires “will be + past participle”. “Are being painted” is a present continuous passive for work in progress.',
    },
  ],
  'border-signals': [
    {
      title: 'Supplies for the cliff',
      brief: 'Read the manifest and assign a different crate to each team.',
      columns: ['Crate', 'Weight', 'Cost'],
      cargo: [['Alder', '8 kg', '£12'], ['Birch', '5 kg', '£16'], ['Cedar', '11 kg', '£9'], ['Pine', '6 kg', '£12']],
      jobs: [['Climbers: the lightest crate', 1], ['Dock crew: the least expensive crate', 2], ['Runners: as cheap as Alder but lighter', 3]],
      explain: 'Birch is the lightest at 5 kg. Cedar is the least expensive at £9. Pine costs as much as Alder, but it is 2 kg lighter.',
    },
    {
      title: 'Rain on the headland',
      brief: 'Assign three tents. Every team needs a different one.',
      columns: ['Tent', 'Weight', 'Capacity'],
      cargo: [['Breeze', '3 kg', '2 people'], ['Cove', '5 kg', '4 people'], ['Gale', '7 kg', '4 people'], ['Reef', '6 kg', '3 people']],
      jobs: [['Family: the lighter of the four-person tents', 1], ['Pair: no heavier than 3 kg', 0], ['Trio: bigger than Breeze and smaller than Cove', 3]],
      explain: 'Cove is lighter than Gale and sleeps four. Breeze meets “no heavier than 3 kg”. Reef sleeps more people than Breeze and fewer than Cove.',
    },
    {
      title: 'Choosing the boats',
      brief: 'Read across the manifest before giving each service its boat.',
      columns: ['Boat', 'Top speed', 'Range'],
      cargo: [['Wren', '20 knots', '80 km'], ['Heron', '16 knots', '120 km'], ['Gull', '23 knots', '60 km'], ['Tern', '18 knots', '90 km']],
      jobs: [['Patrol: the longest range', 1], ['Courier: the fastest boat', 2], ['Guide: faster than Heron, with a range of exactly 90 km', 3]],
      explain: 'Heron can go the farthest, Gull is the fastest, and Tern is faster than Heron and has the requested range.',
    },
  ],
  'talkways': [
    {
      title: 'The shared meeting room',
      brief: 'Agree on a meeting time with another club. Keep them willing to share the room.',
      speaker: 'Club organiser',
      turns: [
        ['We’ve already booked the room for six.', [
          ['Could we check when you’re due to finish?', 'Of course. We’ll be done by seven.', 2, 1],
          ['You need to move your booking.', 'We booked first. Why should we move?', -1, 0],
          ['Fine, we’ll find another room.', 'Okay. Let me know if that changes.', 0, 0],
        ]],
        ['We need ten minutes to clear up afterwards.', [
          ['In that case, how about 7:15?', 'That would give us enough time.', 1, 2],
          ['Seven exactly. We can’t wait.', 'I don’t think that will work.', -1, 0],
          ['We completely understand.', 'Thanks. What time would suit you?', 1, 0],
        ]],
        ['Could your group put the chairs back at the end?', [
          ['Yes, happy to. Shall I confirm the time by email?', 'Please do. We have a deal.', 1, 1],
          ['That’s somebody else’s job.', 'Then I’ll have to check with our team again.', -2, 0],
          ['We’ll think about it.', 'I’ll leave the booking open for now.', 0, 0],
        ]],
      ],
      explain: 'Ask what time the other group finishes, offer a concrete time with “How about …?”, and close by confirming what you have agreed.',
    },
    {
      title: 'A room with a problem',
      brief: 'Ask the guesthouse to fix a problem before your early departure.',
      speaker: 'Guesthouse manager',
      turns: [
        ['Good evening. Is everything all right with your room?', [
          ['The window won’t close. Could someone take a look?', 'I see. I can ask our maintenance worker.', 2, 1],
          ['Your rooms are terrible.', 'Can you tell me what actually happened?', -1, 0],
          ['I’d rather not discuss it.', 'All right. Let me know if you change your mind.', 0, 0],
        ]],
        ['The worker can be here in an hour.', [
          ['Would it be possible to move rooms instead? I need to sleep soon.', 'Let me check what’s free now.', 1, 2],
          ['You had better get someone here at once.', 'I’m afraid that’s the earliest they’re available.', -1, 0],
          ['That’s probably fine.', 'I’ll ask them to come when they can.', 1, 0],
        ]],
        ['Room eight is free, but it’s a single. Does that work?', [
          ['A single is fine. Thanks for looking into it.', 'Here’s the key. I’ll help you move.', 1, 1],
          ['You can do better than that.', 'There aren’t any other rooms this evening.', -1, 0],
          ['Ask me later.', 'I can hold the room for a few minutes.', 0, 0],
        ]],
      ],
      explain: 'Describe the specific fault, ask “Would it be possible to …?” for an alternative, then accept a workable offer clearly.',
    },
    {
      title: 'The poster deadline',
      brief: 'Talk through a late delivery with a teammate and agree on a fallback.',
      speaker: 'Team member',
      turns: [
        ['I don’t think I can finish the poster before noon.', [
          ['Which parts still need doing?', 'The title is done. I still need to add the map.', 2, 1],
          ['You always do this.', 'That doesn’t help me finish it.', -2, 0],
          ['Forget the poster.', 'Does the organiser know we might cancel it?', 0, 0],
        ]],
        ['I can send you the design without the map.', [
          ['That could work. Could you send the editable file by eleven?', 'Yes, then you can add the map.', 1, 2],
          ['Whatever. Send something eventually.', 'I can’t tell what you want me to send.', -1, 0],
          ['I don’t know if that will help.', 'We may need to decide soon.', 0, 0],
        ]],
        ['Who’ll tell the organiser about the change?', [
          ['I’ll let them know. Can you confirm when you send the file?', 'Yes. I’ll message you at eleven.', 1, 1],
          ['That’s your problem too.', 'I already need to finish the design.', -1, 0],
          ['Someone will tell them.', 'Shall we sort out who before we go?', 0, 0],
        ]],
      ],
      explain: 'Ask for facts first, suggest a concrete handover, then assign the remaining responsibility. A specific deadline makes the agreement actionable.',
    },
  ],
  'habit-lab': [
    {
      title: 'The path survey',
      brief: 'Set the simulator so Jo pauses their walk to check the map, and makes sure to take a photo before leaving.',
      switches: [
        ['Jo stopped …', [['checking the map', 'They had been checking it and stopped.'], ['to check the map', 'They paused another activity in order to check it.']], 1],
        ['Jo remembered …', [['taking a photo', 'They recalled a photo already taken.'], ['to take a photo', 'They remembered the task and took the photo.']], 1],
      ],
      explain: '“Stop to check” means stop another activity in order to check. “Remember to take” refers to an action you need to perform.',
    },
    {
      title: 'Unlocking the studio',
      brief: 'You need to test the spare key as a possible solution. Later, the guard recalls that they locked the door.',
      switches: [
        ['We tried …', [['using the spare key', 'We tested it as a possible solution.'], ['to use the spare key', 'We made an attempt and may have failed.']], 0],
        ['The guard remembered …', [['locking the door', 'The guard recalled having locked it.'], ['to lock the door', 'The guard remembered a duty and then locked it.']], 0],
      ],
      explain: '“Try using” suggests an experiment. “Remember locking” is a memory of an action already carried out.',
    },
    {
      title: 'A change at the workshop',
      brief: 'After servicing the bike, Leila moves on to the lights. The crew is sorry about an earlier cancellation.',
      switches: [
        ['Leila went on …', [['checking the lights', 'She continued a check that had already started.'], ['to check the lights', 'She moved on to a new step.']], 1],
        ['The crew regrets …', [['cancelling the trip', 'They are sorry about their earlier decision.'], ['to announce a cancellation', 'They are now introducing bad news.']], 0],
      ],
      explain: '“Go on to do” introduces a new step. “Regret doing” expresses regret about something that has already happened.',
    },
  ],
};
