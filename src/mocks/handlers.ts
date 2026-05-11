import { http, HttpResponse, delay } from 'msw';
import type { Note, ExtractedTask, DailySummary } from '@/types/note';
import type { User, UserStats } from '@/types/user';
import type { ChatMessage, Conversation } from '@/types/chat';

const BASE = '/api/v1';

const mockUser: User = {
  id: 'u1',
  name: 'Alex Johnson',
  email: 'alex@example.com',
  createdAt: '2024-01-01T00:00:00Z',
};

const mockNotes: Note[] = [
  {
    id: 'n1',
    title: 'Building a second brain system',
    content: 'The concept of a second brain involves externalizing knowledge so that your biological brain is freed up for higher-order thinking. Key tools: note-taking, tagging, linking.',
    sourceType: 'text',
    tags: [{ id: 't1', label: 'productivity' }, { id: 't2', label: 'PKM' }],
    tasks: [
      { id: 'task1', text: 'Set up note capture workflow', status: 'pending' },
      { id: 'task2', text: 'Review Tiago Forte building a second brain', status: 'done' },
    ],
    summary: 'Overview of second brain concepts focusing on knowledge externalization.',
    topics: ['productivity', 'knowledge management'],
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'n2',
    title: 'Meeting notes — Q1 planning',
    content: 'Discussed roadmap priorities. Focus on user onboarding and AI features. Need to finalize design system by end of month.',
    sourceType: 'text',
    tags: [{ id: 't3', label: 'work' }, { id: 't4', label: 'meeting' }],
    tasks: [{ id: 'task3', text: 'Finalize design system', status: 'pending' }],
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'n3',
    title: 'Article: The anatomy of great UI',
    content: 'Great UI is invisible. Users should focus on the task, not the interface.',
    sourceType: 'link',
    linkUrl: 'https://example.com/great-ui',
    tags: [{ id: 't5', label: 'design' }],
    tasks: [],
    createdAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'n4',
    title: 'Voice memo — book idea',
    content: 'A book about how AI changes personal productivity. Focus on augmentation not replacement.',
    sourceType: 'voice',
    tags: [{ id: 't6', label: 'idea' }, { id: 't7', label: 'book' }],
    tasks: [],
    createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: 'n5',
    title: 'Research paper on vector embeddings',
    content: 'Vector embeddings allow semantic similarity search. Critical for building RAG pipelines.',
    sourceType: 'pdf',
    tags: [{ id: 't8', label: 'AI' }, { id: 't9', label: 'research' }],
    tasks: [{ id: 'task4', text: 'Implement vector search in SecondMind', status: 'pending' }],
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
];

const mockTasks: ExtractedTask[] = mockNotes.flatMap((n) =>
  n.tasks.filter((t) => t.status === 'pending')
);

const mockSummary: DailySummary = {
  text: "Today you captured 3 notes. Key themes: productivity systems, meeting notes, and design thinking. You have 3 pending tasks, including finalizing the design system. Your most active topic is knowledge management.",
  generatedAt: new Date().toISOString(),
};

const mockConversations: Conversation[] = [
  {
    id: 'c1',
    title: 'Productivity discussion',
    lastMessage: 'Tell me about my second brain notes',
    createdAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
    updatedAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
  },
];

const mockMessages: Record<string, ChatMessage[]> = {
  c1: [
    {
      id: 'm1',
      role: 'user',
      content: 'What did I capture about second brain?',
      createdAt: new Date(Date.now() - 60 * 60 * 1000).toISOString(),
    },
    {
      id: 'm2',
      role: 'assistant',
      content: "Based on your notes, you've been exploring the concept of a second brain as a system for externalizing knowledge. You noted that it frees your biological brain for higher-order thinking. You also have a pending task to set up your note capture workflow.",
      sources: [{ noteId: 'n1', noteTitle: 'Building a second brain system', snippet: 'The concept of a second brain involves...' }],
      createdAt: new Date(Date.now() - 59 * 60 * 1000).toISOString(),
    },
  ],
};

const mockStats: UserStats = {
  totalNotes: mockNotes.length,
  totalTasks: mockTasks.length,
  searchesRun: 12,
};

export const handlers = [
  // Auth
  http.post(`${BASE}/auth/login`, async () => {
    await delay(600);
    return HttpResponse.json({ user: mockUser, token: 'mock-token-abc123' });
  }),
  http.post(`${BASE}/auth/signup`, async () => {
    await delay(800);
    return HttpResponse.json({ user: mockUser, token: 'mock-token-abc123' });
  }),
  http.get(`${BASE}/auth/me`, async () => {
    await delay(200);
    return HttpResponse.json(mockUser);
  }),

  // Notes
  http.get(`${BASE}/notes`, async ({ request }) => {
    await delay(400);
    const url = new URL(request.url);
    const limit = parseInt(url.searchParams.get('limit') ?? '10');
    return HttpResponse.json(mockNotes.slice(0, limit));
  }),
  http.get(`${BASE}/notes/today-count`, async () => {
    await delay(200);
    return HttpResponse.json({ count: 3 });
  }),
  http.get(`${BASE}/notes/:id`, async ({ params }) => {
    await delay(300);
    const note = mockNotes.find((n) => n.id === params.id);
    if (!note) return new HttpResponse(null, { status: 404 });
    return HttpResponse.json({ ...note, relatedNotes: mockNotes.filter((n) => n.id !== params.id).slice(0, 2).map((n) => ({ id: n.id, title: n.title })) });
  }),
  http.post(`${BASE}/notes`, async ({ request }) => {
    await delay(500);
    const body = await request.json() as Record<string, unknown>;
    const newNote: Note = {
      id: `n${Date.now()}`,
      title: (body.title as string) ?? 'Untitled',
      content: body.content as string,
      sourceType: (body.sourceType as Note['sourceType']) ?? 'text',
      tags: [],
      tasks: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    mockNotes.unshift(newNote);
    return HttpResponse.json(newNote, { status: 201 });
  }),
  http.post(`${BASE}/notes/:id/process`, async () => {
    await delay(1000);
    return HttpResponse.json({ status: 'processing' });
  }),
  http.delete(`${BASE}/notes/:id`, async ({ params }) => {
    await delay(400);
    const idx = mockNotes.findIndex((n) => n.id === params.id);
    if (idx !== -1) mockNotes.splice(idx, 1);
    return new HttpResponse(null, { status: 204 });
  }),

  // AI
  http.get(`${BASE}/ai/daily-summary`, async () => {
    await delay(600);
    return HttpResponse.json(mockSummary);
  }),

  // Tasks
  http.get(`${BASE}/tasks`, async () => {
    await delay(300);
    return HttpResponse.json(mockTasks);
  }),

  // Search
  http.get(`${BASE}/search`, async ({ request }) => {
    await delay(500);
    const q = new URL(request.url).searchParams.get('q')?.toLowerCase() ?? '';
    const results = mockNotes
      .filter((n) => n.title.toLowerCase().includes(q) || n.content.toLowerCase().includes(q))
      .map((n) => ({
        id: n.id,
        title: n.title,
        snippet: n.content.slice(0, 120),
        tags: n.tags,
        createdAt: n.createdAt,
        sourceType: n.sourceType,
        similarityScore: 0.7 + Math.random() * 0.3,
      }));
    return HttpResponse.json(results);
  }),

  // Chat
  http.get(`${BASE}/chat/conversations`, async () => {
    await delay(300);
    return HttpResponse.json(mockConversations);
  }),
  http.get(`${BASE}/chat/conversations/:id/messages`, async ({ params }) => {
    await delay(300);
    return HttpResponse.json(mockMessages[params.id as string] ?? []);
  }),
  http.post(`${BASE}/chat/messages`, async ({ request }) => {
    await delay(1200);
    const body = await request.json() as { content: string };
    const reply: ChatMessage = {
      id: `m${Date.now()}`,
      role: 'assistant',
      content: `Based on your notes, here is what I found about "${body.content}": You have several relevant notes that touch on this topic. Your most relevant note is about building a second brain system, which discusses knowledge externalization and productivity.`,
      sources: [{ noteId: 'n1', noteTitle: 'Building a second brain system', snippet: 'The concept of a second brain...' }],
      createdAt: new Date().toISOString(),
    };
    return HttpResponse.json(reply);
  }),

  // Users
  http.get(`${BASE}/users/me`, async () => {
    await delay(200);
    return HttpResponse.json(mockUser);
  }),
  http.get(`${BASE}/users/me/stats`, async () => {
    await delay(300);
    return HttpResponse.json(mockStats);
  }),
  http.patch(`${BASE}/users/me`, async ({ request }) => {
    await delay(400);
    const body = await request.json() as Partial<User>;
    return HttpResponse.json({ ...mockUser, ...body });
  }),
  http.delete(`${BASE}/users/me`, async () => {
    await delay(500);
    return new HttpResponse(null, { status: 204 });
  }),
];
