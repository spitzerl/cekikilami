export const BOT_NAMES_POOL = [
  'Lucas', 'Hugo', 'Arthur', 'Thomas', 'Léa', 'Camille', 'Manon', 'Chloé', 'Emma', 'Nathan',
  'Enzo', 'Louis', 'Clara', 'Sarah', 'Inès', 'Maëlys', 'Jade', 'Léo', 'Gabriel', 'Paul',
  'Maxime', 'Julien', 'Antoine', 'Nicolas', 'Marie', 'Julie', 'Sophie', 'Alexandre', 'Adrien', 'Elisa',
];

export const BOT_TRACKS = [
  { title: 'Blinding Lights', artist: 'The Weeknd', file_path: 'https://cdns-preview-e.dzcdn.net/stream/c-e12ac87d5b1b748f06f7ad86903f262b-6.mp3' },
  { title: 'Shape of You', artist: 'Ed Sheeran', file_path: 'https://cdns-preview-d.dzcdn.net/stream/c-d232fb2ed0b90d8a297bdc07520e5883-6.mp3' },
  { title: 'Dance Monkey', artist: 'Tones and I', file_path: 'https://cdns-preview-9.dzcdn.net/stream/c-97491cf2371c6cc49df244d2d4f29df5-6.mp3' },
  { title: 'Someone You Loved', artist: 'Lewis Capaldi', file_path: 'https://cdns-preview-b.dzcdn.net/stream/c-b716ca1d7d0a213e4b4cc8e11e03dfdc-6.mp3' },
  { title: 'Bad Guy', artist: 'Billie Eilish', file_path: 'https://cdns-preview-5.dzcdn.net/stream/c-5cf29d2b2707248f7d93ebf4f58f4c54-6.mp3' },
  { title: 'Stay', artist: 'The Kid LAROI & Justin Bieber', file_path: 'https://cdns-preview-7.dzcdn.net/stream/c-76a6b8f362de0b8dc77678f187a5dc07-6.mp3' },
  { title: 'As It Was', artist: 'Harry Styles', file_path: 'https://cdns-preview-6.dzcdn.net/stream/c-6e6ad8f391b10a24ef7c075db3de07b6-6.mp3' },
  { title: 'Perfect', artist: 'Ed Sheeran', file_path: 'https://cdns-preview-b.dzcdn.net/stream/c-b258cfb5a0fb70f20ee4b85c1f01dfdc-6.mp3' },
  { title: 'Believer', artist: 'Imagine Dragons', file_path: 'https://cdns-preview-b.dzcdn.net/stream/c-b03f0b2fbc9e731b8ef51ef40d4f2dfc-6.mp3' },
  { title: 'Levitating', artist: 'Dua Lipa', file_path: 'https://cdns-preview-8.dzcdn.net/stream/c-8a2bf6e1de0e6cc47de1328905f84b6f-6.mp3' },
  { title: 'Dynamite', artist: 'BTS', file_path: 'https://cdns-preview-d.dzcdn.net/stream/c-db7ac87f8ce829a28e8dfdf163e070dc-6.mp3' },
  { title: 'Shallow', artist: 'Lady Gaga & Bradley Cooper', file_path: 'https://cdns-preview-7.dzcdn.net/stream/c-7e6ac8786de8ec37efc77d079cf7e0dc-6.mp3' },
  { title: 'Flowers', artist: 'Miley Cyrus', file_path: 'https://cdns-preview-f.dzcdn.net/stream/c-f232abce0ef87a8cdef132df05f8dfdc-6.mp3' },
  { title: 'Starboy', artist: 'The Weeknd', file_path: 'https://cdns-preview-0.dzcdn.net/stream/c-0e2ac87e5b1b748f06f7ad86903f262b-6.mp3' },
  { title: 'Save Your Tears', artist: 'The Weeknd', file_path: 'https://cdns-preview-3.dzcdn.net/stream/c-3f2ac87e5b1b748f06f7ad86903f262b-6.mp3' },
];

