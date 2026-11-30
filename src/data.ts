export type Category = 'Houses' | 'Cultural' | 'Hospitality' | 'Restoration' | 'Workspace';

export interface Room { name: string; area: number; x: number; y: number; w: number; h: number }

export interface Project {
  slug: string;
  title: string;
  type: string;
  category: Category;
  location: string;
  year: number;
  size: string;
  client: string;
  collaborators: string;
  photographer: string;
  tones: [string, string];
  lead: string;
  intro: string;
  body: string[];
  shots: { full: string; pairA: string; pairB: string; tall: string; tallCaption: string };
  gallery: string[];
  materials: { name: string; supplier: string; tone: string }[];
  rooms: Room[];
  before?: string;
  after?: string;
}

const planHouse: Room[] = [
  { name: 'Living', area: 46, x: 20, y: 20, w: 300, h: 190 },
  { name: 'Kitchen', area: 21, x: 320, y: 20, w: 160, h: 110 },
  { name: 'Dining', area: 19, x: 480, y: 20, w: 100, h: 190 },
  { name: 'Pantry', area: 6, x: 320, y: 130, w: 160, h: 80 },
  { name: 'Bedroom', area: 17, x: 20, y: 210, w: 190, h: 150 },
  { name: 'Bath', area: 8, x: 210, y: 210, w: 110, h: 150 },
  { name: 'Entry', area: 12, x: 320, y: 210, w: 260, h: 150 },
];
const planCultural: Room[] = [
  { name: 'Reading room', area: 120, x: 20, y: 20, w: 380, h: 240 },
  { name: 'Foyer', area: 34, x: 400, y: 20, w: 180, h: 140 },
  { name: 'Cloakroom', area: 9, x: 400, y: 160, w: 180, h: 100 },
  { name: 'Archive', area: 28, x: 20, y: 260, w: 240, h: 100 },
  { name: 'Workroom', area: 22, x: 260, y: 260, w: 320, h: 100 },
];
const planHotel: Room[] = [
  { name: 'Bar in the kiln', area: 64, x: 20, y: 20, w: 220, h: 220 },
  { name: 'Lobby', area: 48, x: 240, y: 20, w: 200, h: 140 },
  { name: 'Library', area: 30, x: 440, y: 20, w: 140, h: 140 },
  { name: 'Dining hall', area: 92, x: 240, y: 160, w: 340, h: 200 },
  { name: 'Kitchen', area: 38, x: 20, y: 240, w: 220, h: 120 },
];

const T = {
  oak: '#B89A72', lime: '#E4E0D6', concrete: '#A7A7A1', zinc: '#8F959A', linen: '#D9D0BF',
  ash: '#CDBFA5', brick: '#9A5A42', granite: '#7E7D78', steel: '#5C6166', larch: '#B07F55',
};

