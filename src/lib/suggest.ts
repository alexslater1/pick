export interface Suggestion {
  title: string;
  artist: string;
}

// Words that say a video is a lesson, and words often found beside them
const LESSON_WORDS = new Set(
  "guitar tutorial tutorials lesson lessons tab tabs tablature chord chords cover playthrough acoustic fingerstyle fingerpicking beginner beginners tuning capo".split(
    " ",
  ),
);
const FILLER_WORDS = new Set(
  "easy simple super full free electric strumming on-screen onscreen with w/ and & + for".split(
    " ",
  ),
);
// Only removed in brackets, as they can end a name, such as Roxy Music
const VIDEO_WORDS = new Set(
  "official music lyric lyrics video audio hd hq 4k".split(" "),
);

const EMOJI = /\p{Extended_Pictographic}|\p{Emoji_Modifier}|\u200D|\uFE0F/gu;
const HASHTAG = /#\p{L}[\p{L}\p{N}_]*/gu;
const BRACKETS = /\(([^()]*)\)|\[([^[\]]*)\]/g;
const DASH = /\s+[-–—]+\s*|\s*[-–—]+\s+/;
const HOW_TO_PLAY = /^(?:learn )?(?:how )?to play\b\s*/i;
const TUNING = /\s(?:in|with|w\/) (?:standard|drop|open) ?\S*(?: tuning)?/gi;
const TEACHER = /\b(tutorial|lesson|cover|tabs?) by\s.*$/i;
// Not "on guitar lesson", as the "on" may end the song's name
const ON_GUITAR =
  /\son (?:the )?(?:acoustic |electric |classical )?guitar\b(?! (?:tutorial|lesson|cover|tab|chord))/gi;
// Not the "by" in names like "Stand by Me"
const BY = /^(.+)\sby\s+(?!(?:me|you|my|your)\b)(.+)$/i;
const QUOTED = /["“”]([^"“”]+)["“”]/;

/**
 * The song and artist a tutorial's title seems to name, either of them empty
 * if it doesn't. "Song - Artist" and "Artist - Song" look the same, so the song
 * is taken to come first, as it more often does in tutorials.
 */
export function suggestSong(videoTitle: string): Suggestion {
  const [song = ""] = videoTitle
    .replace(EMOJI, " ")
    .replace(HASHTAG, " ")
    .replace(BRACKETS, (all, round, square) =>
      isAboutVideo(round ?? square) ? " " : all,
    )
    .split(/\s*(?:\||•|\/\/)\s*/)
    .map((section) => section.split(DASH).map(withoutLesson).filter(Boolean))
    .filter((parts) => parts.length > 0);
  if (!song) return { title: "", artist: "" };

  const quoted = song.findIndex((part) => QUOTED.test(part));
  if (quoted > 0) song.unshift(...song.splice(quoted, 1));

  const [first, second] = song;
  const by = second ? null : first.match(BY);
  const title = by ? by[1] : first;
  return {
    title: (title.match(QUOTED)?.[1] ?? title).trim(),
    artist: by ? by[2] : (second ?? ""),
  };
}

function isAboutVideo(text: string): boolean {
  const words = text.toLowerCase().split(/\s+/).filter(Boolean);
  return isAboutLesson(text) || words.every((word) => VIDEO_WORDS.has(word));
}

function isAboutLesson(text: string): boolean {
  const words = text
    .toLowerCase()
    .split(/[\s,]+/)
    .filter(Boolean);
  return (
    words.some((word) => LESSON_WORDS.has(word)) ||
    words.every((word) => FILLER_WORDS.has(word))
  );
}

/** Removes words like "How to play" and "Easy guitar lesson" from the ends. */
function withoutLesson(part: string): string {
  const [before, after] = part.split(/:\s+(.*)/);
  const named = after && isAboutLesson(before) ? after : part;
  const words = named
    .trim()
    .replace(HOW_TO_PLAY, "")
    .replace(TEACHER, "$1")
    .replace(TUNING, "")
    .replace(ON_GUITAR, "")
    .split(/\s+/);

  const plain = words.map((word) => word.toLowerCase().replace(/[,.!:]+$/, ""));
  const end =
    plain.findLastIndex(
      (word) => word && !LESSON_WORDS.has(word) && !FILLER_WORDS.has(word),
    ) + 1;
  // Filler on its own may be the song's name, as in "Easy"
  const isLesson = plain.slice(end).some((word) => LESSON_WORDS.has(word));
  return (isLesson ? words.slice(0, end) : words).join(" ");
}