export const GENRE_QUERIES = {
  metal: ['Metallica', 'Iron Maiden', 'Slipknot', 'System of a Down', 'Gojira', 'Rammstein', 'Megadeth', 'Slayer', 'Nightwish', 'Korn', 'Guns N\' Roses', 'Black Sabbath', 'Judas Priest', 'Motorhead', 'Tool', 'Deftones', 'Avenged Sevenfold'],
  electro: ['Daft Punk', 'David Guetta', 'Avicii', 'Calvin Harris', 'Kygo', 'Martin Garrix', 'Justice', 'Fred again..', 'Peggy Gou', 'Disclosure', 'Deadmau5', 'Skrillex', 'Swedish House Mafia', 'Fatboy Slim', 'Flume', 'Paul Kalkbrenner', 'Petit Biscuit'],
  reggae: ['Bob Marley', 'Dub Inc', 'Naâman', 'Tiken Jah Fakoly', 'Damian Marley', 'Alpha Blondy', 'Alborosie', 'Protoje', 'Chronixx', 'Buju Banton', 'Shaggy', 'Sean Paul', 'Jimmy Cliff', 'Peter Tosh', 'Steel Pulse', 'Groundation', 'Danakil', 'Tryo'],
  variete: ['Celine Dion', 'Jean-Jacques Goldman', 'Francis Cabrel', 'Michel Sardou', 'Johnny Hallyday', 'Mylene Farmer', 'Stromae', 'Clara Luciani', 'Vianney', 'Angèle', 'Edith Piaf', 'Charles Aznavour', 'Serge Gainsbourg', 'Jacques Brel', 'Georges Brassens', 'Renaud', 'Daniel Balavoine', 'Indochine'],
  pop: ['The Weeknd', 'Ed Sheeran', 'Billie Eilish', 'Harry Styles', 'Taylor Swift', 'Dua Lipa', 'Bruno Mars', 'Ariana Grande', 'Justin Bieber', 'Miley Cyrus', 'Lady Gaga', 'Rihanna', 'Beyoncé', 'Katy Perry', 'Shakira', 'Michael Jackson', 'Madonna', 'Britney Spears', 'Coldplay'],
  rap: ['Eminem', 'Dr. Dre', 'Snoop Dogg', 'Tupac', 'Jay-Z', 'Kendrick Lamar', 'Drake', 'Kanye West', 'Travis Scott', '50 Cent', 'Lil Wayne', 'Post Malone', 'Mac Miller'],
  disco: ['ABBA', 'Bee Gees', 'Boney M', 'Chic', 'Earth, Wind & Fire', 'Donna Summer', 'Gloria Gaynor', 'Kool & The Gang', 'Diana Ross', 'Sister Sledge', 'Jamiroquai', 'Prince', 'Stevie Wonder', 'Rick James'],
  rock: ['Queen', 'Pink Floyd', 'Led Zeppelin', 'AC/DC', 'The Rolling Stones', 'Nirvana', 'Radiohead', 'U2', 'Coldplay', 'Muse', 'The Beatles', 'Oasis', 'Blur', 'Arctic Monkeys', 'The Strokes', 'Red Hot Chili Peppers', 'Green Day', 'Foo Fighters', 'Linkin Park', 'Gorillaz'],
  jazz: ['Miles Davis', 'John Coltrane', 'Ella Fitzgerald', 'Louis Armstrong', 'Billie Holiday', 'Nina Simone', 'Ray Charles', 'B.B. King', 'Etta James', 'Frank Sinatra', 'Norah Jones', 'Gregory Porter', 'Chet Baker', 'Aretha Franklin', 'Otis Redding', 'Al Green'],
  soundtrack: ['Hans Zimmer', 'John Williams', 'Ennio Morricone', 'Ludovico Einaudi', 'Joe Hisaishi', 'Yann Tiersen', 'Ramin Djawadi', 'Danny Elfman', 'Howard Shore', 'Alan Silvestri'],
  classical: ['Mozart', 'Beethoven', 'Bach', 'Chopin', 'Vivaldi', 'Debussy', 'Tchaikovsky'],
  rnb: ['Marvin Gaye', 'Amy Winehouse', 'Alicia Keys', 'John Legend', 'Usher', 'Ne-Yo', 'Destiny\'s Child', 'TLC', 'SZA', 'Frank Ocean', 'Erykah Badu', 'Lauryn Hill', 'Leon Bridges', 'Silk Sonic'],
  synthwave: ['Depeche Mode', 'New Order', 'The Cure', 'Tears for Fears', 'Eurythmics', 'Pet Shop Boys', 'A-ha', 'Duran Duran', 'Kavinsky', 'The Midnight', 'Carpenter Brut', 'Gunship', 'FM-84', 'Perturbator'],
  latin: ['Daddy Yankee', 'Bad Bunny', 'J Balvin', 'Maluma', 'Karol G', 'Rosalia', 'Enrique Iglesias', 'Ricky Martin', 'Luis Fonsi', 'Pitbull', 'Don Omar', 'Marc Anthony', 'Celia Cruz', 'Santana', 'Buena Vista Social Club', 'Manu Chao', 'Juanes'],
  lofi: ['Nujabes', 'J Dilla', 'Lofi Girl', 'Idealism', 'Jinsang', 'Kudasai', 'Saib', 'Elijah Who', 'SwuM', 'Wun Two', 'Tomppabeats'],
  grunge: ['Pearl Jam', 'Soundgarden', 'Alice in Chains', 'Stone Temple Pilots', 'Smashing Pumpkins', 'Sonic Youth', 'PJ Harvey', 'Garbage', 'Weezer', 'Beck', 'Incubus', 'Audioslave', 'Rage Against the Machine'],
  afrobeats: ['Burna Boy', 'Wizkid', 'Davido', 'Rema', 'Asake', 'Fireboy DML', 'Tems', 'Tiwa Savage', 'CKay', 'Omah Lay', 'Fela Kuti', 'Magic System', 'Fally Ipupa', 'Salif Keita', 'Youssou N\'Dour'],
  kpop: ['BTS', 'BLACKPINK', 'Twice', 'NewJeans', 'Stray Kids', 'IU', 'Utada Hikaru', 'Kenshi Yonezu', 'Yoasobi', 'Babymetal', 'Perfume', 'One Ok Rock', 'Radwimps', 'LiSA', 'Aimer'],
  country: ['Johnny Cash', 'Dolly Parton', 'Willie Nelson', 'Shania Twain', 'Luke Combs', 'Morgan Wallen', 'Zach Bryan', 'Chris Stapleton', 'Bob Dylan', 'Neil Young', 'Joni Mitchell', 'Simon & Garfunkel', 'Mumford & Sons', 'The Lumineers', 'Fleet Foxes', 'Bon Iver', 'Vance Joy'],
  punk: ['The Clash', 'Ramones', 'Sex Pistols', 'Blink-182', 'Sum 41', 'The Offspring', 'Rancid', 'NOFX', 'Bad Religion', 'Rise Against', 'Sublime', 'Madness', 'The Specials', 'Reel Big Fish'],
  french_rap: ['IAM', 'Supreme NTM', 'Booba', 'Kaaris', 'PNL', 'Nekfeu', 'Lomepal', 'Vald', 'Niska', 'SCH', 'Gims', 'PLK', 'Hamza', 'Freeze Corleone', 'Laylow', 'Josman', 'Dinos', 'Kery James'],
  math_rock: ['Tricot', 'Covet', 'Chon', 'Elephant Gym', 'TTNG', 'Delta Sleep', 'American Football'],
  shoegaze: ['Slowdive', 'My Bloody Valentine', 'Cocteau Twins', 'Alcest', 'DIIV', 'Ride', 'Lush'],
  idm_glitch: ['Boards of Canada', 'Autechre', 'Venetian Snares', 'Squarepusher', 'Jon Hopkins', 'Lorn'],
  vaporwave: ['Saint Pepsi', 'Macross 82-99', 'Yung Bae', 'Luxury Elite', 'Blank Banshee', 'Vektroid'],
  post_rock: ['Godspeed You! Black Emperor', 'Mono', 'Explosions in the Sky', 'Mogwai', 'Caspian', 'Russian Circles'],
  dark_folk: ['Colter Wall', 'Tyler Childers', 'Orville Peck', 'Amigo the Devil', 'Chelsea Wolfe', 'Emma Ruth Rundle'],
  chiptune: ['Anamanaguchi', 'Sabrepulse', 'Chipzel', 'Disasterpeace', 'Dubmood', 'Slagsmålsklubben'],
  krautrock: ['Can', 'Neu!', 'Faust', 'Amon Düül II', 'Tangerine Dream'],
  dungeon_synth: ['Mortiis', 'Depressive Silence', 'Fief', 'Lustmord', 'Atrium Carceri'],
};

