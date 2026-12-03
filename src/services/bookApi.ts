export interface SearchBookResult {
  id: string;
  title: string;
  author: string;
  coverUrl: string;
  pageCount: number;
  publishedYear: number | string;
  genre: string;
  description?: string;
  subjects?: string[];
  isbn?: string;
}

// In-memory cache to avoid duplicate network fetches
const searchCache = new Map<string, SearchBookResult[]>();

// Curated fallbacks across popular genres for instant discovery or offline mode
export const CURATED_GENRE_BOOKS: Record<string, SearchBookResult[]> = {
  Fantasy: [
    {
      id: 'ol-fan-1',
      title: 'The Name of the Wind',
      author: 'Patrick Rothfuss',
      coverUrl: 'https://covers.openlibrary.org/b/id/11149457-M.jpg',
      pageCount: 662,
      publishedYear: 2007,
      genre: 'Fantasy',
      subjects: ['Magic', 'Adventure', 'Music'],
      description: 'The tale of Kvothe, an orphan boy who grows into a legendary arcanist and musician.',
    },
    {
      id: 'ol-fan-2',
      title: 'The Priory of the Orange Tree',
      author: 'Samantha Shannon',
      coverUrl: 'https://covers.openlibrary.org/b/id/8883654-M.jpg',
      pageCount: 848,
      publishedYear: 2019,
      genre: 'Fantasy',
      subjects: ['Dragons', 'Queens', 'High Fantasy'],
      description: 'An extraordinary epic of queens, dragon riders, and ancient evils.',
    },
    {
      id: 'ol-fan-3',
      title: 'Six of Crows',
      author: 'Leigh Bardugo',
      coverUrl: 'https://covers.openlibrary.org/b/id/8240409-M.jpg',
      pageCount: 465,
      publishedYear: 2015,
      genre: 'Fantasy',
      subjects: ['Heist', 'Friendship', 'Grishaverse'],
      description: 'Ketterdam: a bustling hub of international commerce where anything can be had for the right price.',
    },
  ],
  'Sci-Fi': [
    {
      id: 'ol-sci-1',
      title: 'Dune',
      author: 'Frank Herbert',
      coverUrl: 'https://covers.openlibrary.org/b/id/10415712-M.jpg',
      pageCount: 658,
      publishedYear: 1965,
      genre: 'Sci-Fi',
      subjects: ['Desert', 'Spice', 'Space Opera'],
      description: 'Set on the desert planet Arrakis, Dune tells the story of the boy Paul Atreides.',
    },
    {
      id: 'ol-sci-2',
      title: 'Klara and the Sun',
      author: 'Kazuo Ishiguro',
      coverUrl: 'https://covers.openlibrary.org/b/id/10543666-M.jpg',
      pageCount: 303,
      publishedYear: 2021,
      genre: 'Sci-Fi',
      subjects: ['Artificial Intelligence', 'Love', 'Future'],
      description: 'The story of Klara, an Artificial Friend with outstanding observational qualities.',
    },
    {
      id: 'ol-sci-3',
      title: 'Children of Time',
      author: 'Adrian Tchaikovsky',
      coverUrl: 'https://covers.openlibrary.org/b/id/8240683-M.jpg',
      pageCount: 600,
      publishedYear: 2015,
      genre: 'Sci-Fi',
      subjects: ['Evolution', 'Spiders', 'Terraforming'],
      description: 'Who will inherit this new earth? A fight between humanity and an evolved species.',
    },
  ],
  Mystery: [
    {
      id: 'ol-mys-1',
      title: 'The Thursday Murder Club',
      author: 'Richard Osman',
      coverUrl: 'https://covers.openlibrary.org/b/id/10444390-M.jpg',
      pageCount: 382,
      publishedYear: 2020,
      genre: 'Mystery',
      subjects: ['Cozy Mystery', 'Seniors', 'Crime'],
      description: 'Four unlikely friends in a retirement village meet weekly to investigate unsolved crimes.',
    },
    {
      id: 'ol-mys-2',
      title: 'And Then There Were None',
      author: 'Agatha Christie',
      coverUrl: 'https://covers.openlibrary.org/b/id/8235114-M.jpg',
      pageCount: 272,
      publishedYear: 1939,
      genre: 'Mystery',
      subjects: ['Island', 'Classic Mystery', 'Detective'],
      description: 'Ten strangers are lured to an isolated island mansion off the Devon coast.',
    },
  ],
  Romance: [
    {
      id: 'ol-rom-1',
      title: 'Book Lovers',
      author: 'Emily Henry',
      coverUrl: 'https://covers.openlibrary.org/b/id/12693892-M.jpg',
      pageCount: 384,
      publishedYear: 2022,
      genre: 'Romance',
      subjects: ['Enemies to Lovers', 'Publishing', 'Small Town'],
      description: 'A literary agent and a brooding editor keep crossing paths in a quaint North Carolina town.',
    },
    {
      id: 'ol-rom-2',
      title: 'Beach Read',
      author: 'Emily Henry',
      coverUrl: 'https://covers.openlibrary.org/b/id/10427329-M.jpg',
      pageCount: 361,
      publishedYear: 2020,
      genre: 'Romance',
      subjects: ['Authors', 'Summer', 'Writers'],
      description: 'Two rival authors make a bet to swap genres for the summer.',
    },
  ],
  Classics: [
    {
      id: 'ol-cla-1',
      title: 'Pride and Prejudice',
      author: 'Jane Austen',
      coverUrl: 'https://covers.openlibrary.org/b/id/8231856-M.jpg',
      pageCount: 432,
      publishedYear: 1813,
      genre: 'Classics',
      subjects: ['Regency', 'Romance', 'Social Satire'],
      description: 'The romantic clash between the opinionated Elizabeth and her proud beau, Mr. Darcy.',
    },
    {
      id: 'ol-cla-2',
      title: 'The Great Gatsby',
      author: 'F. Scott Fitzgerald',
      coverUrl: 'https://covers.openlibrary.org/b/id/8226191-M.jpg',
      pageCount: 180,
      publishedYear: 1925,
      genre: 'Classics',
      subjects: ['Jazz Age', 'Tragedy', 'Wealth'],
      description: 'Jay Gatsby’s obsessive quest for the golden girl Daisy Buchanan.',
    },
  ],
  'Non-Fiction': [
    {
      id: 'ol-non-1',
      title: 'Atomic Habits',
      author: 'James Clear',
      coverUrl: 'https://covers.openlibrary.org/b/id/12843475-M.jpg',
      pageCount: 320,
      publishedYear: 2018,
      genre: 'Non-Fiction',
      subjects: ['Habits', 'Self-Improvement', 'Productivity'],
      description: 'An easy & proven way to build good habits and break bad ones.',
    },
    {
      id: 'ol-non-2',
      title: 'Sapiens: A Brief History of Humankind',
      author: 'Yuval Noah Harari',
      coverUrl: 'https://covers.openlibrary.org/b/id/8240409-M.jpg',
      pageCount: 443,
      publishedYear: 2014,
      genre: 'Non-Fiction',
      subjects: ['Anthropology', 'History', 'Evolution'],
      description: 'How an insignificant ape became the ruler of planet Earth.',
    },
  ],
};

