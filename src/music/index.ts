// Tracks are local-only (gitignored); without one the game simply runs silent.
const tracks = import.meta.glob<string>('./*.{mp3,ogg,wav}', { eager: true, import: 'default' })

export const ambientTrack: string | undefined = Object.values(tracks)[0]