export const projects: Project[] = [
  {
    slug: 'villa-naust', title: 'Villa Naust', type: 'House', category: 'Houses', location: 'Zealand', year: 2024,
    size: '310 m²', client: 'Private', collaborators: 'Brix & Aagaard Engineers, Tove Lind Landscape', photographer: 'Rasmus Holt',
    tones: ['#353C48', '#B5824F'],
    lead: 'A family house on the north coast of Zealand, set low behind a line of old beech trees.',
    intro: 'The rooms step down the slope in four half-levels, so each one gets its own piece of the evening sky. From the road you see a timber wall and a door. From the garden you see everything.',
    body: [
      'The family asked for a house that would feel the same in February as in June. We answered with thick walls, small openings to the north and one long window to the west, where the sea is.',
      'The concrete was cast against rough spruce boards and left as it came out of the formwork. The oak floors run continuously through all four levels, so the steps read as furniture rather than as stairs.',
    ],
    shots: { full: 'West elevation at dusk, all rooms lit', pairA: 'Living room, afternoon light on board-marked concrete', pairB: 'Oak stair between the second and third level', tall: 'Entrance hall seen from the street door', tallCaption: 'The entrance hall is the darkest room in the house. Everything after it gets brighter.' },
    gallery: ['Kitchen at breakfast', 'Window seat, west wall', 'Bathroom in lime plaster', 'Beech trees from the bedroom', 'Garden steps', 'Roof edge in zinc'],
    materials: [
      { name: 'Oak', supplier: 'Skovgaard Eg, Jutland', tone: T.oak },
      { name: 'Lime plaster', supplier: 'Hvidsten Kalk', tone: T.lime },
      { name: 'Board-marked concrete', supplier: 'Brdr. Holm Beton', tone: T.concrete },
      { name: 'Zinc', supplier: 'Nordisk Zink', tone: T.zinc },
      { name: 'Linen', supplier: 'Fanø Hør', tone: T.linen },
    ],
    rooms: planHouse,
  },
  {
    slug: 'the-lime-house', title: 'The Lime House', type: 'Restoration', category: 'Restoration', location: 'Aarhus', year: 2023,
    size: '540 m²', client: 'Lund Family Trust', collaborators: 'Brix & Aagaard Engineers, Aarhus City Heritage Office', photographer: 'Rasmus Holt',
    tones: ['#CBC2B2', '#857B6D'],
    lead: 'An 1870s merchant’s house in the Latin Quarter of Aarhus, brought back to lime.',
    intro: 'We removed three layers of gypsum board, two suspended ceilings and a 1970s kitchen. Underneath was the original house, more or less intact. We kept the crooked floors.',
    body: [
      'Every wall was replastered by hand in hot-mixed lime, in three coats over eleven weeks. Lime takes its time to cure, and it lets the old brick breathe in a way gypsum never did.',
      'New work is kept plain and easy to tell apart: a steel stair, oak joinery without mouldings, and lighting set into the window reveals instead of the ceilings.',
    ],
    shots: { full: 'Street facade on Mejlgade after restoration', pairA: 'Second floor salon with restored floorboards', pairB: 'New steel stair against the old brick', tall: 'Lime-washed stairwell, looking up', tallCaption: 'The stairwell took three coats of lime and one long summer to dry.' },
    gallery: ['Salon doors, restored', 'Window reveal with integrated light', 'Kitchen in oak and lime', 'Attic before insulation', 'Hand-planed floorboards', 'Courtyard wall'],
    materials: [
      { name: 'Lime plaster', supplier: 'Hvidsten Kalk', tone: T.lime },
      { name: 'Reclaimed pine', supplier: 'Genbrugstræ Aarhus', tone: '#C2A27A' },
      { name: 'Blackened steel', supplier: 'Smedien Vest', tone: T.steel },
      { name: 'Oak', supplier: 'Skovgaard Eg, Jutland', tone: T.oak },
      { name: 'Linen', supplier: 'Fanø Hør', tone: T.linen },
    ],
    rooms: planHouse,
    before: 'Second floor salon before work began, gypsum walls and dropped ceiling',
    after: 'The same salon after restoration, lime walls and original ceiling height',
  },
  {
    slug: 'pavilion-for-still-water', title: 'Pavilion for Still Water', type: 'Cultural', category: 'Cultural', location: 'Skagen', year: 2023,
    size: '180 m²', client: 'Skagen Art Association', collaborators: 'Brix & Aagaard Engineers, Nordlys Acoustics', photographer: 'Ane Krogh',
    tones: ['#93A6AB', '#E1DFD6'],
    lead: 'A reading and listening room at the edge of a flooded gravel pit outside Skagen.',
    intro: 'One room, one long window and a roof that collects rain into a shallow pool along the north wall. On a calm day the pool and the lake read as one surface.',
    body: [
      'The association wanted a place where people would stay longer than they planned. We made the room a little too big for the number of chairs in it, and kept the window low enough to see the water while sitting.',
      'The roof is larch on glulam beams, lined underneath with perforated oak panels tuned for spoken voice and small ensembles.',
    ],
    shots: { full: 'The pavilion from across the lake, early morning', pairA: 'The long window at seated height', pairB: 'Rain pool along the north wall', tall: 'Larch roof and oak ceiling panels', tallCaption: 'The ceiling panels are perforated at three densities, depending on where people sit.' },
    gallery: ['Entrance path through the heather', 'Concert setup for twelve', 'Reading chairs by the window', 'Roof edge and rain chain', 'Lake in fog', 'Night view with one lamp'],
    materials: [
      { name: 'Larch', supplier: 'Thy Skovdistrikt', tone: T.larch },
      { name: 'Oak', supplier: 'Skovgaard Eg, Jutland', tone: T.oak },
      { name: 'Board-marked concrete', supplier: 'Brdr. Holm Beton', tone: T.concrete },
      { name: 'Zinc', supplier: 'Nordisk Zink', tone: T.zinc },
      { name: 'Wool felt', supplier: 'Kvadrat-Lund Væveri', tone: '#7E8079' },
    ],
    rooms: planCultural,
  },
  {
    slug: 'kiln-hotel', title: 'Kiln Hotel', type: 'Hospitality', category: 'Hospitality', location: 'Bornholm', year: 2022,
    size: '2,400 m²', client: 'Kjær Hospitality', collaborators: 'Brix & Aagaard Engineers, Studio Mosgaard Lighting', photographer: 'Ane Krogh',
    tones: ['#764835', '#D0B38C'],
    lead: 'Twenty-two rooms in the shell of a brickworks on Bornholm’s south coast.',
    intro: 'The drying sheds became the corridors and the guest rooms. The round kiln, which fired bricks until 1968, is now the bar. We spent a winter on the island before drawing anything.',
    body: [
      'Most of the old brick stayed exposed, cleaned with water and soft brushes and nothing stronger. Where new walls were needed we used lime render in a colour mixed from the brickworks’ own clay.',
      'Guest rooms are small and calm: an oak bed platform, a window seat, a bath behind a linen curtain. The views do the rest.',
    ],
    shots: { full: 'The brickworks from the beach at low sun', pairA: 'Guest room with window seat', pairB: 'Bar inside the old kiln', tall: 'Corridor in a former drying shed', tallCaption: 'The corridors follow the old drying sheds, 84 metres end to end.' },
    gallery: ['Lobby fireplace', 'Breakfast in the dining hall', 'Brick vault over the bar', 'Bath behind linen', 'Sauna on the dunes', 'Chimney at dusk'],
    materials: [
      { name: 'Reclaimed brick', supplier: 'Hasle Teglværk', tone: T.brick },
      { name: 'Lime render', supplier: 'Hvidsten Kalk', tone: '#D9C3A6' },
      { name: 'Oak', supplier: 'Skovgaard Eg, Jutland', tone: T.oak },
      { name: 'Linen', supplier: 'Fanø Hør', tone: T.linen },
      { name: 'Bornholm granite', supplier: 'Rønne Stenhuggeri', tone: T.granite },
    ],
    rooms: planHotel,
  },
  {
    slug: 'studio-ash', title: 'Studio Ash', type: 'Workspace', category: 'Workspace', location: 'Copenhagen', year: 2022,
    size: '420 m²', client: 'Ask Møbelsnedkeri', collaborators: 'Brix & Aagaard Engineers', photographer: 'Rasmus Holt',
    tones: ['#58564F', '#BEB8AB'],
    lead: 'A workshop and office for a furniture maker in Copenhagen’s Nordvest.',
    intro: 'Ash floors, ash benches and a sawtooth roof that keeps the light even from nine to four. The workshop and the office share one room, separated by a glass wall and a long table.',
    body: [
      'The building was a 1950s print works with a failing roof. We replaced it with five north-facing sawtooth bays, so the makers never work in direct sun and never need lights on during the day.',
      'All of the joinery was made in the workshop itself, during the eight months of construction.',
    ],
    shots: { full: 'Sawtooth roof from the courtyard', pairA: 'Workshop floor under the north light', pairB: 'Glass wall between workshop and office', tall: 'Timber store along the east wall', tallCaption: 'Timber is stored where the makers can see it from their benches.' },
    gallery: ['Long table at lunch', 'Ash bench detail', 'Tool wall', 'Office corner', 'Courtyard gate', 'Finished chairs waiting'],
    materials: [
      { name: 'Ash', supplier: 'Ask Møbelsnedkeri', tone: T.ash },
      { name: 'Polished concrete', supplier: 'Brdr. Holm Beton', tone: '#9C9C96' },
      { name: 'Galvanised steel', supplier: 'Smedien Vest', tone: '#A3A7A8' },
      { name: 'Glass', supplier: 'Glasmester Nørrebro', tone: '#C9D1CF' },
      { name: 'Wool felt', supplier: 'Kvadrat-Lund Væveri', tone: '#6F716C' },
    ],
    rooms: planCultural,
  },
  {
    slug: 'house-on-the-ridge', title: 'House on the Ridge', type: 'House', category: 'Houses', location: 'Sweden', year: 2021,
    size: '260 m²', client: 'Private', collaborators: 'Lindgren Konstruktion, Tove Lind Landscape', photographer: 'Ane Krogh',
    tones: ['#4A5747', '#C8C4B2'],
    lead: 'A summer house on a granite ridge near Kullaberg, looking across the Kattegat.',
    intro: 'The plan bends twice to stay clear of the bedrock, which gives every room a different view of the water. Nothing was blasted. The house sits on twelve steel pins drilled into the rock.',
    body: [
      'Outside it is clad in untreated larch that has already turned silver on the weather side. Inside the walls are lime plaster and the floors are wide oak boards, oiled and nothing more.',
      'The family uses the house from April to October. In winter it is closed, and the shutters fold over the glass.',
    ],
    shots: { full: 'The house on the ridge from the sea', pairA: 'Living room at the first bend', pairB: 'Larch cladding, weather side', tall: 'Bedroom looking north over the rock', tallCaption: 'The bedrock runs under the bedroom floor, visible through a glass panel.' },
    gallery: ['Terrace at the second bend', 'Folding shutters closed', 'Outdoor shower', 'Kitchen window', 'Path down to the water', 'Moss on granite'],
    materials: [
      { name: 'Larch', supplier: 'Thy Skovdistrikt', tone: T.larch },
      { name: 'Lime plaster', supplier: 'Hvidsten Kalk', tone: T.lime },
      { name: 'Oak', supplier: 'Skovgaard Eg, Jutland', tone: T.oak },
      { name: 'Granite', supplier: 'On site', tone: T.granite },
      { name: 'Linen', supplier: 'Fanø Hør', tone: T.linen },
    ],
    rooms: planHouse,
  },
  {
    slug: 'the-reading-room', title: 'The Reading Room', type: 'Cultural', category: 'Cultural', location: 'Odense', year: 2020,
    size: '950 m²', client: 'Odense Libraries', collaborators: 'Brix & Aagaard Engineers, Nordlys Acoustics', photographer: 'Rasmus Holt',
    tones: ['#6A6053', '#D6CAB6'],
    lead: 'A neighbourhood library inside a former tram depot in Odense.',
    intro: 'The reading room sits under the original steel trusses, lit from a new clerestory that runs the full length of the roof. The tram rails are still in the floor.',
    body: [
      'The depot had been empty for twenty years. We cleaned and repainted the trusses, insulated the roof from above and kept the brick walls bare inside.',
      'Shelving is low so the whole room can be seen from the door. Children’s books are at the far end, where the noise matters least.',
    ],
    shots: { full: 'The depot facade on a winter evening', pairA: 'Reading room under the trusses', pairB: 'Tram rails set into the new floor', tall: 'Clerestory light on the north wall', tallCaption: 'The clerestory faces north, so the light stays soft on the pages all day.' },
    gallery: ['Children’s corner', 'Study tables by the brick wall', 'Returns desk', 'Archive stairs', 'Entrance canopy', 'Late opening, Thursday'],
    materials: [
      { name: 'Painted steel', supplier: 'Smedien Vest', tone: '#4F5554' },
      { name: 'Oak', supplier: 'Skovgaard Eg, Jutland', tone: T.oak },
      { name: 'Old brick', supplier: 'On site', tone: '#8E5D4A' },
      { name: 'Linoleum', supplier: 'Dansk Linoleum', tone: '#7D7466' },
      { name: 'Wool felt', supplier: 'Kvadrat-Lund Væveri', tone: '#6F716C' },
    ],
    rooms: planCultural,
  },
  {
    slug: 'fold-house', title: 'Fold House', type: 'House', category: 'Houses', location: 'Zealand', year: 2019,
    size: '205 m²', client: 'Private', collaborators: 'Brix & Aagaard Engineers', photographer: 'Rasmus Holt',
    tones: ['#878A82', '#E3E0D7'],
    lead: 'A single-storey house under a folded concrete roof outside Roskilde.',
    intro: 'The roof was cast in one pour over two days. The walls beneath it are mostly glass and oak, so the roof seems to float above the fields.',
    body: [
      'The folds are not decoration. They stiffen a 16 metre span without columns, and they channel rain to two spouts at the gable ends.',
      'It was the first house we built from foundation to furniture, and it set the way we have worked since.',
    ],
    shots: { full: 'The folded roof over the fields', pairA: 'Kitchen under the deepest fold', pairB: 'Rain spout at the west gable', tall: 'Oak wall and sliding door', tallCaption: 'Every oak board in the house came from one tree, felled in 2017.' },
    gallery: ['Underside of the roof', 'Garden room', 'Bath in concrete', 'Sliding door detail', 'Winter field', 'Fireplace'],
    materials: [
      { name: 'Board-marked concrete', supplier: 'Brdr. Holm Beton', tone: T.concrete },
      { name: 'Oak', supplier: 'Skovgaard Eg, Jutland', tone: T.oak },
      { name: 'Glass', supplier: 'Glasmester Nørrebro', tone: '#C9D1CF' },
      { name: 'Zinc', supplier: 'Nordisk Zink', tone: T.zinc },
      { name: 'Linen', supplier: 'Fanø Hør', tone: T.linen },
    ],
    rooms: planHouse,
  },
];

