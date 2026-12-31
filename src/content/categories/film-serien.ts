import type { Category, MatchQuestion, OrderQuestion } from '../types'

type P = [string, string]

const match = (n: number, prompt: string, pairs: P[], decoy: string): MatchQuestion => ({
  id: `film-serien-m${n}`,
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
  id: `film-serien-o${n}`,
  prompt,
  lowLabel,
  highLabel,
  unit,
  items: items.map(([label, value]) => ({ label, value })),
})

const category: Category = {
  id: 'film-serien',
  name: 'Filme & Serien',
  group: 'Freizeit',
  scope: 'welt',
  icon: 'Clapperboard',
  match: [
    match(1, 'Wer führte bei welchem Film Regie?', [
      ['Psycho', 'Alfred Hitchcock'],
      ['Der weisse Hai', 'Steven Spielberg'],
      ['Pulp Fiction', 'Quentin Tarantino'],
      ['Titanic', 'James Cameron'],
    ], 'Martin Scorsese'),
    match(2, 'Welcher Regisseur gehört zu welchem Film?', [
      ['Shining', 'Stanley Kubrick'],
      ['Der Pate', 'Francis Ford Coppola'],
      ['Inception', 'Christopher Nolan'],
      ['Blade Runner', 'Ridley Scott'],
    ], 'Clint Eastwood'),
    match(3, 'Welche Regie steckt hinter diesen deutschen Filmen?', [
      ['Lola rennt', 'Tom Tykwer'],
      ['Das Boot', 'Wolfgang Petersen'],
      ['Good Bye, Lenin!', 'Wolfgang Becker'],
      ['Das Leben der Anderen', 'Henckel von Donnersmarck'],
    ], 'Wim Wenders'),
    match(4, 'Wer drehte diese internationalen Filme?', [
      ['Chihiros Reise', 'Hayao Miyazaki'],
      ['Parasite', 'Bong Joon-ho'],
      ['Die fabelhafte Welt der Amélie', 'Jean-Pierre Jeunet'],
      ['Pans Labyrinth', 'Guillermo del Toro'],
    ], 'Akira Kurosawa'),
    match(5, 'Welcher Film stammt von welcher Regie?', [
      ['Schindlers Liste', 'Steven Spielberg'],
      ['Avatar', 'James Cameron'],
      ['Der Herr der Ringe', 'Peter Jackson'],
      ['Edward mit den Scherenhänden', 'Tim Burton'],
    ], 'Ridley Scott'),
    match(6, 'Welche Klassiker gehören zu welcher Regie?', [
      ['Citizen Kane', 'Orson Welles'],
      ['Vom Winde verweht', 'Victor Fleming'],
      ['Das Fenster zum Hof', 'Alfred Hitchcock'],
      ['Taxi Driver', 'Martin Scorsese'],
    ], 'Billy Wilder'),
    match(7, 'Wer machte diese Schweizer Filme?', [
      ['Die Schweizermacher', 'Rolf Lyssy'],
      ['Reise der Hoffnung', 'Xavier Koller'],
      ['Die Herbstzeitlosen', 'Bettina Oberli'],
      ['Vitus', 'Fredi M. Murer'],
    ], 'Markus Imhoof'),
    match(8, 'Welche Regie gehört zu welchem Schweizer Film?', [
      ['Das Boot ist voll', 'Markus Imhoof'],
      ['Mein Name ist Eugen', 'Michael Steiner'],
      ['Heidi (2015)', 'Alain Gsponer'],
      ['Schellen-Ursli (2015)', 'Xavier Koller'],
    ], 'Rolf Lyssy'),
    match(9, 'In welchem Film oder welcher Reihe kommt die Figur vor?', [
      ['Darth Vader', 'Star Wars'],
      ['Gandalf', 'Der Herr der Ringe'],
      ['Simba', 'Der König der Löwen'],
      ['Elsa', 'Die Eiskönigin'],
    ], 'Shrek'),
    match(10, 'Aus welchem Animationsfilm stammt die Figur?', [
      ['Woody', 'Toy Story'],
      ['Dory', 'Findet Nemo'],
      ['Mike Wazowski', 'Die Monster AG'],
      ['Lightning McQueen', 'Cars'],
    ], 'Ratatouille'),
    match(11, 'Welche Figur gehört zu welchem Film?', [
      ['Jack Sparrow', 'Fluch der Karibik'],
      ['Indiana Jones', 'Jäger des verlorenen Schatzes'],
      ['Marty McFly', 'Zurück in die Zukunft'],
      ['Hermine Granger', 'Harry Potter'],
    ], 'Jurassic Park'),
    match(12, 'In welcher Serie spielt die Figur mit?', [
      ['Walter White', 'Breaking Bad'],
      ['Tony Soprano', 'Die Sopranos'],
      ['Eleven', 'Stranger Things'],
      ['Jon Snow', 'Game of Thrones'],
    ], 'The Wire'),
    match(13, 'Welche Serienfigur gehört zu welcher Serie?', [
      ['Sheldon Cooper', 'The Big Bang Theory'],
      ['Michael Scott', 'The Office'],
      ['Ross Geller', 'Friends'],
      ['Homer Simpson', 'Die Simpsons'],
    ], 'Seinfeld'),
    match(14, 'Aus welcher Serie stammt die Figur?', [
      ['Don Draper', 'Mad Men'],
      ['Carrie Bradshaw', 'Sex and the City'],
      ['Dexter Morgan', 'Dexter'],
      ['Rick Grimes', 'The Walking Dead'],
    ], 'Lost'),
    match(15, 'In welchem Jahr kam der Film heraus?', [
      ['Psycho', '1960'],
      ['Star Wars', '1977'],
      ['Titanic', '1997'],
      ['Avatar', '2009'],
    ], '1985'),
    match(16, 'Welches Erscheinungsjahr gehört zu welchem Film?', [
      ['Metropolis', '1927'],
      ['Casablanca', '1942'],
      ['2001: Odyssee im Weltraum', '1968'],
      ['Alien', '1979'],
    ], '1955'),
    match(17, 'Aus welchem Jahr stammt der Film?', [
      ['Zurück in die Zukunft', '1985'],
      ['Jurassic Park', '1993'],
      ['Matrix', '1999'],
      ['Shrek', '2001'],
    ], '1989'),
    match(18, 'Wann kamen diese Zeichentrick- und Animationsfilme heraus?', [
      ['Schneewittchen', '1937'],
      ['Der König der Löwen', '1994'],
      ['Toy Story', '1995'],
      ['Die Eiskönigin', '2013'],
    ], '2004'),
    match(19, 'Wann erschienen diese deutschsprachigen Filme?', [
      ['Die Schweizermacher', '1978'],
      ['Das Boot', '1981'],
      ['Lola rennt', '1998'],
      ['Das Leben der Anderen', '2006'],
    ], '1990'),
    match(20, 'Aus welchem Land stammt die Serie?', [
      ['Dark', 'Deutschland'],
      ['Squid Game', 'Südkorea'],
      ['Haus des Geldes', 'Spanien'],
      ['Sherlock', 'Grossbritannien'],
    ], 'Frankreich'),
    match(21, 'Welches Studio steht hinter dem Film?', [
      ['Toy Story', 'Pixar'],
      ['Chihiros Reise', 'Studio Ghibli'],
      ['Shrek', 'DreamWorks'],
      ['Der König der Löwen', 'Disney'],
    ], 'Warner Bros.'),
    match(22, 'Wer schrieb die Musik zu diesen Filmen?', [
      ['Star Wars', 'John Williams'],
      ['Der Pate', 'Nino Rota'],
      ['Der Herr der Ringe', 'Howard Shore'],
      ['Psycho', 'Bernard Herrmann'],
    ], 'Hans Zimmer'),
  ],
  order: [
    order(1, 'Ordne die Filme nach ihrem Erscheinungsjahr.', 'früher', 'später', '', [
      ['Metropolis', 1927],
      ['Casablanca', 1942],
      ['Psycho', 1960],
      ['Star Wars', 1977],
      ['Titanic', 1997],
    ]),
    order(2, 'Ordne diese Kinoerfolge vom ältesten zum jüngsten.', 'früher', 'später', '', [
      ['Der weisse Hai', 1975],
      ['Zurück in die Zukunft', 1985],
      ['Jurassic Park', 1993],
      ['Matrix', 1999],
      ['Avatar', 2009],
    ]),
    order(3, 'Ordne die Disney-Filme nach dem Erscheinungsjahr.', 'früher', 'später', '', [
      ['Schneewittchen', 1937],
      ['Bambi', 1942],
      ['Das Dschungelbuch', 1967],
      ['Der König der Löwen', 1994],
      ['Die Eiskönigin', 2013],
    ]),
    order(4, 'Ordne diese Filme aus der Schweiz nach dem Erscheinungsjahr.', 'früher', 'später', '', [
      ['Heidi (Comencini)', 1952],
      ['Die Schweizermacher', 1978],
      ['Reise der Hoffnung', 1990],
      ['Vitus', 2006],
      ['Heidi (Gsponer)', 2015],
    ]),
    order(5, 'Ordne die Serien nach ihrem Start.', 'früher', 'später', '', [
      ['Die Simpsons', 1989],
      ['Friends', 1994],
      ['Die Sopranos', 1999],
      ['Breaking Bad', 2008],
      ['Stranger Things', 2016],
    ]),
    order(6, 'Ordne die Star-Wars-Filme nach dem Erscheinungsjahr.', 'früher', 'später', '', [
      ['Eine neue Hoffnung', 1977],
      ['Das Imperium schlägt zurück', 1980],
      ['Die Rückkehr der Jedi-Ritter', 1983],
      ['Die dunkle Bedrohung', 1999],
      ['Das Erwachen der Macht', 2015],
    ]),
    order(7, 'Ordne die James-Bond-Filme nach dem Erscheinungsjahr.', 'früher', 'später', '', [
      ['Dr. No', 1962],
      ['Moonraker', 1979],
      ['GoldenEye', 1995],
      ['Casino Royale (Daniel Craig)', 2006],
      ['Skyfall', 2012],
    ]),
    order(8, 'Ordne die Pixar-Filme nach dem Erscheinungsjahr.', 'früher', 'später', '', [
      ['Toy Story', 1995],
      ['Findet Nemo', 2003],
      ['WALL-E', 2008],
      ['Alles steht Kopf', 2015],
      ['Soul', 2020],
    ]),
  ],
  place: [],
}

export default category
