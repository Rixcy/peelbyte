export const stickers = {
  right: 'You’re absolutely right!',
  bot: 'Yes Bot',
  medal: 'A+ for agreeing',
  question: 'Great question!',
  thinking: 'Thinking…',
  vibe: 'Vibe coder',
  ship: 'Ship it',
  frog: 'Code mode',
  prod: 'Production fire',
  yolo: 'YOLO key',
  trust: 'Trust me',
  berry: 'Strawberry: 2 R’s',
  ghost: '404 ghost',
  melt: 'Meltdown',
  source: 'Source: I made it up',
  coffee: 'Coffee spill',
  grass: 'Touch grass',
  cat: 'Keyboard nap',
  ooo: 'Out of office',
  heart: 'One life left',
  final: 'Final FINAL',
  feature: 'It’s a feature',
  duck: 'Debugging duck',
  machine: 'Works on my machine',
  lgtm: 'LGTM',
  token: 'One token',
  brain: 'Overthinking',
  arcade: 'Out of tokens',
  limited: 'Rate limited',
  context: 'Context lost',
}

export type StickerId = keyof typeof stickers
export const stickerIds = Object.keys(stickers) as StickerId[]

type Pack = {
  name: string
  category: 'AI & LLMs' | 'Dev life'
  colour: string
  description: string
  designs: StickerId[]
}

const sheets = {
  'yes-bot': {
    name: 'People Pleaser',
    category: 'AI & LLMs',
    colour: '#ffbccc',
    description: 'You said “yes please” and the bot gave you an A+. Five little hits of unconditional approval.',
    designs: ['right', 'thinking', 'bot', 'question', 'medal'],
  },
  'vibe-coding': {
    name: 'Vibe Coding Club',
    category: 'Dev life',
    colour: '#b7ddff',
    description: 'Headphones on. Tests off. A little something for everyone who has ever shipped on vibes alone.',
    designs: ['vibe', 'prod', 'frog', 'ship', 'yolo'],
  },
  'hallucination-station': {
    name: 'Hallucination Station',
    category: 'AI & LLMs',
    colour: '#ffe48d',
    description: 'Two R’s in strawberry and a crystal ball for a bibliography. Five very confident wrong answers.',
    designs: ['trust', 'berry', 'ghost', 'source', 'melt'],
  },
  'log-off': {
    name: 'Log Off Club',
    category: 'Dev life',
    colour: '#bcebd1',
    description: 'Your last brain cell has logged off. Turn the laptop lid into a friendly reminder to join it.',
    designs: ['grass', 'coffee', 'cat', 'heart', 'ooo'],
  },
  'bug-bounty': {
    name: 'Bug Bounty',
    category: 'Dev life',
    colour: '#d6c3ff',
    description: 'A rubber duck, a suspiciously fast code review and the fifth final version. All in a day’s work.',
    designs: ['machine', 'final', 'duck', 'feature', 'lgtm'],
  },
  'token-burners': {
    name: 'Token Burners',
    category: 'AI & LLMs',
    colour: '#ffc99e',
    description: 'One tiny change, a whole context window and a three-hour wait for your limit to reset.',
    designs: ['arcade', 'brain', 'limited', 'context', 'token'],
  },
} satisfies Record<string, Pack>

export const packs = {
  ...sheets,
  'ai-double': {
    name: 'The AI Double Bill',
    category: 'AI & LLMs',
    colour: '#b6eceb',
    description: 'People Pleaser and Hallucination Station together. Your assistant agrees with you and has invented the sources to prove it.',
    designs: [...sheets['yes-bot'].designs, ...sheets['hallucination-station'].designs],
  },
  'dev-double': {
    name: 'Full Stack Pack',
    category: 'Dev life',
    colour: '#f4c4ed',
    description: 'Vibe Coding Club meets Bug Bounty. One sheet for shipping on Friday, another for fixing it on Monday.',
    designs: [...sheets['vibe-coding'].designs, ...sheets['bug-bounty'].designs],
  },
} satisfies Record<string, Pack>

export type PackId = keyof typeof packs
export const packIds = Object.keys(packs) as PackId[]

export const inks = {
  Lemon: '#ffdf50',
  Lilac: '#c5b1ff',
  Mint: '#97edc6',
  Bubblegum: '#ff93c7',
  Sky: '#9cd7ff',
}
export const shapes = ['Speech', 'Badge', 'Label'] as const
export type Custom = {
  kind: 'custom'
  text: string
  ink: keyof typeof inks
  shape: typeof shapes[number]
}
export type Product = { kind: 'pack'; id: PackId } | { kind: 'repeat'; id: StickerId } | Custom

export function productName(item: Product) {
  switch (item.kind) {
    case 'pack': return packs[item.id].name
    case 'repeat': return stickers[item.id]
    case 'custom': return `“${item.text}”`
  }
}

export function stickerCount(item: Product) {
  switch (item.kind) {
    case 'pack': return packs[item.id].designs.length
    case 'repeat': return 5
    case 'custom': return 10
  }
}