export const GENRE_KEYS = Object.keys(GENRE_QUERIES);

function hashName(name) {
  let hash = 0;
  for (const character of String(name).toLowerCase()) {
    hash = (hash * 31 + character.codePointAt(0)) >>> 0;
  }
  return hash;
}

// Names from the pool map to distinct genres so a bot keeps the same musical
// identity between sessions. Generated fallback names ("Bot 1"...) are hashed.
const TASTE_BY_NAME = new Map(
  BOT_NAMES_POOL.map((name, index) => [name, GENRE_KEYS[index % GENRE_KEYS.length]])
);

export function assignBotGenres(bots) {
  const usedGenres = new Set();

  return bots.map((bot) => {
    const preferred = TASTE_BY_NAME.get(bot.name)
      || GENRE_KEYS[hashName(bot.name) % GENRE_KEYS.length];
    let genre = preferred;

    if (usedGenres.has(genre)) {
      const start = GENRE_KEYS.indexOf(genre);
      for (let offset = 1; offset <= GENRE_KEYS.length; offset += 1) {
        const candidate = GENRE_KEYS[(start + offset) % GENRE_KEYS.length];
        if (!usedGenres.has(candidate)) {
          genre = candidate;
          break;
        }
      }
    }

    usedGenres.add(genre);
    return { bot, genre };
  });
}
