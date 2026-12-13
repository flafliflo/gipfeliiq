import type { Category, MatchQuestion, OrderQuestion } from '../types'

type P = [string, string]

const match = (n: number, prompt: string, pairs: P[], decoy: string): MatchQuestion => ({
  id: `gaming-m${n}`,
  prompt,
  pairs: pairs.map(([target, answer]) => ({ target, answer })),
  decoy,
})

const order = (
  n: number,
  prompt: string,
  lowLabel: string,
  highLabel: string,
  unit: string,
  items: [string, number][],
): OrderQuestion => ({
  id: `gaming-o${n}`,
  prompt,
  lowLabel,
  highLabel,
  unit,
  items: items.map(([label, value]) => ({ label, value })),
})

const category: Category = {
  id: 'gaming',
  name: 'Gaming',
  group: 'Freizeit',
  scope: 'welt',
  icon: 'Gamepad2',
  match: [
    match(1, 'In welchem Spiel oder welcher Reihe spielt die Figur mit?', [
      ['Link', 'The Legend of Zelda'],
      ['Samus Aran', 'Metroid'],
      ['Lara Croft', 'Tomb Raider'],
      ['Kratos', 'God of War'],
    ], 'Halo'),
    match(2, 'Aus welchem Spiel stammt die Hauptfigur?', [
      ['Geralt von Riva', 'The Witcher'],
      ['Gordon Freeman', 'Half-Life'],
      ['Solid Snake', 'Metal Gear'],
      ['Cloud Strife', 'Final Fantasy VII'],
    ], 'Deus Ex'),
    match(3, 'Welche Figur gehört zu welchem Spiel?', [
      ['Ezio Auditore', 'Assassin’s Creed'],
      ['Nathan Drake', 'Uncharted'],
      ['Master Chief', 'Halo'],
      ['Ellie', 'The Last of Us'],
    ], 'Gears of War'),
    match(4, 'Aus welcher Nintendo-Reihe kommt die Figur?', [
      ['Pikachu', 'Pokémon'],
      ['Fox McCloud', 'Star Fox'],
      ['Samus Aran', 'Metroid'],
      ['Link', 'The Legend of Zelda'],
    ], 'Animal Crossing'),
    match(5, 'In welchem Spiel treten diese Gegenspieler auf?', [
      ['Bowser', 'Super Mario'],
      ['Ganondorf', 'The Legend of Zelda'],
      ['Dr. Eggman', 'Sonic the Hedgehog'],
      ['Sephiroth', 'Final Fantasy VII'],
    ], 'Mortal Kombat'),
    match(6, 'Welche Firma hat das Spiel entwickelt?', [
      ['Sonic the Hedgehog', 'Sega'],
      ['Pac-Man', 'Namco'],
      ['Half-Life', 'Valve'],
      ['Minecraft', 'Mojang'],
    ], 'Atari'),
    match(7, 'Welcher Hersteller gehört zu welchem Spiel?', [
      ['Street Fighter', 'Capcom'],
      ['Diablo', 'Blizzard'],
      ['Grand Theft Auto', 'Rockstar Games'],
      ['Assassin’s Creed', 'Ubisoft'],
    ], 'Konami'),
    match(8, 'Von welcher Firma stammt die Spielreihe?', [
      ['Metal Gear', 'Konami'],
      ['Final Fantasy', 'Square Enix'],
      ['The Witcher', 'CD Projekt'],
      ['Fortnite', 'Epic Games'],
    ], 'Bethesda'),
    match(9, 'Welche Firma baut diese Konsole?', [
      ['PlayStation', 'Sony'],
      ['Xbox', 'Microsoft'],
      ['Switch', 'Nintendo'],
      ['Mega Drive', 'Sega'],
    ], 'Atari'),
    match(10, 'Welcher Hersteller gehört zu welcher Konsole?', [
      ['Game Boy', 'Nintendo'],
      ['Dreamcast', 'Sega'],
      ['Steam Deck', 'Valve'],
      ['Xbox 360', 'Microsoft'],
    ], 'Sony'),
    match(11, 'Von wem stammt die Konsole?', [
      ['PlayStation 2', 'Sony'],
      ['GameCube', 'Nintendo'],
      ['Saturn', 'Sega'],
      ['Xbox', 'Microsoft'],
    ], 'Valve'),
    match(12, 'Welche Handheld-Konsole stammt von welcher Firma?', [
      ['Game Boy', 'Nintendo'],
      ['PSP', 'Sony'],
      ['Game Gear', 'Sega'],
      ['Lynx', 'Atari'],
    ], 'Microsoft'),
    match(13, 'Zu welchem Genre gehört das Spiel?', [
      ['Tetris', 'Puzzle'],
      ['Super Mario Bros.', 'Jump ’n’ Run'],
      ['Gran Turismo', 'Rennspiel'],
      ['Street Fighter', 'Prügelspiel'],
    ], 'Ego-Shooter'),
    match(14, 'Welches Genre passt zu welchem Spiel?', [
      ['Call of Duty', 'Ego-Shooter'],
      ['Civilization', 'Strategie'],
      ['Die Sims', 'Lebenssimulation'],
      ['World of Warcraft', 'Online-Rollenspiel'],
    ], 'Puzzle'),
    match(15, 'In welchem Jahr erschien die Konsole?', [
      ['Atari 2600', '1977'],
      ['Game Boy', '1989'],
      ['Wii', '2006'],
      ['Switch', '2017'],
    ], '1995'),
    match(16, 'Welches Erscheinungsjahr hat welche Konsole?', [
      ['Game Boy', '1989'],
      ['Xbox', '2001'],
      ['Wii', '2006'],
      ['Switch', '2017'],
    ], '1998'),
    match(17, 'Aus welchem Jahr stammt das Spiel?', [
      ['Pong', '1972'],
      ['Space Invaders', '1978'],
      ['Pac-Man', '1980'],
      ['Donkey Kong', '1981'],
    ], '1985'),
    match(18, 'Wann erschien das Spiel?', [
      ['Super Mario Bros.', '1985'],
      ['The Legend of Zelda', '1986'],
      ['Doom', '1993'],
      ['Half-Life', '1998'],
    ], '1990'),
    match(19, 'Welches Jahr gehört zu welchem Spiel?', [
      ['Super Mario 64', '1996'],
      ['Grand Theft Auto III', '2001'],
      ['World of Warcraft', '2004'],
      ['Fortnite', '2017'],
    ], '2010'),
    match(20, 'In welchem Land sitzt der Hersteller?', [
      ['Nintendo', 'Japan'],
      ['Ubisoft', 'Frankreich'],
      ['CD Projekt', 'Polen'],
      ['Mojang', 'Schweden'],
    ], 'Kanada'),
    match(21, 'Welches Spiel hat das Studio entwickelt?', [
      ['Blizzard', 'World of Warcraft'],
      ['Valve', 'Half-Life'],
      ['Naughty Dog', 'Uncharted'],
      ['Bungie', 'Halo'],
    ], 'Fallout'),
    match(22, 'Welches Spiel stammt von welchem Studio?', [
      ['Mojang', 'Minecraft'],
      ['Epic Games', 'Fortnite'],
      ['Rockstar Games', 'Red Dead Redemption'],
      ['Bethesda', 'The Elder Scrolls'],
    ], 'FIFA'),
  ],
  order: [
    order(1, 'Ordne die Konsolen nach ihrem Erscheinungsjahr.', 'früher', 'später', '', [
      ['Atari 2600', 1977],
      ['Game Boy', 1989],
      ['Xbox', 2001],
      ['Wii', 2006],
      ['Switch', 2017],
    ]),
    order(2, 'Ordne die Spiele nach ihrem Erscheinungsjahr.', 'früher', 'später', '', [
      ['Pong', 1972],
      ['Pac-Man', 1980],
      ['Super Mario Bros.', 1985],
      ['Doom', 1993],
      ['Fortnite', 2017],
    ]),
    order(3, 'Ordne die PlayStation-Konsolen von der ersten zur neusten.', 'früher', 'später', '', [
      ['PlayStation', 1994],
      ['PlayStation 2', 2000],
      ['PlayStation 3', 2006],
      ['PlayStation 4', 2013],
      ['PlayStation 5', 2020],
    ]),
    order(4, 'Ordne die Nintendo-Konsolen nach dem Erscheinungsjahr.', 'früher', 'später', '', [
      ['Game Boy', 1989],
      ['Nintendo 64', 1996],
      ['GameCube', 2001],
      ['Wii', 2006],
      ['Switch', 2017],
    ]),
    order(5, 'Ordne die Mario-Spiele nach dem Erscheinungsjahr.', 'früher', 'später', '', [
      ['Super Mario Bros.', 1985],
      ['Super Mario World', 1990],
      ['Super Mario 64', 1996],
      ['Super Mario Sunshine', 2002],
      ['Super Mario Galaxy', 2007],
    ]),
    order(6, 'Ordne die Pokémon-Editionen nach dem Erscheinungsjahr in Japan.', 'früher', 'später', '', [
      ['Rot und Grün', 1996],
      ['Gold und Silber', 1999],
      ['Rubin und Saphir', 2002],
      ['Diamant und Perl', 2006],
      ['Schwarz und Weiss', 2010],
    ]),
    order(7, 'Ordne die Spiele nach dem Erscheinungsjahr.', 'früher', 'später', '', [
      ['Tetris', 1984],
      ['Doom', 1993],
      ['Die Sims', 2000],
      ['World of Warcraft', 2004],
      ['Fortnite', 2017],
    ]),
    order(8, 'Ordne die Zelda-Spiele nach dem Erscheinungsjahr.', 'früher', 'später', '', [
      ['The Legend of Zelda', 1986],
      ['A Link to the Past', 1991],
      ['Ocarina of Time', 1998],
      ['The Wind Waker', 2002],
      ['Breath of the Wild', 2017],
    ]),
  ],
  place: [],
}

export default category
