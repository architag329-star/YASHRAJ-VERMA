import {
  AboutProfile,
  ArchitecturalProject,
  ContactProfile,
  ProjectGalleryCard,
} from '../types/portfolio';
import archDesignCollegeImg from '../assets/images/arch_design_college_1797448248371.jpg';
import archPassiveHousingImg from '../assets/images/arch_passive_housing_1797448250783.jpg';
import archResidentialVillaImg from '../assets/images/arch_residential_villa_1797448250894.jpg';
import archInteriorStudioImg from '../assets/images/arch_interior_studio_1797448250737.jpg';

function createGalleryCards(
  title: string,
  heroUrl?: string,
): ProjectGalleryCard[] {
  return [
    {
      id: 'isometric_render',
      title: 'Isometric Room Render',
      subtitle: 'Axonometric View',
      caption: `${title} — Primary Isometric Spatial Render`,
      imageUrl: heroUrl,
    },
    {
      id: 'floor_plan',
      title: 'Floor Plan & Layout',
      subtitle: 'Scale 1:50',
      caption: `${title} — Dimensioned Architectural Plan`,
    },
    {
      id: 'cross_section',
      title: 'Axonometric Cross-Section',
      subtitle: 'Structural Elevation',
      caption: `${title} — Sectional Heights & Daylight Cut`,
    },
    {
      id: 'material_palette',
      title: 'Material Palette & Swatches',
      subtitle: 'Tactile Finishes',
      caption: `${title} — Timber, Glass, Brass & Textile Board`,
    },
    {
      id: 'evening_study',
      title: 'Atmospheric Lighting Study',
      subtitle: 'Dusk Illumination',
      caption: `${title} — Evening Warm Ambient Study`,
    },
  ];
}