export const categories: { name: Category; line: string; tones: [string, string] }[] = [
  { name: 'Houses', line: 'Private houses for families who plan to stay. Most take three years from first visit to keys.', tones: ['#353C48', '#B5824F'] },
  { name: 'Cultural', line: 'Libraries, pavilions and rooms for listening, mostly for municipalities and foundations.', tones: ['#93A6AB', '#E1DFD6'] },
  { name: 'Hospitality', line: 'Small hotels where the building is the reason to make the trip.', tones: ['#764835', '#D0B38C'] },
  { name: 'Restoration', line: 'Old buildings brought back with the materials they were built from.', tones: ['#CBC2B2', '#857B6D'] },
  { name: 'Workspace', line: 'Workshops and studios for people who make things with their hands.', tones: ['#58564F', '#BEB8AB'] },
];

export interface Article {
  slug: string; title: string; category: string; date: string; dek: string; ratio: string; tones: [string, string];
  image: string; sections: { h: string; p: string[] }[]; quote: string;
}

export const articles: Article[] = [
  {
    slug: 'why-we-still-draw-by-hand', title: 'Why we still draw by hand', category: 'Process', date: '12 November 2026', ratio: '4/5', tones: ['#BDB6A7', '#5F5B53'],
    dek: 'Every project starts on paper, usually at the long table, usually with a soft pencil.', image: 'Pencil plan of Villa Naust on tracing paper',
    quote: 'A pencil line is a guess you can still argue with.',
    sections: [
      { h: 'The first month', p: ['For the first month of a project we do not open the computer. We draw plans, sections and the view from the kitchen sink, and we draw them badly on purpose.', 'Rough drawings invite people to change them. Clients point at a wall and ask why it is there. That question is worth more than any rendering.'] },
      { h: 'What the screen is for', p: ['Once the plan settles, everything moves into the model. We use it for coordination with engineers, quantities and the drawings the builder needs.', 'The model is precise and that is its job. It is a poor place to have ideas, because everything in it already looks finished.'] },
      { h: 'Keeping the habit', p: ['New people at the studio get a pad of tracing paper and a box of 4B pencils on their first day. Most of them have not drawn by hand since school.', 'After a few weeks they stop apologising for their drawings. That is usually when the good ones start.'] },
    ],
  },
  {
    slug: 'lime-is-slow', title: 'Lime is slow, and that is the point', category: 'Material', date: '21 October 2026', ratio: '3/2', tones: ['#E2DDD2', '#A59E90'],
    dek: 'Notes from eleven weeks of replastering The Lime House in Aarhus.', image: 'Plasterer applying the second coat of lime in the stairwell',
    quote: 'You cannot hurry lime. You can only plan around it.',
    sections: [
      { h: 'Three coats', p: ['Hot-mixed lime goes on in three coats: a coarse scratch coat, a levelling coat and a thin finish. Each one needs days to firm up before the next.', 'On a cold week in Aarhus that can mean ten days between coats. The schedule has to allow for weather we cannot predict.'] },
      { h: 'Why bother', p: ['Lime lets moisture pass through the wall. In an old brick house that matters more than anything else we did, because trapped water is what had been destroying the walls for fifty years.', 'It also looks different. The surface has a depth that paint over gypsum never gets.'] },
      { h: 'The people who do it', p: ['There are perhaps a dozen plasterers in Denmark who still work this way. We have worked with the same two on every lime project since 2016.'] },
    ],
  },
  {
    slug: 'a-winter-on-bornholm', title: 'A winter on Bornholm', category: 'Project', date: '30 September 2026', ratio: '1/1', tones: ['#764835', '#C9AE8A'],
    dek: 'Before drawing Kiln Hotel, two of us spent four months living next to the brickworks.', image: 'The brickworks chimney in January snow',
    quote: 'By February we knew which rooms would be cold, and which would be loud.',
    sections: [
      { h: 'Why we went', p: ['The client wanted a hotel that felt like it belonged to the island. We did not know the island. So Maja and Jonas rented a house in Hasle and went to the site every day from November to February.', 'They measured, but mostly they watched: where the wind came from, when the sun reached the drying sheds, where the light was best at four in the afternoon.'] },
      { h: 'What it changed', p: ['The first scheme put the guest rooms in the kiln. After a winter there, it was obvious the kiln was too dark and too round for sleeping, and perfect for a bar.', 'The rooms moved into the drying sheds, where every one of them now faces the sea.'] },
    ],
  },
  {
    slug: 'the-north-light-problem', title: 'The north light problem', category: 'Process', date: '2 September 2026', ratio: '3/2', tones: ['#9AA7AC', '#DCDAD2'],
    dek: 'How we think about daylight in a country where the sun barely clears the roofs in December.', image: 'Daylight study model of Studio Ash under an artificial sky',
    quote: 'In Denmark, the window you leave out matters as much as the one you put in.',
    sections: [
      { h: 'Low sun', p: ['In Copenhagen the winter sun stays below twelve degrees. It comes in sideways, deep into rooms, and it is gone by half past three.', 'Most of our plans start with a sun study for the shortest day of the year, not the longest.'] },
      { h: 'Even light for work', p: ['For workshops and libraries we want the opposite: steady light without glare. That is why Studio Ash and The Reading Room both take their light from the north, through the roof.'] },
      { h: 'Testing it', p: ['We build card models at 1:20 and photograph them under an artificial sky in the basement. It is slow, and it has caught mistakes that no software warned us about.'] },
    ],
  },
  {
    slug: 'fourteen-at-one-table', title: 'Fourteen people at one table', category: 'Studio', date: '14 August 2026', ratio: '4/5', tones: ['#6E6A62', '#CFC8BA'],
    dek: 'The studio has never had separate offices. Here is how that works at fourteen.', image: 'The long table at the Strandgade studio during Friday review',
    quote: 'If you can hear the project, you can help with it.',
    sections: [
      { h: 'One room', p: ['Everyone works at the same eleven-metre table, founders included. Models sit in the middle. Phone calls happen in the stairwell.', 'It is louder than an office with doors. It is also why problems get found on Tuesday instead of at the site meeting.'] },
      { h: 'Friday review', p: ['Every Friday at three, each project gets ten minutes on the wall. Anyone can comment. The person presenting decides what to do with it.'] },
    ],
  },
  {
    slug: 'notes-on-board-marked-concrete', title: 'Notes on board-marked concrete', category: 'Material', date: '19 June 2026', ratio: '1/1', tones: ['#A7A7A1', '#5D5E5A'],
    dek: 'What we have learned from casting walls against rough timber on six projects.', image: 'Close-up of spruce board marks on the Villa Naust living room wall',
    quote: 'The wall keeps a record of the boards, knots and all.',
    sections: [
      { h: 'Choosing the boards', p: ['We use rough-sawn spruce, 100 mm wide, and we pick the boards ourselves at the yard. Knots and grain show in the finished wall, so the selection matters.'] },
      { h: 'Releasing the form', p: ['The boards are soaked before the pour and stripped after three days. Strip them too early and the edges crumble. Too late and the grain sticks.', 'We test a sample panel on every project, in the same weather the real walls will be cast in.'] },
    ],
  },
];