/**
 * Searches Open Library in real-time across millions of published books.
 * Open Library provides public REST endpoints with zero authentication needed.
 */
export async function searchOpenLibrary(query: string): Promise<SearchBookResult[]> {
  const trimmed = query.trim();
  if (!trimmed) return [];

  // Check memory cache
  const cacheKey = trimmed.toLowerCase();
  if (searchCache.has(cacheKey)) {
    return searchCache.get(cacheKey)!;
  }

  try {
    const url = `https://openlibrary.org/search.json?q=${encodeURIComponent(trimmed)}&limit=15&fields=key,title,author_name,first_publish_year,number_of_pages_median,cover_i,subject,isbn`;
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 6000); // 6s timeout

    const response = await fetch(url, { signal: controller.signal });
    clearTimeout(timeout);

    if (!response.ok) {
      throw new Error(`Open Library API responded with ${response.status}`);
    }

    const data = await response.json();
    const docs = data.docs || [];

    const results: SearchBookResult[] = docs.map((doc: any, index: number) => {
      const coverId = doc.cover_i;
      const coverUrl = coverId
        ? `https://covers.openlibrary.org/b/id/${coverId}-M.jpg`
        : `https://via.placeholder.com/200x300.png?text=${encodeURIComponent(doc.title || 'Book')}`;

      const primarySubject = Array.isArray(doc.subject) && doc.subject.length > 0 ? doc.subject[0] : 'General Literature';
      const pageCount = doc.number_of_pages_median || 320;

      return {
        id: doc.key || `ol-${index}-${Date.now()}`,
        title: doc.title || 'Unknown Title',
        author: Array.isArray(doc.author_name) ? doc.author_name.join(', ') : (doc.author_name || 'Unknown Author'),
        coverUrl,
        pageCount,
        publishedYear: doc.first_publish_year || 'Unknown',
        genre: primarySubject,
        subjects: Array.isArray(doc.subject) ? doc.subject.slice(0, 4) : [],
        isbn: Array.isArray(doc.isbn) ? doc.isbn[0] : undefined,
      };
    });

    searchCache.set(cacheKey, results);
    return results;
  } catch (err) {
    console.warn('Open Library search failed, falling back to curated library matches:', err);

    // Fallback: match curated records
    const lowerQ = trimmed.toLowerCase();
    const matched: SearchBookResult[] = [];
    Object.values(CURATED_GENRE_BOOKS).forEach((genreList) => {
      genreList.forEach((b) => {
        if (
          b.title.toLowerCase().includes(lowerQ) ||
          b.author.toLowerCase().includes(lowerQ) ||
          b.genre.toLowerCase().includes(lowerQ)
        ) {
          matched.push(b);
        }
      });
    });

    return matched.length > 0
      ? matched
      : [
          {
            id: `custom-${Date.now()}`,
            title: trimmed,
            author: 'Various Authors',
            coverUrl: 'https://covers.openlibrary.org/b/id/10524458-M.jpg',
            pageCount: 350,
            publishedYear: 2024,
            genre: 'Fiction',
            description: 'Custom entry matched for your search query.',
          },
        ];
  }
}
