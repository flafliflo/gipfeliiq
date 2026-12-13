import type { Category, MatchQuestion, OrderQuestion } from '../types'

type P = [string, string]

const match = (n: number, prompt: string, pairs: P[], decoy: string): MatchQuestion => ({
  id: `literatur-welt-m${n}`,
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
  id: `literatur-welt-o${n}`,
  prompt,
  lowLabel,
  highLabel,
  unit,
  items: items.map(([label, value]) => ({ label, value })),
})

const category: Category = {
  id: 'literatur-welt',
  name: 'Weltliteratur',
  group: 'Kultur',
  scope: 'welt',
  icon: 'Library',
  match: [
    match(1, 'Wer hat das Werk geschrieben?', [
      ['Faust', 'Johann Wolfgang von Goethe'],
      ['Der Process', 'Franz Kafka'],
      ['Krieg und Frieden', 'Leo Tolstoi'],
      ['1984', 'George Orwell'],
    ], 'Ernest Hemingway'),
    match(2, 'Welcher Autor gehört zu welchem Werk?', [
      ['Don Quijote', 'Miguel de Cervantes'],
      ['Hamlet', 'William Shakespeare'],
      ['Die Göttliche Komödie', 'Dante Alighieri'],
      ['Madame Bovary', 'Gustave Flaubert'],
    ], 'Molière'),
    match(3, 'Wer schrieb diesen Roman?', [
      ['Moby Dick', 'Herman Melville'],
      ['Stolz und Vorurteil', 'Jane Austen'],
      ['Oliver Twist', 'Charles Dickens'],
      ['Dracula', 'Bram Stoker'],
    ], 'Mark Twain'),
    match(4, 'Welcher deutschsprachige Autor schrieb das Buch?', [
      ['Der Zauberberg', 'Thomas Mann'],
      ['Die Blechtrommel', 'Günter Grass'],
      ['Der Steppenwolf', 'Hermann Hesse'],
      ['Das Parfum', 'Patrick Süskind'],
    ], 'Heinrich Böll'),
    match(5, 'Aus welchem Land stammt der Dichter?', [
      ['Leo Tolstoi', 'Russland'],
      ['Dante Alighieri', 'Italien'],
      ['Miguel de Cervantes', 'Spanien'],
      ['Henrik Ibsen', 'Norwegen'],
    ], 'Schweden'),
    match(6, 'Aus welchem Land kommt die Autorin oder der Autor?', [
      ['Gabriel García Márquez', 'Kolumbien'],
      ['Jorge Luis Borges', 'Argentinien'],
      ['Haruki Murakami', 'Japan'],
      ['Chinua Achebe', 'Nigeria'],
    ], 'Südafrika'),
    match(7, 'Welches Heimatland hat die Autorin oder der Autor?', [
      ['Astrid Lindgren', 'Schweden'],
      ['Hans Christian Andersen', 'Dänemark'],
      ['Fjodor Dostojewski', 'Russland'],
      ['James Joyce', 'Irland'],
    ], 'Finnland'),
    match(8, 'In welchem Buch kommt die Figur vor?', [
      ['Winston Smith', '1984'],
      ['Gregor Samsa', 'Die Verwandlung'],
      ['Elizabeth Bennet', 'Stolz und Vorurteil'],
      ['Kapitän Ahab', 'Moby Dick'],
    ], 'Der Process'),
    match(9, 'Aus welchem Roman stammt die Figur?', [
      ['Sancho Pansa', 'Don Quijote'],
      ['Raskolnikow', 'Schuld und Sühne'],
      ['Jean Valjean', 'Die Elenden'],
      ['Heathcliff', 'Sturmhöhe'],
    ], 'Madame Bovary'),
    match(10, 'Welche Figur gehört zu welchem Buch?', [
      ['Frodo', 'Der Herr der Ringe'],
      ['Atticus Finch', 'Wer die Nachtigall stört'],
      ['Holden Caulfield', 'Der Fänger im Roggen'],
      ['Jay Gatsby', 'Der grosse Gatsby'],
    ], 'Moby Dick'),
    match(11, 'In welchem Werk spielt die Figur mit?', [
      ['Pip', 'Grosse Erwartungen'],
      ['Ebenezer Scrooge', 'Eine Weihnachtsgeschichte'],
      ['Kapitän Nemo', '20 000 Meilen unter dem Meer'],
      ['Phileas Fogg', 'In 80 Tagen um die Welt'],
    ], 'Die Schatzinsel'),
    match(12, 'Welches Epos stammt von welchem Dichter?', [
      ['Homer', 'Ilias'],
      ['Vergil', 'Aeneis'],
      ['Dante Alighieri', 'Göttliche Komödie'],
      ['John Milton', 'Das verlorene Paradies'],
    ], 'Beowulf'),
    match(13, 'Wer schrieb das Theaterstück?', [
      ['Romeo und Julia', 'William Shakespeare'],
      ['Wilhelm Tell', 'Friedrich Schiller'],
      ['Mutter Courage', 'Bertolt Brecht'],
      ['Antigone', 'Sophokles'],
    ], 'Friedrich Dürrenmatt'),
    match(14, 'Welche Figur hat dieser Autor erfunden?', [
      ['Arthur Conan Doyle', 'Sherlock Holmes'],
      ['Agatha Christie', 'Hercule Poirot'],
      ['Ian Fleming', 'James Bond'],
      ['J. M. Barrie', 'Peter Pan'],
    ], 'Arsène Lupin'),
    match(15, 'Wer schrieb dieses Kinderbuch?', [
      ['Michael Ende', 'Momo'],
      ['Roald Dahl', 'Charlie und die Schokoladenfabrik'],
      ['Erich Kästner', 'Emil und die Detektive'],
      ['Antoine de Saint-Exupéry', 'Der kleine Prinz'],
    ], 'Heidi'),
    match(16, 'Welcher russische Autor schrieb welches Werk?', [
      ['Fjodor Dostojewski', 'Die Brüder Karamasow'],
      ['Leo Tolstoi', 'Anna Karenina'],
      ['Michail Bulgakow', 'Der Meister und Margarita'],
      ['Nikolai Gogol', 'Die toten Seelen'],
    ], 'Doktor Schiwago'),
    match(17, 'Welches Werk stammt von welcher Person?', [
      ['Gabriel García Márquez', 'Hundert Jahre Einsamkeit'],
      ['Isabel Allende', 'Das Geisterhaus'],
      ['Jorge Luis Borges', 'Das Aleph'],
      ['Pablo Neruda', 'Zwanzig Liebesgedichte'],
    ], 'Pedro Páramo'),
    match(18, 'Welches Buch hat diese Autorin geschrieben?', [
      ['Mary Shelley', 'Frankenstein'],
      ['Virginia Woolf', 'Mrs Dalloway'],
      ['Simone de Beauvoir', 'Das andere Geschlecht'],
      ['Toni Morrison', 'Menschenkind'],
    ], 'Sturmhöhe'),
    match(19, 'Worum geht es im Buch?', [
      ['Frankenstein', 'Erschaffung eines künstlichen Menschen'],
      ['Moby Dick', 'Jagd auf einen weissen Wal'],
      ['Robinson Crusoe', 'Gestrandet auf einer Insel'],
      ['Die Verwandlung', 'Mann erwacht als Ungeziefer'],
    ], 'Rache eines Grafen'),
    match(20, 'Welcher Gattung gehört das Werk an?', [
      ['Dracula', 'Schauerroman'],
      ['Der Herr der Ringe', 'Fantasy'],
      ['Der Name der Rose', 'Historischer Kriminalroman'],
      ['Solaris', 'Science-Fiction'],
    ], 'Liebesroman'),
    match(21, 'Von wem stammt das Märchen oder die Geschichte?', [
      ['Brüder Grimm', 'Hänsel und Gretel'],
      ['Hans Christian Andersen', 'Die kleine Meerjungfrau'],
      ['Carlo Collodi', 'Pinocchio'],
      ['Wilhelm Hauff', 'Das kalte Herz'],
    ], 'Alice im Wunderland'),
  ],
  order: [
    order(1, 'Ordne die Werke nach ihrem Erscheinen.', 'früher', 'später', '', [
      ['Don Quijote', 1605],
      ['Robinson Crusoe', 1719],
      ['Faust I', 1808],
      ['Moby Dick', 1851],
      ['Der Process', 1925],
    ]),
    order(2, 'Ordne die Romane nach ihrem Erscheinungsjahr.', 'früher', 'später', '', [
      ['Gullivers Reisen', 1726],
      ['Frankenstein', 1818],
      ['Die Elenden', 1862],
      ['Dracula', 1897],
      ['1984', 1949],
    ]),
    order(3, 'Ordne die Bücher nach ihrer Veröffentlichung.', 'früher', 'später', '', [
      ['Stolz und Vorurteil', 1813],
      ['Oliver Twist', 1838],
      ['Anna Karenina', 1878],
      ['Der Zauberberg', 1924],
      ['Der Fänger im Roggen', 1951],
    ]),
    order(4, 'Ordne die Klassiker nach ihrem Erscheinungsjahr.', 'früher', 'später', '', [
      ['Die drei Musketiere', 1844],
      ['Madame Bovary', 1857],
      ['Alice im Wunderland', 1865],
      ['Die Schatzinsel', 1883],
      ['Der kleine Prinz', 1943],
    ]),
    order(5, 'Ordne die Werke nach ihrem Erscheinen.', 'früher', 'später', '', [
      ['Die Verwandlung', 1915],
      ['Der grosse Gatsby', 1925],
      ['Schöne neue Welt', 1932],
      ['Der Herr der Ringe', 1954],
      ['Hundert Jahre Einsamkeit', 1967],
    ]),
    order(6, 'Ordne die Dichter nach ihrem Geburtsjahr.', 'früher geboren', 'später geboren', '', [
      ['Dante Alighieri', 1265],
      ['William Shakespeare', 1564],
      ['Johann Wolfgang von Goethe', 1749],
      ['Leo Tolstoi', 1828],
      ['Franz Kafka', 1883],
    ]),
    order(7, 'Ordne die Autoren nach ihrem Geburtsjahr.', 'früher geboren', 'später geboren', '', [
      ['Charles Dickens', 1812],
      ['Fjodor Dostojewski', 1821],
      ['Mark Twain', 1835],
      ['Thomas Mann', 1875],
      ['Ernest Hemingway', 1899],
    ]),
    order(8, 'Ordne die Autoren nach dem Jahr ihres Literaturnobelpreises.', 'früher', 'später', '', [
      ['Thomas Mann', 1929],
      ['Hermann Hesse', 1946],
      ['Ernest Hemingway', 1954],
      ['Gabriel García Márquez', 1982],
      ['Orhan Pamuk', 2006],
    ]),
    order(9, 'Ordne die Schriftsteller nach ihrem Geburtsjahr.', 'früher geboren', 'später geboren', '', [
      ['Jane Austen', 1775],
      ['Charles Dickens', 1812],
      ['Jules Verne', 1828],
      ['George Orwell', 1903],
      ['Haruki Murakami', 1949],
    ]),
  ],
  place: [],
}

export default category
