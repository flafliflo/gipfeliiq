// Zuordnungs-Fragen: je 4 richtige Paare plus 1 Köder-Antwort.
import type { MatchQuestion } from './types';

export const matchQuestions: MatchQuestion[] = [
  // --- Kantone ---
  {
    id: 'm-kantone-1',
    category: 'Kantone',
    prompt: 'Welcher Hauptort gehört zu welchem Kanton?',
    pairs: [
      { target: 'Bern', answer: 'Bern' },
      { target: 'Waadt', answer: 'Lausanne' },
      { target: 'Wallis', answer: 'Sion' },
      { target: 'Tessin', answer: 'Bellinzona' },
    ],
    decoy: 'Lugano',
  },
  {
    id: 'm-kantone-2',
    category: 'Kantone',
    prompt: 'Ordne jedem Kanton seinen Hauptort zu.',
    pairs: [
      { target: 'Graubünden', answer: 'Chur' },
      { target: 'Thurgau', answer: 'Frauenfeld' },
      { target: 'Aargau', answer: 'Aarau' },
      { target: 'Jura', answer: 'Delémont' },
    ],
    decoy: 'Winterthur',
  },
  {
    id: 'm-kantone-3',
    category: 'Kantone',
    prompt: 'Die Innerschweiz: Welcher Hauptort gehört wohin?',
    pairs: [
      { target: 'Uri', answer: 'Altdorf' },
      { target: 'Nidwalden', answer: 'Stans' },
      { target: 'Obwalden', answer: 'Sarnen' },
      { target: 'Schwyz', answer: 'Schwyz' },
    ],
    decoy: 'Engelberg',
  },
  {
    id: 'm-kantone-4',
    category: 'Kantone',
    prompt: 'Finde den Hauptort zu jedem Kanton.',
    pairs: [
      { target: 'Basel-Landschaft', answer: 'Liestal' },
      { target: 'Neuenburg', answer: 'Neuchâtel' },
      { target: 'Freiburg', answer: 'Fribourg' },
      { target: 'Appenzell Ausserrhoden', answer: 'Herisau' },
    ],
    decoy: 'Bulle',
  },

  // --- Dialekt ---
  {
    id: 'm-dialekt-1',
    category: 'Dialekt',
    prompt: 'Was heisst das Schweizerdeutsche Wort auf Hochdeutsch?',
    pairs: [
      { target: 'Chuchichäschtli', answer: 'Küchenschrank' },
      { target: 'Velo', answer: 'Fahrrad' },
      { target: 'Rüebli', answer: 'Karotte' },
      { target: 'Znüni', answer: 'Zwischenmahlzeit am Vormittag' },
    ],
    decoy: 'Abendessen',
  },
  {
    id: 'm-dialekt-2',
    category: 'Dialekt',
    prompt: 'Übersetze ins Hochdeutsche.',
    pairs: [
      { target: 'Gipfeli', answer: 'Croissant' },
      { target: 'Härdöpfel', answer: 'Kartoffel' },
      { target: 'Anke', answer: 'Butter' },
      { target: 'Glace', answer: 'Speiseeis' },
    ],
    decoy: 'Brötchen',
  },
  {
    id: 'm-dialekt-3',
    category: 'Dialekt',
    prompt: 'Welches hochdeutsche Wort ist gemeint?',
    pairs: [
      { target: 'Natel', answer: 'Mobiltelefon' },
      { target: 'Trottoir', answer: 'Gehsteig' },
      { target: 'Poulet', answer: 'Hähnchen' },
      { target: 'Zmorge', answer: 'Frühstück' },
    ],
    decoy: 'Mittagessen',
  },

  // --- Sprachen ---
  {
    id: 'm-sprachen-1',
    category: 'Sprachen',
    prompt: 'Welche Sprache spricht die Mehrheit in diesem Ort?',
    pairs: [
      { target: 'Lugano', answer: 'Italienisch' },
      { target: 'Lausanne', answer: 'Französisch' },
      { target: 'Luzern', answer: 'Deutsch' },
      { target: 'Disentis/Mustér', answer: 'Rätoromanisch' },
    ],
    decoy: 'Englisch',
  },
  {
    id: 'm-sprachen-2',
    category: 'Sprachen',
    prompt: 'Ordne jedem Ort seine Hauptsprache zu.',
    pairs: [
      { target: 'Delémont', answer: 'Französisch' },
      { target: 'Locarno', answer: 'Italienisch' },
      { target: 'Chur', answer: 'Deutsch' },
      { target: 'Val Müstair', answer: 'Rätoromanisch' },
    ],
    decoy: 'Latein',
  },

  // --- Pässe ---
  {
    id: 'm-paesse-1',
    category: 'Pässe',
    prompt: 'Welche zwei Kantone verbindet der Pass?',
    pairs: [
      { target: 'Furkapass', answer: 'Uri und Wallis' },
      { target: 'Grimselpass', answer: 'Bern und Wallis' },
      { target: 'Sustenpass', answer: 'Bern und Uri' },
      { target: 'Oberalppass', answer: 'Uri und Graubünden' },
    ],
    decoy: 'Bern und Graubünden',
  },
  {
    id: 'm-paesse-2',
    category: 'Pässe',
    prompt: 'Welche Kantone liegen auf beiden Seiten des Passes?',
    pairs: [
      { target: 'Gotthardpass', answer: 'Uri und Tessin' },
      { target: 'Klausenpass', answer: 'Uri und Glarus' },
      { target: 'Lukmanierpass', answer: 'Graubünden und Tessin' },
      { target: 'Nufenenpass', answer: 'Wallis und Tessin' },
    ],
    decoy: 'Glarus und Tessin',
  },

  // --- Essen ---
  {
    id: 'm-essen-1',
    category: 'Essen',
    prompt: 'Aus welchem Kanton stammt die Spezialität?',
    pairs: [
      { target: 'Raclette', answer: 'Wallis' },
      { target: 'Basler Läckerli', answer: 'Basel' },
      { target: 'Zuger Kirschtorte', answer: 'Zug' },
      { target: 'Bündner Nusstorte', answer: 'Graubünden' },
    ],
    decoy: 'Tessin',
  },
  {
    id: 'm-essen-2',
    category: 'Essen',
    prompt: 'Welche Spezialität gehört in welche Region?',
    pairs: [
      { target: 'Tirggel', answer: 'Zürich' },
      { target: 'Saucisson vaudois', answer: 'Waadt' },
      { target: 'Luzerner Chügelipastete', answer: 'Luzern' },
      { target: 'Appenzeller Käse', answer: 'Appenzellerland' },
    ],
    decoy: 'Schaffhausen',
  },

  // --- Persönlichkeiten ---
  {
    id: 'm-personen-1',
    category: 'Persönlichkeiten',
    prompt: 'Wofür ist diese Person bekannt?',
    pairs: [
      { target: 'Henri Dunant', answer: 'Gründung des Roten Kreuzes' },
      { target: 'Johanna Spyri', answer: 'Kinderbuch «Heidi»' },
      { target: 'Le Corbusier', answer: 'Moderne Architektur' },
      { target: 'Guillaume-Henri Dufour', answer: 'Erste genaue Landeskarte der Schweiz' },
    ],
    decoy: 'Entdeckung des Penicillins',
  },
  {
    id: 'm-personen-2',
    category: 'Persönlichkeiten',
    prompt: 'Ordne jeder Person ihr Werk oder ihre Leistung zu.',
    pairs: [
      { target: 'Huldrych Zwingli', answer: 'Reformation in Zürich' },
      { target: 'Auguste Piccard', answer: 'Ballonflug in die Stratosphäre' },
      { target: 'Alberto Giacometti', answer: 'Schlanke Bronzefiguren' },
      { target: 'Friedrich Dürrenmatt', answer: 'Theaterstück «Der Besuch der alten Dame»' },
    ],
    decoy: 'Roman «Homo faber»',
  },

  // --- Erfindungen ---
  {
    id: 'm-erfindungen-1',
    category: 'Erfindungen',
    prompt: 'Wer hat das erfunden?',
    pairs: [
      { target: 'Klettverschluss', answer: 'George de Mestral' },
      { target: 'Milchschokolade', answer: 'Daniel Peter' },
      { target: 'Cellophan', answer: 'Jacques Brandenberger' },
      { target: 'Conchiermaschine für Schokolade', answer: 'Rodolphe Lindt' },
    ],
    decoy: 'Henri Nestlé',
  },
  {
    id: 'm-erfindungen-2',
    category: 'Erfindungen',
    prompt: 'Welche Erfindung stammt von wem?',
    pairs: [
      { target: 'Sparschäler «Rex»', answer: 'Alfred Neweczerzal' },
      { target: 'Schweizer Offiziersmesser', answer: 'Karl Elsener' },
      { target: 'LSD', answer: 'Albert Hofmann' },
      { target: 'Kindermehl', answer: 'Henri Nestlé' },
    ],
    decoy: 'Daniel Peter',
  },

  // --- Sport ---
  {
    id: 'm-sport-1',
    category: 'Sport',
    prompt: 'In welcher Sportart wurde die Person berühmt?',
    pairs: [
      { target: 'Roger Federer', answer: 'Tennis' },
      { target: 'Lara Gut-Behrami', answer: 'Ski alpin' },
      { target: 'Fabian Cancellara', answer: 'Radsport' },
      { target: 'Simon Ammann', answer: 'Skispringen' },
    ],
    decoy: 'Schwingen',
  },
  {
    id: 'm-sport-2',
    category: 'Sport',
    prompt: 'Wo findet der Sportanlass statt?',
    pairs: [
      { target: 'Lauberhornrennen', answer: 'Wengen' },
      { target: 'Spengler Cup', answer: 'Davos' },
      { target: 'Unspunnenfest', answer: 'Interlaken' },
      { target: 'Weltcup am Chuenisbärgli', answer: 'Adelboden' },
    ],
    decoy: 'Grindelwald',
  },
];