export const INITIAL_PROJECTS: ArchitecturalProject[] = [
  // =========================================================================
  // INTERNSHIP PROJECTS (6 Isometric Interior & Architectural Spaces - Blue)
  // =========================================================================
  {
    id: 'sbi-branch-alwar',
    number: '01',
    title: 'SBI BRANCH ALWAR',
    wedgeLabel: 'SBI BRANCH ALWAR',
    category: 'internship',
    classificationLabel: 'Commercial · Client: State Bank Of India',
    discipline: 'Commercial Banking · Site: 465.71 sq.m',
    location: 'Alwar, Rajasthan',
    year: 'Axes Architects · Internship',
    dimensions: 'Built-up: 224.66 sq.m · Consultants: Axes Architects',
    archetype: 'sbi_alwar',
    description:
      "State Bank of India (SBI), India's largest public sector bank, proposes to establish a new branch in Alwar, Rajasthan, to expand its banking network and provide efficient, secure, and technology-driven financial services to the growing urban and semi-urban population. Designed to support digital banking initiatives, accommodate increasing footfall, and provide a comfortable, secure, and accessible environment.",
    architecturalApproach:
      'Complete commercial interior zoning across a 465.71 sq.m site and 224.66 sq.m built-up floorplate—integrating YONO digital desks, customer teller stations, waiting lounges, and a glazed manager cabin with Structural & MEP Consultants Axes Architects.',
    designObjectives: [
      'Accommodate increasing urban & semi-urban footfall with ergonomic customer seating',
      'Support digital banking initiatives through dedicated YONO kiosks and display walls',
      'Coordinate Structural & MEP services with Axes Architects for a secure, accessible hall',
    ],
    keyFeatures: [
      'Project Type: Commercial · Client: State Bank Of India',
      'Location: Alwar, Rajasthan · Site Area: 465.71 sq.m',
      'Built-up Area: 224.66 sq.m · Accessible Public Hall',
      'Structural & MEP Consultants: Axes Architects',
    ],
    materials: [
      { name: 'SBI Cobalt Blue', spec: 'Brand Cove & Skirt Trim', hex: '#0077C8' },
      { name: 'Vitrified Ivory Tile', spec: 'High-Traffic Branch Floor', hex: '#F3EFE6' },
      { name: 'Acoustic Tile Grid', spec: 'Modular Cassette Ceiling', hex: '#E4E7EC' },
      { name: 'Warm Teak Veneer', spec: 'Manager Cabin & Counters', hex: '#B47949' },
    ],
    galleryCards: [
      {
        id: 'isometric_render',
        title: 'Customer Banking Hall & YONO Desks',
        subtitle: 'State Bank Of India Alwar Branch',
        caption: 'Teller Counters, YONO Stations & Customer Waiting Lounge',
        imageUrl: '/assets/aistudio/image_011845db.png',
      },
      {
        id: 'cross_section',
        title: 'Officer Workstations & Manager Cabin',
        subtitle: 'Interior View 02',
        caption: 'Open Staff Desks, Glazed Manager Room & Column Grid',
        imageUrl: '/assets/aistudio/image_bbb45aca.png',
      },
      {
        id: 'evening_study',
        title: 'Waiting Lounge & Digital Banking Wall',
        subtitle: 'Interior View 03',
        caption: 'Customer Seating Zone, YONO Cash & SBI Savings Display',
        imageUrl: '/assets/aistudio/image_ec5b2659.png',
      },
      {
        id: 'material_palette',
        title: 'Material Palette & Finishes',
        subtitle: 'Tactile Specifications',
        caption: 'SBI Blue Trim, Vitrified Ivory Tile, Acoustic Ceiling & Teak',
      },
      {
        id: 'floor_plan',
        title: 'Area & Consultant Summary',
        subtitle: 'Site 465.71 sq.m · Built-up 224.66 sq.m',
        caption: 'Structural & MEP Consultant: Axes Architects · Alwar, Rajasthan',
      },
    ],
  },
  {
    id: 'rooftop-terrace',
    number: '02',
    title: 'ROOFTOP TERRACE',
    wedgeLabel: 'ROOFTOP TERRACE',
    category: 'internship',
    classificationLabel: 'Outdoor Pavilion · Residential',
    discipline: 'Terrace & Pergola Architecture',
    location: 'Jaipur · Internship',
    year: '2025–2026',
    dimensions: '8.2m × 6.8m · Open Deck',
    archetype: 'rooftop_terrace',
    description:
      'An elevated open-air pavilion framed by timber pergola louvers, frameless glass balustrades, lounge sunbeds, and integrated greenery.',
    architecturalApproach:
      'Dappled shade casting via spaced cedar pergola rafters above a two-tier indoor-outdoor dining and sky-lounge deck.',
    designObjectives: [
      'Create a breathable outdoor social terrace shielded from harsh midday sun',
      'Integrate seamless perimeter glass railings for uninterrupted views',
      'Pair sheltered indoor dining below with open-sky lounge seating above',
    ],
    keyFeatures: [
      'Spaced timber pergola shading deck',
      'Frameless glass perimeter balustrades',
      'Twin sun-loungers & central dining table',
      'Architectural concrete planter boxes',
    ],
    materials: [
      { name: 'Seasoned Teak', spec: 'Pergola Rafters', hex: '#C69566' },
      { name: 'Tempered Clear Glass', spec: '12mm Balustrade', hex: '#CBE3F0' },
      { name: 'Honed Travertine', spec: 'Slip-Resistant Deck', hex: '#EDE7DF' },
      { name: 'Botanical Foliage', spec: 'Planter Borders', hex: '#7AA37D' },
    ],
    galleryCards: createGalleryCards('ROOFTOP TERRACE'),
  },
  {
    id: 'living-lounge',
    number: '03',
    title: 'LIVING LOUNGE',
    wedgeLabel: 'LIVING LOUNGE',
    category: 'internship',
    classificationLabel: 'Sanchit & K.L. Sodhi Residence',
    discipline: 'Living Space & Custom Millwork',
    location: 'Jaipur · Internship',
    year: '2025–2026',
    dimensions: '6.6m × 5.2m · 3.3m Ceiling',
    archetype: 'living_lounge',
    description:
      'An inviting conversational living room anchored by a sculptural curved sofa, recessed library shelving, and warm evening floor lighting.',
    architecturalApproach:
      'Radial seating choreography facing a bespoke oak media wall, grounded by a low-pile textured rug and warm acoustic timber slats.',
    designObjectives: [
      'Encourage effortless conversation through curvilinear seating geometry',
      'Integrate floor-to-ceiling display shelving without visual clutter',
      'Balance cool daylight walls with warm brass and timber accents',
    ],
    keyFeatures: [
      'Curved 4-seat bouclé lounge sofa',
      'Integrated timber bookshelf & media wall',
      'Sculptural travertine coffee table',
      'Warm ambient arc floor lamp',
    ],
    materials: [
      { name: 'Smoked Walnut', spec: 'Built-in Shelving', hex: '#A97C56' },
      { name: 'Cream Bouclé', spec: 'Curved Sofa', hex: '#F2EFEA' },
      { name: 'Brushed Brass', spec: 'Luminaire Trim', hex: '#D4B16A' },
      { name: 'Slate Mist Paint', spec: 'Feature Wall', hex: '#5D7D9C' },
    ],
    galleryCards: createGalleryCards('LIVING LOUNGE'),
  },
  {
    id: 'kitchen-dining',
    number: '04',
    title: 'KITCHEN & DINING',
    wedgeLabel: 'KITCHEN & DINING',
    category: 'internship',
    classificationLabel: 'Culinary & Dining · Millwork',
    discipline: 'Functional Kitchen Architecture',
    location: 'Jaipur · Internship',
    year: '2025–2026',
    dimensions: '5.8m × 4.9m · 3.0m Ceiling',
    archetype: 'kitchen_dining',
    description:
      'A crisp L-shaped culinary studio pairing warm flat-panel cabinetry, honed stone worktops, and an intimate circular oak dining alcove.',
    architecturalApproach:
      'Ergonomic work-triangle planning separating prep zones from social dining while maximizing upper storage and daylight circulation.',
    designObjectives: [
      'Optimize appliance placement and prep counter continuity in an L-plan',
      'Pair warm timber cabinetry with durable matte quartz countertops',
      'Anchor the social corner with a 4-seat round dining table',
    ],
    keyFeatures: [
      'L-shaped custom oak & matte cabinetry',
      'Integrated stainless steel appliances',
      'Circular 4-seat timber dining ensemble',
      'Under-cabinet warm LED task lighting',
    ],
    materials: [
      { name: 'Natural Maple Veneer', spec: 'Cabinetry Doors', hex: '#D9B68E' },
      { name: 'Honed Sandstone', spec: 'Countertop & Splash', hex: '#F6EDE0' },
      { name: 'Beige Linen', spec: 'Trim Finish', hex: '#E7D5BA' },
      { name: 'Honey Chestnut', spec: 'Feature Accent', hex: '#9A5A2D' },
    ],
    galleryCards: createGalleryCards('KITCHEN & DINING'),
  },
  {
    id: 'bathroom-spa',
    number: '05',
    title: 'BATHROOM & SPA',
    wedgeLabel: 'BATHROOM & SPA',
    category: 'internship',
    classificationLabel: 'Novanta & Bansal Hospital',
    discipline: 'Sanitary & Spa Detailing',
    location: 'Jaipur · Internship',
    year: '2025–2026',
    dimensions: '4.2m × 3.6m · 2.9m Ceiling',
    archetype: 'bathroom_spa',
    description:
      'A serene wet-zone sanctuary featuring a sculptural freestanding soaking tub, frameless glass rain shower, and floating timber vanity.',
    architecturalApproach:
      'Clean wet-to-dry spatial zoning using large-format matte stone tiles, recessed niche lighting, and crisp chrome fixtures.',
    designObjectives: [
      'Separate dry vanity rituals from the enclosed glass shower and soaking tub',
      'Introduce soft daylighting through frosted clerestory glazing',
      'Specify tactile matte porcelain and moisture-sealed teak accents',
    ],
    keyFeatures: [
      'Sculptural freestanding soaking bathtub',
      'Frameless glass walk-in rain shower',
      'Floating oak vanity with backlit mirror',
      'Large-format limestone wall tiling',
    ],
    materials: [
      { name: 'Matte Limestone', spec: 'Wall & Floor Tile', hex: '#E6E9EC' },
      { name: 'Cast Acrylic Stone', spec: 'Freestanding Tub', hex: '#FFFFFF' },
      { name: 'Clear Tempered Glass', spec: 'Shower Partition', hex: '#CCE2EF' },
      { name: 'Sealed Teak', spec: 'Vanity Millwork', hex: '#C79B6D' },
    ],
    galleryCards: createGalleryCards('BATHROOM & SPA'),
  },
  {
    id: 'home-office',
    number: '06',
    title: 'HOME OFFICE',
    wedgeLabel: 'HOME OFFICE',
    category: 'internship',
    classificationLabel: 'SBI & Canara Bank · Workstations',
    discipline: 'Workspace & Banking Interiors',
    location: 'Alwar / Kota / Seenta · Internship',
    year: '2025–2026',
    dimensions: '4.5m × 4.0m · 3.0m Ceiling',
    archetype: 'home_office',
    description:
      'A focused architectural atelier and administrative workspace featuring a cantilevered oak desk, modular shelving, and acoustic clarity.',
    architecturalApproach:
      'Orienting workstations perpendicular to daylight glazing while coordinating custom furniture layouts and reflected ceiling illumination.',
    designObjectives: [
      'Design clutter-free workstations for architectural and banking offices',
      'Provide generous vertical shelving for project drawings and archives',
      'Combine ergonomic task seating with warm acoustic timber paneling',
    ],
    keyFeatures: [
      'Wide cantilevered oak studio desk',
      'Modular architectural library shelving',
      'Ergonomic sculpted task chair',
      'Warm task lamp & acoustic felt rug',
    ],
    materials: [
      { name: 'Quarter-Sawn Oak', spec: 'Drafting Desk', hex: '#CEA274' },
      { name: 'Warm Birch Frame', spec: 'Shelving Frame', hex: '#F6EDE0' },
      { name: 'Beige Acoustic Felt', spec: 'Acoustic Wall', hex: '#E5D3B6' },
      { name: 'Dark Espresso Walnut', spec: 'Feature Panel', hex: '#4A2B18' },
    ],
    galleryCards: createGalleryCards('HOME OFFICE'),
  },

  // =========================================================================
  // ACADEMIC PROJECTS (6 MNIT Jaipur Studios from CV - Violet Shades Theme)
  // =========================================================================
  {
    id: 'commercial-hub-nehru-place',
    number: '01',
    title: 'COMMERCIAL HUB · NEHRU PLACE',
    wedgeLabel: 'COMMERCIAL HUB',
    category: 'academic',
    classificationLabel: 'Semester 9 · Urban Design',
    discipline: 'Commercial Hub Development',
    location: 'Nehru Place, Jaipur, Rajasthan',
    year: 'Semester 9',
    dimensions: 'Urban District · Mixed-Use Hub',
    archetype: 'design_college',
    description:
      'Urban design intervention reimagining commercial hub development in Nehru Place, Jaipur with stepped public plazas, skybridges, and north-lit studios.',
    architecturalApproach:
      'Organizing commercial towers and pedestrian retail terraces around shaded central courts to foster vibrant civic life.',
    designObjectives: [
      'Re-stitch pedestrian connectivity across the Nehru Place urban fabric',
      'Integrate glare-free north daylighting into commercial workspaces',
      'Anchor public gathering around terraced amphitheater plazas',
    ],
    keyFeatures: [
      'Urban design masterplan & massing',
      'Elevated pedestrian skybridge connections',
      'Stepped public exhibition amphitheater',
      'Daylit commercial atrium volumes',
    ],
    materials: [
      { name: 'Vintage Putty', spec: 'Primary Frame', hex: '#F6F2E8' },
      { name: 'Basswood Louvers', spec: 'Solar Shading', hex: '#D6AC7D' },
      { name: 'Retro Slate Glass', spec: 'North Skylights', hex: '#5E7C94' },
      { name: 'Burnt Rust Steel', spec: 'Structural Trim', hex: '#B84E24' },
    ],
    galleryCards: createGalleryCards(
      'COMMERCIAL HUB · NEHRU PLACE',
      archDesignCollegeImg,
    ),
  },
  {
    id: 'passive-cooling-dissertation',
    number: '02',
    title: 'PASSIVE COOLING TECHNIQUES',
    wedgeLabel: 'PASSIVE COOLING',
    category: 'academic',
    classificationLabel: 'Semester 9 · Dissertation',
    discipline: 'Climate-Responsive Architecture',
    location: 'MNIT Jaipur · Dissertation',
    year: 'Semester 9',
    dimensions: 'Thermal Research & Application',
    archetype: 'passive_housing',
    description:
      'Architectural dissertation investigating passive cooling techniques—mutual shading, perforated jaali screens, thermal mass, and evaporative courts.',
    architecturalApproach:
      'Evaluating vernacular and contemporary passive envelope strategies to minimize mechanical cooling loads in hot and dry Indian climates.',
    designObjectives: [
      'Analyze passive solar shading, thermal inertia, and night-flush ventilation',
      'Test courtyard aspect ratios and evaporative microclimate cooling',
      'Translate climatic research into buildable residential cluster typologies',
    ],
    keyFeatures: [
      'Mutual shading cluster geometry',
      'Perforated jaali ventilation screens',
      'Timber pergola solar overhangs',
      'Evaporative courtyard water cooling',
    ],
    materials: [
      { name: 'Lime Sandstone Plaster', spec: 'High Thermal Mass', hex: '#F2ECE4' },
      { name: 'Timber Jaali', spec: 'Perforated Screen', hex: '#C69566' },
      { name: 'Terracotta Cool Roof', spec: 'Reflective Finish', hex: '#D9A790' },
      { name: 'Courtyard Water', spec: 'Evaporative Pool', hex: '#9D88D6' },
    ],
    galleryCards: createGalleryCards(
      'PASSIVE COOLING TECHNIQUES',
      archPassiveHousingImg,
    ),
  },
  {
    id: 'residential-township-jaipur',
    number: '03',
    title: 'RESIDENTIAL TOWNSHIP',
    wedgeLabel: 'TOWNSHIP JAIPUR',
    category: 'academic',
    classificationLabel: 'Semester 7 · Housing Studio',
    discipline: 'Residential Township Planning',
    location: 'Jaipur, Rajasthan',
    year: 'Semester 7',
    dimensions: 'Multi-Typology Masterplan',
    archetype: 'residential_villa',
    description:
      'Comprehensive residential township masterplan in Jaipur balancing cantilevered contemporary dwellings, shaded courts, and community green spines.',
    architecturalApproach:
      'Hierarchical circulation separating vehicular perimeter access from safe, landscaped internal pedestrian courtyards.',
    designObjectives: [
      'Deliver diverse residential unit typologies integrated with shared greens',
      'Shield west facades with rhythmic vertical timber louver screens',
      'Articulate clear structural cantilevers and private courtyard gardens',
    ],
    keyFeatures: [
      'Township zoning & street hierarchy',
      'Cantilevered contemporary residences',
      'Movable timber solar louver screens',
      'Central landscaped courtyard spine',
    ],
    materials: [
      { name: 'Exposed Concrete', spec: 'Cantilever Slabs', hex: '#DCDFE6' },
      { name: 'Teak Wood Louvers', spec: 'Solar Screen', hex: '#CE9E6E' },
      { name: 'Clear Double Glazing', spec: 'Atrium Curtain', hex: '#D6CFF0' },
      { name: 'Kota Stone Paving', spec: 'Courtyard Deck', hex: '#C7C3D4' },
    ],
    galleryCards: createGalleryCards(
      'RESIDENTIAL TOWNSHIP',
      archResidentialVillaImg,
    ),
  },
  {
    id: 'vidyadhar-bagh-documentation',
    number: '04',
    title: 'VIDYADHAR BAGH',
    wedgeLabel: 'VIDYADHAR BAGH',
    category: 'academic',
    classificationLabel: 'Semester 6 · Documentation',
    discipline: 'Heritage Measured Drawing',
    location: 'Vidyadhar Bagh, Jaipur',
    year: 'Semester 6',
    dimensions: 'Measured Heritage Survey',
    archetype: 'architag_library',
    description:
      'Measured architectural documentation of Vidyadhar Bagh in Jaipur, recording terraced garden pavilions, water channels, and colonnade geometry.',
    architecturalApproach:
      'Field measurement, hand drafting, and CAD reconstruction capturing historic proportions, axial symmetry, and climatic water features.',
    designObjectives: [
      'Produce accurate measured plans, sections, and pavilion elevations',
      'Document terraced garden levels and historic rainwater channels',
      'Analyze traditional Rajasthani pavilion shade and proportion ratios',
    ],
    keyFeatures: [
      'Terraced pavilion measured drawings',
      'Colonnade & arch proportion study',
      'Axial garden & water channel survey',
      'Archival CAD & ink documentation',
    ],
    materials: [
      { name: 'Jaipur Sandstone', spec: 'Historic Masonry', hex: '#E7CFC2' },
      { name: 'Araish Lime Plaster', spec: 'Traditional Finish', hex: '#F3ECE4' },
      { name: 'Carved Timber', spec: 'Brackets & Doors', hex: '#C49567' },
      { name: 'Plum Ink Line', spec: 'Measured Plate', hex: '#5A3A9E' },
    ],
    galleryCards: createGalleryCards('VIDYADHAR BAGH'),
  },
  {
    id: 'community-hub-jaipur',
    number: '05',
    title: 'COMMUNITY HUB · JAIPUR',
    wedgeLabel: 'COMMUNITY HUB',
    category: 'academic',
    classificationLabel: 'Semester 5 · Civic Studio',
    discipline: 'Public & Cultural Architecture',
    location: 'Jaipur, Rajasthan',
    year: 'Semester 5',
    dimensions: 'Civic Concourse & Halls',
    archetype: 'sbi_alwar',
    description:
      'A neighbourhood civic and community hub designed around accessible gathering halls, shaded forecourts, and porous public thresholds.',
    architecturalApproach:
      'Double-height glazed concourse linking multi-purpose workshops, exhibition rooms, and shaded outdoor seating.',
    designObjectives: [
      'Foster inclusive everyday social gathering across age groups',
      'Provide flexible acoustic halls alongside open-air community courts',
      'Establish clear public wayfinding and universal accessibility',
    ],
    keyFeatures: [
      'Double-height glazed civic portal',
      'Flexible community hall & library bay',
      'Acoustic timber baffle ceiling grid',
      'Accessible forecourt & ramp entry',
    ],
    materials: [
      { name: 'Acoustic Oak Slats', spec: 'Ceiling & Walls', hex: '#CE9F70' },
      { name: 'Matte Terrazzo', spec: 'Public Concourse', hex: '#ECEAEF' },
      { name: 'Royal Violet Accent', spec: 'Portal Fascia', hex: '#6B46C1' },
      { name: 'Safety Glazing', spec: 'Atrium Frontage', hex: '#DDD6F2' },
    ],
    galleryCards: createGalleryCards(
      'COMMUNITY HUB · JAIPUR',
      archInteriorStudioImg,
    ),
  },
  {
    id: 'resort-trivandrum-kerala',
    number: '06',
    title: 'RESORT · TRIVANDRUM',
    wedgeLabel: 'RESORT KERALA',
    category: 'academic',
    classificationLabel: 'Semester 4 · Hospitality Studio',
    discipline: 'Tropical Coastal Architecture',
    location: 'Trivandrum, Kerala',
    year: 'Semester 4',
    dimensions: 'Coastal Retreat · Tropical',
    archetype: 'novanta_hospital',
    description:
      'Tropical hospitality retreat in Trivandrum, Kerala responding to coastal monsoons with deep pitched overhangs, breezy pavilions, and timber decks.',
    architecturalApproach:
      'Low-impact pavilion clustering woven into lush coastal topography to preserve natural drainage and capture sea breezes.',
    designObjectives: [
      'Protect living pavilions against heavy monsoon rain and humid glare',
      'Frame serene coastal views through porous timber-louvered verandas',
      'Integrate restorative hospitality lounges and dining pavilions',
    ],
    keyFeatures: [
      'Breezy tropical pavilion clusters',
      'Deep protective roof overhangs',
      'Natural timber & laterite stone palette',
      'Open-air dining & lounge courts',
    ],
    materials: [
      { name: 'Kerala Laterite', spec: 'Red Stone Masonry', hex: '#B84E24' },
      { name: 'Tropical Teak', spec: 'Pavilion Joinery', hex: '#C99867' },
      { name: 'Warm Cream Plaster', spec: 'Breathable Wall', hex: '#F6F2E8' },
      { name: 'Mustard Ochre', spec: 'Roof Accent', hex: '#DF9A26' },
    ],
    galleryCards: createGalleryCards('RESORT · TRIVANDRUM'),
  },
];

