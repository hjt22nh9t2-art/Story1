/**
 * Zentrales Datenmodell von BOXCLUB.
 * Alles, was gespeichert wird, läuft durch diese Schemas (Zod) – dadurch
 * kann das Seriengedächtnis nie in einen ungültigen Zustand geraten.
 */
import { z } from 'zod';

/* ------------------------------------------------------------------ Figuren */

export const HAIR_STYLES = ['glatze', 'haarkranz', 'stoppel', 'kurz', 'zurueckgegelt', 'locken', 'irokese', 'zopf', 'afro', 'dutt', 'seitenscheitel', 'tolle'] as const;
export const FACIAL_HAIR = ['keiner', 'schnurrbart', 'walross', 'vollbart', 'stoppeln', 'kinnbart', 'koteletten'] as const;
export const BUILDS = ['schmal', 'athletisch', 'stämmig', 'schwer', 'muskulös'] as const;
export const TOPS = ['trainingsjacke', 'tanktop', 'tshirt', 'hoodie', 'hemd', 'sakko', 'strickjacke', 'jumpsuit', 'lederjacke', 'uniform'] as const;
export const BOTTOMS = ['trainingshose', 'boxershorts', 'jeans', 'stoffhose', 'latzhose', 'schlaghose', 'rock'] as const;
export const NOSES = ['klein', 'rund', 'breit', 'krumm', 'spitz'] as const;
export const BROWS = ['dünn', 'buschig', 'streng'] as const;
export const ACCESSORIES = ['muetze', 'brille', 'pfeife', 'handtuch', 'stirnband', 'handschuhe', 'narbe', 'klemmbrett', 'goldkette', 'pflaster', 'schluesselbund', 'kopfhoerer', 'zahnstocher', 'tattoo', 'rasurlinie', 'mikrofon', 'armymuetze'] as const;
export const AGE_LOOKS = ['jung', 'erwachsen', 'alt'] as const;

