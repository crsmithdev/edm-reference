// Sample content for the fields and the entry types that the plan adds. None of it is in data/ yet.
// Every fact was read on the page it names on 2026-12-30. A fact is [text, source id, words of that page that support it];
// the page opens at those words. An event is [year, text, source id, words]. A person, label or place is [name, text, source id, words].
const X={
 sources:{
  'x-phuture':['Wikipedia: Phuture','https://en.wikipedia.org/wiki/Phuture'],
  'x-acid-tracks':['Wikipedia: Acid Tracks','https://en.wikipedia.org/wiki/Acid_Tracks'],
  'x-hardy':['Wikipedia: Ron Hardy','https://en.wikipedia.org/wiki/Ron_Hardy'],
  'x-trax':['Wikipedia: Trax Records','https://en.wikipedia.org/wiki/Trax_Records'],
  'x-summer':['Wikipedia: Second Summer of Love','https://en.wikipedia.org/wiki/Second_Summer_of_Love'],
  'x-lowpass':['Wikipedia: Low-pass filter','https://en.wikipedia.org/wiki/Low-pass_filter'],
  'x-linn':['Attack Magazine: Roger Linn on swing, groove and the magic of the MPC’s timing, 2013','https://www.attackmagazine.com/features/interview/roger-linn-swing-groove-magic-mpc-timing/'],
  'x-vse':['Vintage Synth Explorer: Roland TB-303','https://www.vintagesynth.com/roland/tb-303'],
  'x-stinchcombe':['Tim Stinchcombe: analysis of the Moog ladder and TB-303 diode ladder filters','https://www.timstinchcombe.co.uk/index.php?pge=diode'],
  'x-sos-delay':['Sound On Sound: Creating and using custom delay effects, 2012','https://www.soundonsound.com/techniques/creating-using-custom-delay-effects'],
  'x-raveform':['Kim, Kim, Kim and Nam: Raveform, a dataset of structure annotations for EDM tracks in DJ mixes. TISMIR, 2026. CC BY 4.0','https://transactions.ismir.net/articles/10.5334/tismir.288'],
  'x-mixgraph':['Mixgraph: loudness of 900 store previews, measured 2026-08-11','https://www.mixgraph.io/tools/lufs-meter']},

 genres:{'Acid house':{
  scenes:['Chicago, 1979 to 1988','United Kingdom, 1987 to 1989'],
  events:[
   [1981,'Roland releases the TB-303 as a bass machine. It fails and is discontinued in 1984.','wp-tb303','released by Roland Corporation in 1981'],
   [1982,'Charanjit Singh uses a TB-303 on the album Synthesizing: Ten Ragas to a Disco Beat. The record was later recognised as a precursor of acid house.','wp-tb303','features an early use of a 303'],
   [1985,'Phuture build a TB-303 track first called “In Your Mind”, and Ron Hardy plays the tape at the Music Box.','x-acid-tracks','initially known as'],
   [1986,'Sleezy D’s “I’ve Lost Control” is the first acid house record released on vinyl.','wp-acid-house','was the first to be released on vinyl'],
   [1987,'Trax Records releases “Acid Tracks”. Marshall Jefferson produces it and slows it down.','x-acid-tracks','slowing down the beats per minute'],
   [1987,'Shoom opens in London in November. It is one of the first British clubs to play acid house.','wp-acid-house','Shoom opened in November 1987'],
   [1988,'Trip opens at the Astoria in London in June, and the Haçienda in Manchester starts a weekly acid house night.','wp-acid-house','Trip was opened in June 1988'],
   [1988,'Baby Ford’s “Oochy Koochy”, regarded as the first British acid house track, enters the UK chart in September.','wp-acid-house','regarded as the first British acid house track'],
   [1988,'The Sun attacks the scene on 19 October under the headline “Evils of Ecstasy”. Radio and television then drop records that name acid.','wp-acid-house','ran with the headline'],
   [1988,'In Chicago a police crackdown on parties cuts house record sales to under a tenth of their peak.','wp-acid-house','selling less than a tenth as many records'],
   [1992,'Hardfloor’s “Acperience” overdrives the TB-303 for a harsher sound.','wp-tb303','the 303 was often overdriven'],
   [1995,'Josh Wink’s “Higher State of Consciousness” distorts and processes the TB-303.','wp-tb303','the 303 was distorted and processed']],
  people:[
   ['Phuture','DJ Pierre, Spanky and Herb J. They are credited as the first to use the TB-303 in house music.','wp-acid-house','the first to use the TB-303 in house music'],
   ['Ron Hardy','Resident DJ of the Music Box. He once played “Acid Tracks” four times in one night until the crowd took to it.','wp-acid-house','played it four times over the course of an evening'],
   ['Marshall Jefferson','Produced “Acid Tracks” for Trax Records.','x-acid-tracks','produced by Marshall Jefferson and released by Trax Records'],
   ['Danny Rampling','Opened Shoom in London with Jenny Rampling.','wp-acid-house','opened by Danny Rampling']],
  labels:[
   ['Trax Records','Chicago. It began in 1983 around a pressing plant and released “Acid Tracks” in 1987.','x-trax','a pressing plant in'],
   ['Rhythm King Records','United Kingdom. It released Baby Ford’s “Oochy Koochy”.','wp-acid-house','Rhythm King Records']],
  places:[
   ['Music Box, Chicago','The club where Ron Hardy first played Phuture’s tape.','x-acid-tracks','Hardy agreed to play it at the Muzic Box'],
   ['Shoom, London','Opened in November 1987.','wp-acid-house','Shoom opened in November 1987'],
   ['The Haçienda, Manchester','Its acid house night ran on Wednesdays from 1988 to 1991.','wp-acid-house','ran on Wednesdays between 1988 and 1991'],
   ['The Thunderdome, Manchester','The centre of the Manchester scene, where A Guy Called Gerald and 808 State came up.','wp-acid-house','was at the epicenter of the scene']],
  // how the records were made, as far as a source says
  craft:[
   ['The squelch comes from high filter resonance and a low cutoff on the TB-303, with its accent, slide and octave settings varying a simple pattern.','wp-acid-house','raising the filter resonance and lowering the cutoff frequency'],
   ['“Acid Tracks” also used Roland TR-707 and TR-727 drum machines.','x-phuture','Roland TR-707 and Roland TR-727 drum machines'],
   ['Phuture made the sound by turning the knobs of the TB-303 while the pattern played.','wp-tb303','By manipulating the synthesizer as it played']]}},

 // Sections of released tracks, counted in bars from the Raveform annotations: [median, lower quartile, upper quartile].
 // Bars are seconds x BPM / 240. The counts were made for this mock from the dataset's segments file.
 measured:{
  House:{n:56,bpm:[125,122,127],intro:[16,16,32],build:[18,16,32],dropAt:[48,32,64],drop:[32,24,46],breakdown:[16,8,24],outro:[16,16,32],track:[208,184,239]},
  'Deep house':{n:69,bpm:[122,120,124],intro:[16,16,32],build:[26,16,32],dropAt:[52,40,72],drop:[32,28,48],breakdown:[16,8,24],outro:[16,16,24],track:[216,195,234]},
  'Tech house':{n:143,bpm:[124,123,125],intro:[16,16,32],build:[20,16,32],dropAt:[48,32,64],drop:[32,24,48],breakdown:[16,8,24],outro:[16,16,24],track:[216,208,240]},
  'Progressive house':{n:48,bpm:[128,126,128],intro:[16,16,32],build:[16,8,32],dropAt:[56,40,68],drop:[24,20,40],breakdown:[24,10,40],outro:[16,15,16],track:[198,176,240]},
  Techno:{n:547,bpm:[126,125,128],intro:[24,16,32],build:[24,16,32],dropAt:[48,38,64],drop:[32,24,48],breakdown:[16,8,24],outro:[16,16,32],track:[216,200,236]},
  Trance:{n:175,bpm:[132,128,138],intro:[16,16,24],build:[16,16,32],dropAt:[56,32,96],drop:[32,24,40],breakdown:[16,8,48],outro:[16,16,16],track:[237,200,266]},
  'Drum and bass':{n:171,bpm:[173,171,174],intro:[32,16,32],build:[16,16,32],dropAt:[52,40,64],drop:[64,48,80],breakdown:[16,16,32],outro:[16,16,32],track:[251,209,280]}},
 // Median integrated loudness of store previews by store genre: [LUFS, number of records, the store's name for the genre]
 loud:{House:[-9.2,33,'House'],'Deep house':[-10.3,41,'Deep House'],'Tech house':[-8.9,52,'Tech House'],'Progressive house':[-10.1,45,'Progressive House'],Techno:[-8.6,75,'Techno (Peak Time / Driving)'],Trance:[-7.5,42,'Trance (Main Floor)'],'Drum and bass':[-6.5,55,'Drum & Bass'],Dubstep:[-6.0,29,'Dubstep']},

 concepts:[
  {id:'swing',name:'Swing',kind:'Rhythm and groove',figure:'swing',tech:'speed-garage-beat',
   summary:'Swing plays every second sixteenth note late. A little loosens a beat, and a lot turns it into a shuffle.',
   words:'swung sixteenth notes, shuffled hi-hats, loose groove',
   listen:'Listen to the hats between the kicks. At 50% they tick evenly. Past 60% they lean into the next beat.',
   facts:[
    ['Swing is given as the share of an eighth note that the first of its two sixteenths takes. At 50% both sixteenths are equal.','x-linn','50% is no swing'],
    ['At 66% the pair is a perfect triplet.','x-linn','66% means perfect'],
    ['Roger Linn says that 54% loosens a straight sixteenth beat without it sounding swung.','x-linn','a swing setting of 54% will loosen up the feel'],
    ['He also says that a groove at 90 BPM feels looser at 62% than at 66%.','x-linn','than at a perfect swing setting of 66%'],
    ['Attack Magazine builds its UK garage beat with an MPC swing of 68 or 69.','am-ukg','']],
   silent:'No source that was opened measures swing by genre. The values named for garage and house are the habits of producers.',
   see:['Swung 4x4 garage beat','2-step garage beat','Boom bap beat','Schaffel beat','UK garage','Speed garage','2-step garage']},
  {id:'filter',name:'Cutoff and resonance',kind:'Synthesis',figure:'filter',tech:'acid-line',
   summary:'A low-pass filter removes what lies above its cutoff. Resonance adds a peak at the cutoff, and the peak is what squelches.',
   words:'resonant low-pass filter, squelching filter sweep, filter slowly opening',
   listen:'Raise the cutoff and the line gets brighter. Raise the resonance and each note starts to whistle at the cutoff.',
   facts:[
    ['A low-pass filter passes what is below its cutoff frequency and weakens what is above it.','x-lowpass','passes signals with a frequency lower than a selected cutoff frequency'],
    ['The TB-303 feeds a sawtooth or a square wave into a low-pass filter that an envelope moves.','wp-tb303','a sawtooth wave or a square wave'],
    ['The acid sound comes from high resonance and a low cutoff.','wp-acid-house','raising the filter resonance and lowering the cutoff frequency'],
    ['Sources disagree on the slope of that filter. Wikipedia gives 24 dB per octave, and Vintage Synth Explorer lists 18 dB.','x-vse','18dB/oct lowpass resonant filter'],
    ['Tim Stinchcombe measured and modelled the circuit. He concludes that it has four poles and falls 24 dB per octave.','x-stinchcombe','4th-order, 4-pole, 24dB/octave']],
   silent:'The player of this page uses two 12 dB filters in a row. It is a model of the idea and not of the TB-303 circuit.',
   see:['303 acid line','Roland TB-303','Wobble bass','Reese bass','Acid house','Acid techno','Acid trance']},
  {id:'delay',name:'Delay times from the tempo',kind:'Mixing and effects',figure:'delay',tech:'dub-chord',
   summary:'An echo sits in the groove when its time is a note length. The tempo gives that time.',
   words:'tempo-synced delay, dotted eighth echoes, dub delay',
   listen:'Three sixteenths is the dotted eighth of dub techno: the echoes fall between the beats. Two sixteenths falls on the off-beat.',
   facts:[
    ['A quarter note lasts 60,000 divided by the tempo, in milliseconds.','x-sos-delay','ms = 60,000']],
   silent:'The other note lengths follow by arithmetic: a sixteenth is a quarter of that, and a dotted eighth is three sixteenths.',
   see:['Dub chord with delay','Delayed octave pulse','Dub techno','Dub']}],

 scenes:[
  {id:'chicago',name:'Chicago, 1979 to 1988',kind:'United States',place:'Chicago, United States',years:[1979,1988],
   summary:'DJs and local radio keep disco alive after its fall, then make their own records with cheap Roland machines. House, deep house and acid house come out of it.',
   genres:['Chicago house','Acid house','Deep house'],
   events:[
    [1979,'Disco Demolition Night. Disco falls out of the mainstream, and Chicago clubs and one radio station keep playing it.','wp-chicago-house','Disco Demolition Night in mid-1979'],
    [1981,'The Hot Mix 5 start their mix shows on WBMX. Chicago DJs and visiting producers from Detroit listen.','wp-chicago-house','shows started with the'],
    [1982,'Frankie Knuckles leaves the Warehouse to open the Power Plant. Ron Hardy takes over at the Warehouse’s new site, later named the Music Box.','x-hardy','left the Warehouse to open the Power Plant'],
    [1983,'Larry Sherman buys a pressing plant. Trax Records grows around it.','x-trax','a pressing plant in'],
    [1984,'Jesse Saunders’ label releases “On and On”, made with a TR-808, a Korg Poly-61 and a TB-303.','wp-chicago-house','Korg Poly-61 synthesizer and a Roland TB-303 bass synthesizer'],
    [1985,'By now “house music” means these local productions. Mr Fingers records “Mystery of Love”, a root of deep house.','wp-chicago-house','was synonymous with these homegrown dance music productions'],
    [1986,'“Love Can’t Turn Around” reaches number 10 in the United Kingdom, the first big house hit abroad.','wp-chicago-house','peaked at #10 in the UK Singles Chart in 1986'],
    [1987,'Phuture’s “Acid Tracks” comes out on Trax. “Jack Your Body” is the first house number one in the United Kingdom.','wp-chicago-house','became #1 hits on the UK Singles Chart'],
    [1988,'Police crack down on parties, and house record sales fall to under a tenth of their peak.','wp-acid-house','selling less than a tenth as many records']],
   people:[
    ['Frankie Knuckles','DJ at the Warehouse and then the Power Plant.','x-hardy','left the Warehouse to open the Power Plant'],
    ['Ron Hardy','DJ at the Music Box, known for edits and for playing fast and loud.','x-hardy','would play with a manic energy'],
    ['Jesse Saunders','Made “On and On” with Vince Lawrence in 1984.','wp-chicago-house','Saunders composed the track with Vince Lawrence'],
    ['The Hot Mix 5','The DJ team of WBMX: Ralphi Rosario, Mickey Oliver, Scott Silz, Kenny Jason and Farley “Jackmaster” Funk.','wp-chicago-house','the Hot Mix 5'],
    ['Phuture','First to use the TB-303 in house music.','wp-chicago-house','the first to use the TB-303 in the house music context']],
   labels:[
    ['Trax Records','Released many of the records that defined the sound.','wp-chicago-house','DJ International Records and Trax Records'],
    ['DJ International Records','The other main label. Both had distribution outside Chicago.','wp-chicago-house','DJ International Records and Trax Records']],
   places:[
    ['The Warehouse','Frankie Knuckles’ club until the end of 1982.','x-hardy','left the Warehouse to open the Power Plant'],
    ['The Music Box','Ron Hardy’s club.','x-hardy','renamed it'],
    ['Importes Etc. and other record shops','The few shops that sold house records.','wp-chicago-house','Importes Etc., State Street Records']],
   gear:['Roland TR-808','Roland TR-909','Roland TR-707 and TR-727','Roland TB-303'],
   gearNote:['Producers used cheap Roland machines: the TR-909, TR-808 and TR-707, the TR-727, Juno synths and the TB-303.','wp-chicago-house','TR-909, TR-808 and TR-707 drum machines']},
  {id:'uk-summer',name:'United Kingdom, 1987 to 1989',kind:'United Kingdom',place:'London, Manchester and the countryside around them',years:[1987,1989],
   summary:'The “Second Summer of Love”. British DJs bring acid house home from Ibiza, clubs fill, and the parties move to warehouses and fields.',
   genres:['Acid house','Rave'],
   events:[
    [1987,'Five British DJs holiday on Ibiza and decide to start club nights at home.','x-summer','after holidaying on Ibiza in the summer of 1987'],
    [1987,'Shoom opens in London in November.','wp-acid-house','Shoom opened in November 1987'],
    [1988,'The summer that gives the period its name. Events spread from London across the country, in clubs, fields and empty warehouses.','x-summer','primarily referring to the summer of 1988'],
    [1988,'The Sun attacks the scene on 19 October under the headline “Evils of Ecstasy”.','wp-acid-house','ran with the headline'],
    [1989,'The parties go on through a second summer, with mass free parties.','x-summer','it continued into the summer of 1989']],
   people:[
    ['Danny Rampling','Ran Shoom.','x-summer','Shoom (run by Danny Rampling)'],
    ['Paul Oakenfold','Ran Future, and Spectrum with Ian St Paul.','x-summer','Future (run by Paul Oakenfold)'],
    ['Nicky Holloway','Ran Trip.','x-summer','Trip (run by Nicky Holloway)'],
    ['Mike Pickering and Graeme Park','DJs of the Haçienda.','x-summer','run by Mike Pickering and Graeme Park']],
   labels:[],
   places:[
    ['Shoom, London','','x-summer','Shoom (run by Danny Rampling)'],
    ['Trip at the Astoria, London','Opened in June 1988.','wp-acid-house','Trip was opened in June 1988'],
    ['The Haçienda, Manchester','','x-summer','run by Mike Pickering and Graeme Park']],
   gear:[],
   gearNote:['The music was house, at first mostly imported from Chicago, Detroit and New York.','x-summer','mostly imported from the US underground nightlife centres']}]};
