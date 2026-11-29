import { parseAbc } from "../lib/import/abc";
import { parseMusicXml } from "../lib/import/musicxml";
import { parseMidi } from "../lib/import/midi";

const xml = `<?xml version="1.0" encoding="UTF-8"?>
<score-partwise version="4.0">
  <work><work-title>Test Score</work-title></work>
  <identification><creator type="composer">A. Composer</creator></identification>
  <part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list>
  <part id="P1">
    <measure number="1">
      <attributes>
        <divisions>4</divisions>
        <key><fifths>0</fifths></key>
        <time><beats>4</beats><beat-type>4</beat-type></time>
        <clef><sign>G</sign><line>2</line></clef>
      </attributes>
      <note><pitch><step>C</step><octave>4</octave></pitch><duration>4</duration><type>quarter</type></note>
      <note><pitch><step>E</step><octave>4</octave></pitch><duration>4</duration><type>quarter</type></note>
      <note><pitch><step>G</step><octave>4</octave></pitch><duration>4</duration><type>quarter</type></note>
      <note><rest/><duration>4</duration><type>quarter</type></note>
    </measure>
    <measure number="2">
      <note><pitch><step>C</step><octave>4</octave></pitch><duration>8</duration><type>half</type></note>
      <note><pitch><step>E</step><octave>4</octave></pitch><duration>4</duration><type>quarter</type></note>
      <note><pitch><step>G</step><octave>4</octave></pitch><duration>4</duration><type>quarter</type></note>
    </measure>
  </part>
</score-partwise>`;

function varLen(value: number): number[] {
  const bytes = [value & 0x7f];
  value >>= 7;
  while (value > 0) {
    bytes.unshift((value & 0x7f) | 0x80);
    value >>= 7;
  }
  return bytes;
}

const track: number[] = [];
track.push(...varLen(0), 0xff, 0x51, 0x03, 0x07, 0xa1, 0x20);
track.push(...varLen(0), 0x90, 60, 100);
track.push(...varLen(480), 0x80, 60, 0);
track.push(...varLen(0), 0x90, 64, 100);
track.push(...varLen(480), 0x80, 64, 0);
track.push(...varLen(0), 0xff, 0x2f, 0x00);

const header = [
  0x4d, 0x54, 0x68, 0x64,
  0, 0, 0, 6,
  0, 0,
  0, 1,
  0x01, 0xe0,
  0x4d, 0x54, 0x72, 0x6b,
  (track.length >>> 24) & 0xff,
  (track.length >>> 16) & 0xff,
  (track.length >>> 8) & 0xff,
  track.length & 0xff,
];
const midi = new Uint8Array([...header, ...track]).buffer;

let failed = 0;
function check(name: string, condition: boolean, detail?: unknown) {
  if (condition) {
    console.log(`OK   ${name}`);
  } else {
    console.error(`FAIL ${name}`, detail ?? "");
    failed++;
  }
}

const xmlResult = parseMusicXml(xml);
check("MusicXML parses", xmlResult.ok, xmlResult);
if (xmlResult.ok) {
  check("MusicXML title", xmlResult.score.title === "Test Score", xmlResult.score.title);
  check("MusicXML composer", xmlResult.score.composer === "A. Composer");
  check("MusicXML notes", xmlResult.score.notes.length === 6, xmlResult.score.notes);
  check(
    "MusicXML pitches",
    xmlResult.score.notes.map((note) => note.midi).join(",") === "60,64,67,60,64,67",
    xmlResult.score.notes,
  );
  check(
    "MusicXML durations",
    xmlResult.score.notes.map((note) => note.beats).join(",") === "1,1,1,2,1,1",
    xmlResult.score.notes,
  );
}

const twoStaffXml = `<?xml version="1.0" encoding="UTF-8"?>
<score-partwise version="4.0">
  <part-list><score-part id="P1"><part-name>Piano</part-name></score-part></part-list>
  <part id="P1">
    <measure number="1">
      <attributes>
        <divisions>4</divisions><staves>2</staves>
        <time><beats>4</beats><beat-type>4</beat-type></time>
        <clef number="1"><sign>G</sign><line>2</line></clef>
        <clef number="2"><sign>F</sign><line>4</line></clef>
      </attributes>
      <note><pitch><step>C</step><octave>4</octave></pitch><duration>4</duration><type>quarter</type><staff>1</staff></note>
      <note><chord/><pitch><step>E</step><octave>4</octave></pitch><duration>4</duration><type>quarter</type><staff>1</staff></note>
      <note><chord/><pitch><step>G</step><octave>4</octave></pitch><duration>4</duration><type>quarter</type><staff>1</staff></note>
      <note><pitch><step>D</step><octave>4</octave></pitch><duration>4</duration><type>quarter</type><staff>1</staff></note>
      <backup><duration>8</duration></backup>
      <note><pitch><step>C</step><octave>3</octave></pitch><duration>8</duration><type>half</type><staff>2</staff></note>
    </measure>
  </part>
</score-partwise>`;

const twoStaff = parseMusicXml(twoStaffXml);
check("MusicXML two staves parse", twoStaff.ok, twoStaff);
if (twoStaff.ok) {
  check("MusicXML two staves right length", twoStaff.score.notes.length === 2, twoStaff.score.notes);
  check(
    "MusicXML chord preserved",
    twoStaff.score.notes[0]?.midis?.join(",") === "60,64,67",
    twoStaff.score.notes,
  );
  check("MusicXML left hand length", twoStaff.score.left?.length === 1, twoStaff.score.left);
  check("MusicXML left hand pitch", twoStaff.score.left?.[0]?.midi === 48, twoStaff.score.left);
}

const midiResult = parseMidi(midi);
check("MIDI parses", midiResult.ok, midiResult);
if (midiResult.ok) {
  check("MIDI tempo", midiResult.score.bpm === 120, midiResult.score.bpm);
  check(
    "MIDI pitches",
    midiResult.score.notes.map((note) => note.midi).join(",") === "60,64",
    midiResult.score.notes,
  );
  check(
    "MIDI durations",
    midiResult.score.notes.map((note) => note.beats).join(",") === "1,1",
    midiResult.score.notes,
  );
}

const abc = parseAbc("X:1\nM:6/8\nL:1/8\nK:G\nD>E D B,3");
check("ABC parses", abc.ok, abc);
if (abc.ok) {
  check(
    "ABC broken rhythm (1.5 / 0.5 pair)",
    abc.score.notes.map((note) => note.beats).join(",") === "0.75,0.25,0.5,1.5",
    abc.score.notes,
  );
}

const dorian = parseAbc("X:1\nM:4/4\nL:1/4\nK:Ddor\nD E F G");
check("ABC dorian parses", dorian.ok, dorian);
if (dorian.ok) {
  check(
    "ABC dorian keeps F natural",
    dorian.score.notes[2]?.midi === 65,
    dorian.score.notes,
  );
}

process.exit(failed === 0 ? 0 : 1);
