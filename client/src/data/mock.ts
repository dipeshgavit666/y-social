export type User = {
  id: string
  name: string
  handle: string
  initials: string
  tint: string
  verified?: boolean
}

export type Post = {
  id: string
  author: User
  time: string
  createdAt: number
  content: string
  tags?: string[]
  media?: { gradient: string; label?: string; ratio?: string }
  replies: number
  reposts: number
  likes: number
  views: string
}

export const currentUser: User = {
  id: 'u-self',
  name: 'Aarav Mehta',
  handle: 'aaravm',
  initials: 'AM',
  tint: 'from-orange-400 to-rose-500',
  verified: true,
}

const users: Record<string, User> = {
  hitesh: {
    id: 'u-hitesh',
    name: 'Hitesh Choudhary',
    handle: 'hiteshdotcom',
    initials: 'HC',
    tint: 'from-amber-400 to-orange-500',
    verified: true,
  },
  piyush: {
    id: 'u-piyush',
    name: 'Piyush Garg',
    handle: 'piyushgarg_dev',
    initials: 'PG',
    tint: 'from-sky-400 to-indigo-500',
    verified: true,
  },
  design: {
    id: 'u-design',
    name: 'Chai Design',
    handle: 'chaidesign',
    initials: 'CD',
    tint: 'from-emerald-400 to-teal-500',
  },
  threads: {
    id: 'u-mira',
    name: 'Mira Nair',
    handle: 'mirabuilds',
    initials: 'MN',
    tint: 'from-fuchsia-400 to-purple-500',
    verified: true,
  },
  kai: {
    id: 'u-kai',
    name: 'Kai Tanaka',
    handle: 'kaicodes',
    initials: 'KT',
    tint: 'from-cyan-400 to-blue-500',
  },
}

const now = Date.now()
const min = 60 * 1000
const hr = 60 * min

export const feed: Post[] = [
  {
    id: 'p1',
    author: users.hitesh,
    time: '2m',
    createdAt: now - 2 * min,
    content:
      'Shipped a new lesson on state machines today. The trick that finally clicked for me: draw the states on paper before writing a single line of code. The diagram becomes the spec.',
    tags: ['buildinpublic', 'react'],
    replies: 128,
    reposts: 342,
    likes: 2841,
    views: '182K',
  },
  {
    id: 'p2',
    author: users.threads,
    time: '18m',
    createdAt: now - 18 * min,
    content:
      'Liquid glass is more than a blur. The depth comes from three layers: the frosted surface, a thin bright edge on top, and a soft drop shadow underneath. Miss the edge and it looks like fog.',
    media: {
      gradient:
        'radial-gradient(circle at 30% 20%, #f9b16e 0%, transparent 45%), radial-gradient(circle at 80% 80%, #7c3aed 0%, transparent 50%), linear-gradient(135deg, #0f172a, #1e293b)',
      label: 'glass experiment',
      ratio: 'aspect-[16/9]',
    },
    replies: 96,
    reposts: 210,
    likes: 5210,
    views: '310K',
  },
  {
    id: 'p3',
    author: users.piyush,
    time: '41m',
    createdAt: now - 41 * min,
    content:
      'Unpopular opinion: your side project does not need a design system on day one. Ship ugly, learn fast, then systematize the parts that survive. Premature polish is just procrastination.',
    tags: ['startup'],
    replies: 214,
    reposts: 88,
    likes: 1902,
    views: '95K',
  },
  {
    id: 'p4',
    author: users.design,
    time: '1h',
    createdAt: now - 1 * hr,
    content:
      'A quiet UI is a confident UI. Warm near-black background, white type, one cream accent per paragraph. Restraint reads as premium. Everything else is noise.',
    media: {
      gradient:
        'radial-gradient(circle at 70% 30%, #fbbf24 0%, transparent 40%), linear-gradient(160deg, #1c1917, #292524)',
      label: 'chaicode look',
      ratio: 'aspect-[4/3]',
    },
    replies: 42,
    reposts: 130,
    likes: 3301,
    views: '140K',
  },
  {
    id: 'p5',
    author: users.kai,
    time: '3h',
    createdAt: now - 3 * hr,
    content:
      'Spent the morning replacing three useEffect calls with a single derived value. The component got shorter by 40 lines and stopped flickering. Derive, do not sync.',
    tags: ['react', 'tips'],
    replies: 67,
    reposts: 154,
    likes: 2210,
    views: '88K',
  },
]

export const trends = [
  { topic: 'Technology', title: '#LiquidGlass', posts: '12.4K posts' },
  { topic: 'Trending in India', title: 'ChaiCode', posts: '9,812 posts' },
  { topic: 'Programming', title: '#React19', posts: '6,205 posts' },
  { topic: 'Design', title: 'Glassmorphism', posts: '4,730 posts' },
  { topic: 'Technology', title: '#BuildInPublic', posts: '3,108 posts' },
]

export const suggestions: User[] = [users.design, users.kai, users.threads]