export interface Person { name: string; role: string; bio: string; since: number }

export const team: Person[] = [
  { name: 'Ingrid Halvard', role: 'Founding partner', since: 2011, bio: 'Ingrid trained at the Royal Danish Academy and worked in Basel for six years before starting the studio. She leads the houses and still draws the first plan of every one.' },
  { name: 'Tomas Rehn', role: 'Founding partner', since: 2011, bio: 'Tomas runs the cultural and hospitality work and most of the site meetings. Before Halvard he spent eight years with a contractor in Aarhus, which shows.' },
  { name: 'Maja Lindqvist', role: 'Associate', since: 2015, bio: 'Maja led Kiln Hotel from the first winter on Bornholm to opening night. She is Swedish, and handles all our work across the sound.' },
  { name: 'Jonas Brandt', role: 'Associate', since: 2016, bio: 'Jonas leads restoration. He knows every lime plasterer in Denmark by first name and most of the heritage officers too.' },
  { name: 'Signe Dahl', role: 'Interior architect', since: 2017, bio: 'Signe designs the joinery, lighting and textiles, and decides where the furniture goes long before the walls are built.' },
  { name: 'Anders Bech', role: 'Architect', since: 2018, bio: 'Anders runs the technical drawings and coordination with engineers. He wrote our detail library, which everyone now relies on.' },
  { name: 'Freja Mølgaard', role: 'Architect', since: 2019, bio: 'Freja worked on Pavilion for Still Water and The Reading Room. She leads the acoustic work with Nordlys.' },
  { name: 'Nikolaj Vest', role: 'Project architect', since: 2019, bio: 'Nikolaj is on site more than he is at his desk. He ran construction on Villa Naust and House on the Ridge.' },
  { name: 'Clara Østergaard', role: 'Interior architect', since: 2020, bio: 'Clara joined from a furniture maker in Jutland. She led the interiors at Kiln Hotel and Studio Ash.' },
  { name: 'Emil Kragh', role: 'Model maker', since: 2020, bio: 'Emil builds every model in the studio, from 1:500 site blocks to the 1:20 daylight studies in the basement.' },
  { name: 'Ida Thorsen', role: 'Architect', since: 2021, bio: 'Ida works on the houses with Ingrid, and on the studio’s sun studies. She came to us from Oslo.' },
  { name: 'Lukas Fogh', role: 'Architectural graduate', since: 2024, bio: 'Lukas finished at Aarhus School of Architecture in 2024. He is working on two houses on Zealand.' },
  { name: 'Sara Holm-Nielsen', role: 'Studio manager', since: 2014, bio: 'Sara runs the studio: contracts, finances, hiring and the calendar. Nothing ships without passing her desk.' },
  { name: 'Mikkel Juul', role: 'Visualisation', since: 2022, bio: 'Mikkel makes the images and films we use with clients, usually after the hand drawings and before the model is final.' },
];