export const INITIAL_ABOUT_PROFILE: AboutProfile = {
  name: 'YASHRAJ VERMA',
  role: 'Architecture Under-Graduate',
  rollNumber: '2022UAR1361',
  department: 'Department of Architecture and Planning',
  institution: 'Malaviya National Institute of Technology (MNIT) Jaipur, India',
  dob: '12.03.2003',
  cgpa: '6.07',
  bio: "Greetings! I'm Yashraj Verma, a final-year Bachelor of Architecture and Planning student at the Malaviya National Institute of Technology (MNIT), Jaipur, India. I am an enthusiastic and aspiring architect with a keen interest in exploring innovative design solutions and creating meaningful spaces. My approach to architecture focuses on balancing functionality, aesthetics, sustainability, and human experiences. Through my academic projects and professional internship, I have developed skills in architectural design, technical drawings, visualization, and material exploration. I look forward to applying my creativity, technical knowledge, and willingness to learn in a professional environment while contributing to thoughtful and impactful architectural projects.",
  education: [
    {
      degree: 'Bachelor of Architecture',
      institution: 'Malaviya National Institute of Technology Jaipur',
      note: 'CGPA : 6.07',
    },
    {
      degree: 'Higher Secondary',
      institution: 'St. Joseph Sr. Sec. School, Banda Sagar M.P.',
    },
    {
      degree: 'Secondary Education',
      institution: 'St. Joseph Sr. Sec. School, Banda Sagar M.P.',
    },
  ],
  digitalSkills: [
    { category: '2D Drawing', tools: ['AutoCAD'] },
    { category: '3D Modelling', tools: ['SketchUp'] },
    { category: 'BIM', tools: ['Revit'] },
    { category: 'Visualisation', tools: ['Twinmotion'] },
    { category: 'Post Production', tools: ['Canva', 'InDesign', 'Adobe Photoshop'] },
    { category: 'Manual', tools: ['Drafting', 'Model making'] },
  ],
  interests: ['Writing', 'Sketching', 'Reading', 'Poetry'],
  workExperience: {
    role: 'Intern Architect',
    mentorAndFirm: 'Worked with Ar. Saurabh Gupta at Axes Architects, Jaipur, Rajasthan',
    period: 'December 2025 – May 2026',
    summary:
      'Collaborated with Architects and Site Engineers in preparing design and technical drawings, 3D model, furniture designs, and interior renderings.',
    projects: [
      'Canara Bank Seenta, Rajasthan',
      'Novanta Hospital, Jaipur',
      'SBI Bank Alwar Branch, Rajasthan',
      'SBI Administration Office Kota',
      'Sanchit Residence, Jaipur',
      'SBI Local Head Office, Jaipur',
      'Bansal Hospital, Jaipur',
      'K.L. Sodhi Residence, Jaipur',
    ],
  },
  academicSemesters: [
    { semester: 'Semester 9', title: 'Urban Design: Commercial Hub development', location: 'Nehru Place, Jaipur' },
    { semester: 'Semester 9', title: 'Dissertation: Passive Cooling Techniques', location: 'MNIT Jaipur' },
    { semester: 'Semester 8', title: 'Internship', location: 'AXES ARCHITECTS, Jaipur' },
    { semester: 'Semester 7', title: 'Residential Township', location: 'Jaipur, Rajasthan' },
    { semester: 'Semester 6', title: 'Documentation', location: 'Vidyadhar Bagh, Jaipur' },
    { semester: 'Semester 5', title: 'Community Hub', location: 'Jaipur, Rajasthan' },
    { semester: 'Semester 4', title: 'Resort', location: 'Trivandrum, Kerala' },
    { semester: 'Semester 3', title: 'Primary School', location: 'Jaipur, Rajasthan' },
    { semester: 'Semester 2', title: 'Fast food kiosk', location: 'Jaipur, Rajasthan' },
    { semester: 'Semester 1', title: 'Basic Design and Visual Arts', location: 'MNIT Jaipur' },
  ],
  philosophyCards: [
    {
      id: 'phil-1',
      title: 'Functionality & Aesthetics',
      principle: '01 · Balanced Space',
      detail:
        'Balancing practical spatial planning with refined architectural form so everyday spaces feel effortless.',
      tintHex: '#FFFDF8',
    },
    {
      id: 'phil-2',
      title: 'Passive Sustainability',
      principle: '02 · Climatic Response',
      detail:
        'Drawing on passive cooling techniques, daylighting, and vernacular orientation to lower environmental impact.',
      tintHex: '#FBEEDB',
    },
    {
      id: 'phil-3',
      title: 'Human Experience',
      principle: '03 · Tactile Materiality',
      detail:
        'Exploring wood, stone, glass, and light to craft meaningful spaces rooted in human scale.',
      tintHex: '#EDE8FC',
    },
    {
      id: 'phil-4',
      title: 'Technical Execution',
      principle: '04 · Drawing to Site',
      detail:
        'Bridging AutoCAD, Revit BIM, SketchUp, and Twinmotion visualizations with real-world site engineering.',
      tintHex: '#E8F4E7',
    },
  ],
};

export const INITIAL_CONTACT_PROFILE: ContactProfile = {
  heading: "LET'S BUILD SOMETHING MEANINGFUL.",
  email: 'yrverma26@gmail.com',
  phone: '6263154358',
  location: 'MNIT Jaipur, Rajasthan, India',
  linkedinUrl: '[LinkedIn Profile URL — Editable]',
  behanceUrl: '[Behance Portfolio URL — Editable]',
  instagramUrl: '[Instagram Profile URL — Editable]',
};