const hex = z.string().regex(/^#[0-9a-fA-F]{6}$/, 'Farbe als #RRGGBB');

/** Das feste Aussehen einer Figur. Daraus zeichnet der Renderer die Figur – immer identisch. */
export const CharacterLookSchema = z.object({
  skin: hex,
  hair: z.object({ style: z.enum(HAIR_STYLES), color: hex }),
  facialHair: z.object({ style: z.enum(FACIAL_HAIR), color: hex }),
  brows: z.enum(BROWS),
  eyeColor: hex,
  nose: z.enum(NOSES),
  cauliflowerEar: z.boolean(),
  build: z.enum(BUILDS),
  ageLook: z.enum(AGE_LOOKS),
  top: z.object({ type: z.enum(TOPS), color: hex, accent: hex, print: z.string().max(12).default('') }),
  bottom: z.object({ type: z.enum(BOTTOMS), color: hex, accent: hex }),
  shoes: hex,
  gloves: hex,
  accessories: z.array(z.enum(ACCESSORIES)).default([]),
});
export type CharacterLook = z.infer<typeof CharacterLookSchema>;

export const ROLES = ['gruender', 'trainer', 'boxer', 'mitarbeiter', 'mitglied', 'rivale', 'sponsor', 'nebenfigur'] as const;
export const CHAR_STATUS = ['aktiv', 'verletzt', 'kandidat', 'gast', 'ausgetreten'] as const;

export const CharacterSchema = z.object({
  id: z.string().regex(/^[a-z0-9-]+$/),
  name: z.string().min(2),
  nickname: z.string().default(''),
  role: z.enum(ROLES),
  roleTitle: z.string(), // z. B. „Vereinsgründer“, „Cheftrainerin“
  status: z.enum(CHAR_STATUS),
  age: z.number().int().min(8).max(99),
  heightCm: z.number().int().min(140).max(215),
  weightKg: z.number().int().min(40).max(160),
  weightClass: z.string().default(''),
  personality: z.string(),
  background: z.string(),
  speechStyle: z.string(),
  strengths: z.array(z.string()),
  weaknesses: z.array(z.string()),
  goal: z.string(),
  catchphrase: z.string().default(''),
  stats: z.object({ technik: z.number(), kraft: z.number(), kondition: z.number(), disziplin: z.number() }).optional(),
  record: z.object({ siege: z.number().int(), niederlagen: z.number().int(), unentschieden: z.number().int() }).default({ siege: 0, niederlagen: 0, unentschieden: 0 }),
  voice: z.object({
    elevenlabsVoiceId: z.string().default(''),
    openaiVoice: z.string().default('onyx'),
    instructions: z.string().default(''),
    /** Tonhöhe der Demo-„Brabbelstimme“, falls keine echte TTS konfiguriert ist */
    demoPitch: z.number().default(1),
    /** ElevenLabs-Modell dieser Stimme (leer = Standard aus .env) */
    elevenlabsModel: z.string().default(''),
    /** Etablierte Stimme: Änderung nur mit ausdrücklicher Bestätigung */
    locked: z.boolean().default(false),
    note: z.string().default(''),
    /** Produktionsstimme über Speko (Anbieter-unabhängig) – hat Vorrang vor elevenlabsVoiceId */
    speko: z.object({ provider: z.string(), model: z.string(), voice: z.string(), label: z.string().default('') }).nullable().default(null),
  }),
  look: CharacterLookSchema,
  /** Folge, in der die Figur erstmals vorkam (null = noch nie gezeigt) */
  firstEpisode: z.number().int().nullable().default(null),
  /** Sobald eine Figur veröffentlicht wurde, ist ihr Aussehen gesperrt. */
  lookLocked: z.boolean().default(false),
  lookHistory: z.array(z.object({ episode: z.number().int(), reason: z.string() })).default([]),
  conceptImage: z.string().default(''),
  notes: z.string().default(''),
});
export type Character = z.infer<typeof CharacterSchema>;

/* --------------------------------------------------------------------- Orte */

export const LOCATION_KEYS = ['halle', 'ring', 'empfang', 'buero', 'umkleide', 'strasse', 'eventhalle', 'rivalengym', 'grosshalle', 'neuehalle'] as const;
export const LocationSchema = z.object({
  id: z.enum(LOCATION_KEYS),
  name: z.string(),
  description: z.string(),
  unlocked: z.boolean(),
});
export type Location = z.infer<typeof LocationSchema>;

/* ------------------------------------------------------------------ Verein */

export const EquipmentSchema = z.object({
  id: z.string(),
  name: z.string(),
  count: z.number().int().min(0),
  condition: z.number().min(0).max(100),
});

export const FightSchema = z.object({
  id: z.string(),
  episode: z.number().int(),
  boxerId: z.string(),
  opponent: z.string(),
  opponentClub: z.string(),
  event: z.string(),
  result: z.enum(['sieg', 'niederlage', 'unentschieden', 'abgesagt']),
  method: z.string().default(''),
});

export const DecisionOptionSchema = z.object({
  key: z.enum(['A', 'B', 'C', 'D']),
  label: z.string(),
  consequenceHint: z.string().default(''),
  /** Maschinenlesbarer Plan, den der Demo-Generator versteht, z. B. "verpflichten:emre-yildiz" */
  plan: z.string().default(''),
});

export const DecisionSchema = z.object({
  id: z.string(),
  episode: z.number().int(),
  question: z.string(),
  options: z.array(DecisionOptionSchema).min(2).max(4),
  status: z.enum(['offen', 'entschieden', 'umgesetzt']),
  winner: z.enum(['A', 'B', 'C', 'D']).nullable().default(null),
  votes: z.record(z.string(), z.number()).default({}),
  note: z.string().default(''),
  resolvedInEpisode: z.number().int().nullable().default(null),
});
export type Decision = z.infer<typeof DecisionSchema>;

export const StorylineSchema = z.object({
  id: z.string(),
  title: z.string(),
  status: z.enum(['offen', 'abgeschlossen']),
  startedEpisode: z.number().int(),
  updates: z.array(z.object({ episode: z.number().int(), text: z.string() })),
});

export const ClubStateSchema = z.object({
  clubName: z.string(),
  city: z.string(),
  address: z.string(),
  founded: z.string(),
  money: z.number(),
  monthlyCosts: z.number(),
  monthlyIncome: z.number(),
  members: z.number().int().min(0),
  reputation: z.number().min(0).max(100),
  facilityCondition: z.number().min(0).max(100),
  equipment: z.array(EquipmentSchema),
  fights: z.array(FightSchema),
  rivalries: z.array(z.object({ id: z.string(), club: z.string(), leader: z.string(), intensity: z.number().min(0).max(10), since: z.number().int(), notes: z.string() })),
  sponsors: z.array(z.object({ name: z.string(), amountPerMonth: z.number(), since: z.number().int() })),
  storylines: z.array(StorylineSchema),
  decisions: z.array(DecisionSchema),
  chapter: z.string(),
  timeline: z.array(z.object({ episode: z.number().int(), text: z.string() })),
  lastEpisode: z.number().int(),
  nextEpisodeNote: z.string().default(''),
  /** Anstehende Veranstaltung (z. B. Kampfabend) inkl. Community-Sitzplätzen */
  /** Community-Mechaniken (spielerisch – keine echten TikTok-Einnahmen) */
  community: z.object({
    /** Follower-Gesamtstand laut Produzent (null = unbekannt) */
    followers: z.number().int().nullable().default(null),
    /** Likes-Gesamtstand laut Produzent (null = unbekannt) */
    likes: z.number().int().nullable().default(null),
    /** 1 Like = X € symbolisch für die Vereinskasse */
    likeEuroRate: z.number().default(2),
    /** Likes, die bereits als Geld in die Kasse gebucht wurden */
    likesBooked: z.number().int().default(0),
  }).default({ followers: null, likes: null, likeEuroRate: 2, likesBooked: 0 }),
  /** Getrennte Konten (ab Folge 7): symbolische Like-Kasse und fiktiver Story-Fonds (Unterstützung innerhalb der Geschichte) */
  accounts: z.object({
    /** Summe der symbolisch gebuchten Likes (1 Like = likeEuroRate €) – keine echten Einnahmen */
    likeKasse: z.number().default(0),
    /** Fiktive Gelder aus der Serienhandlung (Koffer usw.) – nie als echte Zahlung werten */
    storyFonds: z.array(z.object({ id: z.string(), source: z.string(), amount: z.number(), status: z.enum(['eingegangen', 'angekuendigt']), episode: z.number().int(), note: z.string().default('') })).default([]),
  }).default({ likeKasse: 0, storyFonds: [] }),
  /** Performance-Tracking pro Folge – nur echte, vom Produzenten gemeldete Zahlen */
  /** Angebote aus Kommentaren (Sponsoring/Spenden) – bleiben offen bis zur echten Bestätigung */
  offers: z.array(z.object({
    id: z.string(),
    source: z.string(),
    content: z.string(),
    status: z.enum(['offen', 'bestaetigt', 'abgelehnt', 'zurueckgezogen']),
    storyCondition: z.string().default(''),
    episode: z.number().int(),
    note: z.string().default(''),
  })).default([]),
  metrics: z.array(z.object({
    episode: z.number().int(),
    reportedAt: z.string(),
    views: z.number().nullable().default(null),
    likes: z.number().nullable().default(null),
    comments: z.number().nullable().default(null),
    shares: z.number().nullable().default(null),
    newFollowers: z.number().nullable().default(null),
    followersTotal: z.number().nullable().default(null),
    avgWatchSec: z.number().nullable().default(null),
    avgWatchedPct: z.number().nullable().default(null),
    fullViewsPct: z.number().nullable().default(null),
    note: z.string().default(''),
  })).default([]),
  upcomingEvent: z.object({
    name: z.string(),
    locationId: z.string(),
    kind: z.string(),
    boxerId: z.string(),
    seats: z.number().int(),
    seatsFilled: z.number().int(),
    daysLeft: z.number().int(),
    cost: z.number(),
    announcedEpisode: z.number().int(),
    note: z.string().default(''),
  }).nullable().default(null),
});
export type ClubState = z.infer<typeof ClubStateSchema>;

/* --------------------------------------------------------- Zustandsänderungen */

/**
 * Jede Veränderung am Verein läuft über eine solche Operation. Sie wird beim
 * Veröffentlichen einer Folge angewendet und in der Folge protokolliert.
 */
export const STATE_OPS = [
  'geld', 'mitglieder', 'ruf', 'zustand_halle', 'figur_status', 'ausruestung', 'ausruestung_zustand',
  'kampf', 'rivalitaet', 'handlung', 'sponsor', 'ort_freischalten', 'kapitel', 'laufende_kosten', 'einnahmen', 'veranstaltung', 'plaetze', 'countdown', 'follower', 'likes', 'kennzahlen', 'angebot', 'konto',
] as const;
export const StateChangeSchema = z.object({
  op: z.enum(STATE_OPS),
  /** Zahlwert (Euro, Delta, Anzahl …) */
  amount: z.number().default(0),
  /** Figur, Ausrüstungs-ID, Orts-ID, Handlungsstrang-ID … */
  target: z.string().default(''),
  /** neuer Status / Name / Text */
  value: z.string().default(''),
  reason: z.string().default(''),
});
export type StateChange = z.infer<typeof StateChangeSchema>;

/* ---------------------------------------------------------------- Episoden */

export const EMOTIONS = ['neutral', 'froh', 'wuetend', 'traurig', 'ueberrascht', 'entschlossen', 'verlegen', 'stolz'] as const;
export const ACTIONS = ['keine', 'zeigen', 'schlagen', 'arme_verschraenkt', 'kopfschuetteln', 'jubeln', 'seufzen', 'auftritt', 'pratzen', 'achselzucken', 'nicken', 'faust_heben'] as const;
export const SHOTS = ['totale', 'halbnah', 'nah', 'schwenk', 'zoom', 'dolly'] as const;
export const BEATS = ['einstieg', 'vorstellung', 'handlung', 'entwicklung', 'entscheidung'] as const;
export const POSITIONS = ['ganz_links', 'links', 'mitte', 'rechts', 'ganz_rechts'] as const;
export const MUSIC = ['aufbruch', 'spannung', 'gefuehl', 'training', 'komisch'] as const;
export const SFX = ['glocke', 'schlag', 'sandsack', 'tuer', 'kasse', 'muenzen', 'whoosh', 'publikum', 'pfiff', 'telefon', 'kratzer', 'trommelwirbel', 'stempel', 'krach', 'quietschen'] as const;

export const LineSchema = z.object({
  id: z.string(),
  /** Figur-ID oder "erzaehler" */
  speaker: z.string(),
  text: z.string().min(1),
  emotion: z.enum(EMOTIONS).default('neutral'),
  action: z.enum(ACTIONS).default('keine'),
  sfx: z.enum(SFX).nullable().default(null),
  /** zusätzliche Pause nach der Zeile in Sekunden */
  pauseAfter: z.number().min(0).max(3).default(0.25),
  /** Stille vor der Zeile (z. B. damit eine Aktion zuerst wirkt) */
  delayBefore: z.number().min(0).max(5).default(0),
  audio: z
    .object({ file: z.string(), durationSec: z.number(), provider: z.string() })
    .nullable()
    .default(null),
});
export type Line = z.infer<typeof LineSchema>;

export const SceneSchema = z.object({
  id: z.string(),
  beat: z.enum(BEATS),
  location: z.enum(LOCATION_KEYS),
  shot: z.enum(SHOTS),
  cast: z.array(z.object({
    characterId: z.string(), position: z.enum(POSITIONS), facing: z.enum(['links', 'rechts']).default('rechts'),
    /** Daueraktion, solange die Figur nicht spricht (z. B. Sandsack schlagen) */
    action: z.enum(ACTIONS).default('keine'),
  })),
  lines: z.array(LineSchema).min(1),
  /** Einblendung, z. B. „KONTOSTAND: 500 €“ */
  overlay: z.string().default(''),
  music: z.enum(MUSIC).default('aufbruch'),
  /** Regieanweisung (nur zur Info) */
  direction: z.string().default(''),
  /** Arena-Sitzplätze in dieser Szene: von → bis (animiert); null = keine Anzeige */
  seats: z.object({ from: z.number(), to: z.number(), total: z.number().default(100), hud: z.boolean().default(true), goal: z.number().nullable().default(null) }).nullable().default(null),
  /** Bildwirkung der Szene, z. B. Traumsequenz */
  fx: z.enum(['traum', 'tueren']).nullable().default(null),
  /** Vereinskassen-Anzeige (symbolisch): Betrag + Euro pro Like – keine erfundenen Like-Zahlen */
  kasse: z.object({ amount: z.number(), perLike: z.number().default(2), from: z.number().nullable().default(null), likeGoal: z.number().nullable().default(null), label: z.string().default('VEREINSKASSE') }).nullable().default(null),
  /** Kommentar-Karte (anonymisiert), z. B. Sponsorangebot aus den Kommentaren */
  comment: z.object({ author: z.string().default('Ein Zuschauer'), text: z.string(), tag: z.string().default('KOMMENTAR – NOCH NICHT BESTÄTIGT') }).nullable().default(null),
  /** Szenen-Requisiten, z. B. ein Sandsack, der abreißt */
  props: z.array(z.object({
    type: z.enum(['sandsack', 'kiste', 'koffer', 'goldkoffer', 'ausruestung', 'holzpuppe']),
    x: z.number(),
    /** Höhe des Bodenpunkts (nur kiste/koffer/ausruestung/holzpuppe), Standard = Boden */
    y: z.number().nullable().default(null),
    /** Größe (Skalierung) */
    scale: z.number().default(1),
    /** Aufschrift (Kiste) */
    label: z.string().default(''),
    /** Sekunde, ab der Kiste/Koffer geöffnet wird; null = zu */
    openAt: z.number().nullable().default(null),
    /** Sekunde (relativ zur Szene), in der der Sandsack abreißt; null = hängt */
    fallAt: z.number().nullable().default(null),
    /** liegt bereits am Boden */
    fallen: z.boolean().default(false),
    color: z.string().default('#7c2b26'),
    /** schwingt (wurde getroffen) ab Sekunde */
    hitAt: z.number().nullable().default(null),
  })).default([]),
  /** Abweichungen der Kulisse in dieser Szene (z. B. ein Sandsack ist abgerissen) */
  setOverrides: z.object({ sandbags: z.number().int().optional(), condition: z.number().optional(), hasNewRing: z.boolean().optional(), mirrorOk: z.boolean().optional() }).default({}),
  /** Renovierungs-Überblendung: Kulisse wechselt von „from“ zu setOverrides (Wischeffekt mit Farbrolle) */
  renovate: z.object({ from: z.object({ sandbags: z.number().int().optional(), condition: z.number().optional(), hasNewRing: z.boolean().optional(), mirrorOk: z.boolean().optional() }), at: z.number().default(1), dur: z.number().default(2.2) }).nullable().default(null),
});
export type Scene = z.infer<typeof SceneSchema>;

export const EPISODE_STATUS = ['entwurf', 'vertont', 'gerendert', 'veroeffentlicht'] as const;

export const EpisodeSchema = z.object({
  id: z.string(),
  number: z.number().int().min(1),
  title: z.string(),
  status: z.enum(EPISODE_STATUS),
  createdAt: z.string(),
  publishedAt: z.string().nullable().default(null),
  generator: z.string(),
  userIdeas: z.string().default(''),
  /** Entscheidung der Community, die diese Folge umsetzt */
  resolvesDecisionId: z.string().nullable().default(null),
  hook: z.string(),
  summary: z.string(),
  scenes: z.array(SceneSchema).min(1),
  decision: z.object({ question: z.string(), options: z.array(DecisionOptionSchema).min(2).max(4) }),
  cliffhanger: z.string().default(''),
  stateChanges: z.array(StateChangeSchema).default([]),
  newCharacterIds: z.array(z.string()).default([]),
  socialCaption: z.string().default(''),
  hashtags: z.array(z.string()).default([]),
  /** Titeleinblendung: groß (Standard) oder klein, wenn der Hook selbst Text zeigt */
  titleCard: z.enum(['gross', 'klein']).default('gross'),
  /** Endtafel: klassische Abstimmung oder Arena-/Follower-Aufruf */
  endCard: z.object({
    type: z.enum(['abstimmung', 'arena']),
    headline: z.string().default(''),
    lines: z.array(z.string()).default([]),
    seatsFilled: z.number().default(0),
    seatsTotal: z.number().default(100),
    seatsGoal: z.number().nullable().default(null),
  }).default({ type: 'abstimmung', headline: '', lines: [], seatsFilled: 0, seatsTotal: 100, seatsGoal: null }),
  video: z.object({ file: z.string(), poster: z.string(), renderedAt: z.string(), durationSec: z.number() }).nullable().default(null),
});
export type Episode = z.infer<typeof EpisodeSchema>;
/** Eingabeform (Defaults optional) – für handgeschriebene Drehbücher */
export type EpisodeInput = z.input<typeof EpisodeSchema>;

export const LocationsSchema = z.array(LocationSchema);
export const CharactersSchema = z.array(CharacterSchema);