export const timeline = [
  { year: '2011', title: 'Two desks in Christianshavn', text: 'Ingrid Halvard and Tomas Rehn start the studio in a basement on Overgaden, with one client and a borrowed plotter.', tones: ['#6E6A62', '#CFC8BA'] as [string, string] },
  { year: '2014', title: 'The first house', text: 'A small summer house on Møn is finished. Sara Holm-Nielsen joins to run the studio, and we stop doing our own accounts.', tones: ['#5E6B58', '#D3CFBF'] as [string, string] },
  { year: '2017', title: 'Strandgade', text: 'Ten people now. We move into a former ship chandlery on Strandgade, with a long table and a basement for models.', tones: ['#7C766B', '#E0DACD'] as [string, string] },
  { year: '2020', title: 'The Reading Room opens', text: 'Our first public building. Odense opens the library in a former tram depot, and it is full on the first Saturday.', tones: ['#6A6053', '#D6CAB6'] as [string, string] },
  { year: '2023', title: 'Water and lime', text: 'Pavilion for Still Water and The Lime House both finish in the same autumn, one new and one 150 years old.', tones: ['#93A6AB', '#E1DFD6'] as [string, string] },
  { year: '2026', title: 'Fourteen', text: 'Fourteen people, eight built projects and eleven on the table. Still one room, still drawing by hand first.', tones: ['#353C48', '#B5824F'] as [string, string] },
];

export const process = [
  { verb: 'Listen', text: 'We visit the site with you, more than once, in different weather. We ask how you live now and what you would change.' },
  { verb: 'Draw', text: 'Plans and sections by hand at the long table. Rough enough to argue with, so the important decisions happen early.' },
  { verb: 'Model', text: 'Card models at 1:50 and 1:20, tested for daylight in the basement. Then the digital model for engineers and permits.' },
  { verb: 'Build', text: 'We stay on site through construction, every week, and we choose the materials with the builders.' },
  { verb: 'Return', text: 'One year after you move in we come back, to see what worked and what we would do differently next time.' },
];

export const awards = [
  { year: '2024', name: 'Nordic Daylight Prize', result: 'Winner', project: 'Villa Naust' },
  { year: '2023', name: 'Danish Building Heritage Award', result: 'Winner', project: 'The Lime House' },
  { year: '2023', name: 'Baltic Pavilion Prize', result: 'Shortlist', project: 'Pavilion for Still Water' },
  { year: '2022', name: 'Nordic Hospitality Design Awards, small hotel', result: 'Winner', project: 'Kiln Hotel' },
  { year: '2020', name: 'Odense Building Award', result: 'Winner', project: 'The Reading Room' },
];

export const wall = [
  'Formwork for the Fold House roof', 'Sun study model, 1:20', 'Hasle brickworks before work', 'Lime samples on the studio wall',
  'Site hut at Kullaberg', 'Oak boards drying', 'Friday review', 'Casting the Villa Naust stair', 'Rain chain test, Skagen',
  'Material table at Strandgade', 'Shutters being fitted', 'The long table at night', 'Kiln vault cleaning', 'Tracing paper, Villa Naust',
];
export const wallTones: [string, string][] = [
  ['#8A8C86', '#D9D7CF'], ['#C9C4B6', '#6F6A60'], ['#7A4A38', '#C7A784'], ['#E2DDD2', '#A9A293'], ['#4A5747', '#B9B6A4'],
  ['#B89A72', '#6E5B44'], ['#6E6A62', '#CFC8BA'], ['#A7A7A1', '#55564F'], ['#93A6AB', '#E1DFD6'], ['#BDB6A7', '#5F5B53'],
  ['#58564F', '#BEB8AB'], ['#2E3238', '#8A7556'], ['#764835', '#D0B38C'], ['#E4E0D6', '#B3AC9E'],
];

export const studio = {
  email: 'studio@halvard.dk',
  jobs: 'jobs@halvard.dk',
  phone: '+45 33 12 48 07',
  street: 'Strandgade 27B',
  city: '1401 Copenhagen K',
  instagram: 'https://instagram.com/halvardstudio',
  linkedin: 'https://www.linkedin.com/company/halvard-studio',
};

export const quote = {
  text: 'They spent a whole winter on the island before drawing a single room. You can feel that in every corner of the hotel.',
  name: 'Marianne Kjær',
  role: 'Owner, Kiln Hotel',
};
