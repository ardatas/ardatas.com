import { istanbul, munich } from "./cities.js";
import { lab, labSeat, office, club } from "./rooms.js";
import { desk, seat } from "./desk.js";
import { studio } from "./studio.js";
import { trail } from "./trail.js";

export { isFlight } from "./navigation.js";

export const stops = [
  {
    id: "istanbul",
    title: "Istanbul",
    category: "Hometown",
    build: istanbul,
    label: "My high school",
    target: "school",
    spots: [
      ["roots", "Galata Tower", -3.05, 3.18, -0.65],
      ["ferry", "The Bosphorus", -2.32, 0.78, 3.17],
      ["school", "İstanbul Erkek Lisesi", 1.525, 3.74, -0.32],
    ],
    focus: { school: [1.525, 2.05, -1.02] },
  },
  {
    id: "munich",
    title: "Munich",
    category: "Studies at TUM",
    build: munich,
    label: "Hi, I’m Arda!",
    target: "about",
    spots: [
      ["munich", "Life in Munich", -3.1, 3.5, -1.25],
      ["tum", "Computer science at TUM", 1.05, 2.7, -1.25],
      ["garching", "U6 to Garching", 3.68, 1.55, 0.28],
    ],
  },
  {
    id: "research",
    title: "TUM AIS",
    category: "Research",
    build: lab,
    label: "Visit the lab",
    target: "research",
    station: {
      id: "datasets",
      seat: labSeat,
      luna: { x: -2, z: 0.63, yaw: 0.85 },
      camera: { x: -3.08, y: 1.2, z: -0.68, yaw: 1.05, pitch: 0.34 },
      reach: 2.12,
    },
    objects: [["datasets", -3.08, 1.72, -1.32, 1.35, 0.68]],
    spots: [
      ["datasets", "AIS desktop", -3.1, 2.32, -1.25],
      ["research", "Construction robotics", 2.8, 2.45, -1.05],
    ],
  },
  {
    id: "experience",
    title: "Uhrwerk.AI",
    category: "Engineering",
    build: office,
    label: "My work",
    target: "work",
    station: {
      id: "lounge",
      seat: { x: -2.68, y: 0.395, z: -1.64, yaw: -0.37 },
      luna: { x: -1.88, y: 0.98, z: -2.13, yaw: -0.36 },
      camera: { x: -3.14, y: 1.36, z: -0.7, yaw: 1.94, pitch: 0.33 },
      // Approach the sofa through the gap beside the television.
      approach: { x: -2.48, z: 0.25 },
      reach: 1.78,
    },
    objects: [
      ["lounge", -2.95, 1, -1.8, 1.3, 0.61],
      ["lounge", -3.76, 1.43, -0.08, 0.94, 0.64],
    ],
    spots: [
      ["lounge", "Watch TV", -2.75, 1.35, -1.65],
      ["zarm", "Earlier work", -3.3, 2.65, -3.1],
      ["work", "AI workflows", 2.6, 1.85, -1.2],
    ],
  },
  {
    id: "community",
    title: "TUM Blockchain Club",
    category: "Community",
    build: club,
    label: "Meet the club",
    target: "club",
    objects: [["award", 3.25, 2.07, -0.5, 0.77, 0.72]],
    spots: [
      ["events", "Conference & hackathon", -3.1, 2.2, -0.3],
      ["award", "MercaTUM demo", 3.25, 3.02, -0.5],
    ],
  },
  {
    id: "projects",
    title: "My desk",
    category: "Projects",
    build: desk,
    label: "Open projects",
    target: "files",
    station: {
      id: "tools",
      seat,
      luna: { x: 2.84, z: 1.53, yaw: 1.17 },
      camera: { x: 1.68, y: 1.04, z: 0.1, yaw: 1.35, pitch: 0.34 },
      reach: 1.53,
    },
    spots: [
      ["gear", "Trail gear", -3.1, 1.78, -1.72],
      ["files", "My laptop", 1.58, 1.92, -1.58],
      ["devices", "Everyday kit", 3.52, 1.25, -0.11],
    ],
    focus: { devices: [2.28, 1.55, -0.86] },
  },
  {
    id: "studio",
    title: "The studio",
    category: "Posts & vlogs",
    build: studio,
    label: "Read my posts",
    target: "posts",
    objects: [
      ["vlogs", -3.15, 1.68, -0.07, 0.6, 1.03],
      ["vlogs", -1.72, 2.64, -2.94, 1.21, 0.86],
    ],
    focus: { vlogs: [-3.15, 1.52, -0.07] },
    spots: [
      ["vlogs", "Vlogs", -3.15, 3.04, -0.07],
      ["posts", "Notebook", 1.65, 1.06, -0.15],
      ["contact", "Get in touch", 2.96, 1.29, -0.4],
    ],
  },
  {
    id: "trail",
    title: "Beyond the map",
    category: "What’s next?",
    build: trail,
    label: "What’s next?",
    target: "future",
    spots: [
      ["contact", "Send a message", 1.25, 1.1, 0.12],
      ["future", "Unknown territory", 3.4, 1.8, 0.2],
    ],
  },
];

export const pages = {
  about: [
    "Arda Taş",
    "I live in Munich, where I study computer science at TUM, work on industrial AI at the university and build software at Uhrwerk.AI. I grew up in Istanbul.",
    "The little tortoiseshell walking with me is Luna. Try tapping her.",
    [
      ["Meet Luna", "#luna"],
      ["Visit Istanbul", "@istanbul"],
      ["Get in touch", "#contact"],
      ["Full portfolio", "/portfolio/"],
    ],
  ],
  roots: [
    "Istanbul",
    "I grew up in Istanbul. Here on the European side of the Bosphorus, Galata Tower rises behind the ferry landing.",
    "Across the Golden Horn, in Cağaloğlu, is the school where I spent five years.",
    [
      ["My school", "#school"],
      ["Fly to Munich", "@munich"],
    ],
  ],
  ferry: [
    "Across the Bosphorus",
    "Istanbul is the city I grew up in. From the ferry you can see both sides of the Bosphorus, Europe on one side and Asia on the other.",
    "",
    [
      ["My high school", "#school"],
      ["Fly to Munich", "@munich"],
    ],
  ],
  school: [
    "İstanbul Erkek Lisesi",
    "This was my high school from September 2020 to June 2025. I earned my German Abitur here before moving to Munich to study computer science at TUM.",
    "The school occupies the former Düyun-u Umumiye building in Cağaloğlu.",
    [
      ["Fly to Munich", "@munich"],
      [
        "School building and history",
        "https://istanbulerkeklisesi.meb.k12.tr/icerikler/okulbinamiz_125845.html",
      ],
    ],
  ],
  luna: [
    "Luna",
    "My cat, my hiking companion on this map and the only one here who can get away with stepping on my keyboard.",
    "Look for her little white bib, green eyes and ginger paws.",
  ],
  munich: [
    "Life in Munich",
    "Munich is home now. My week takes me between university, the research lab in Garching, work and events with the TUM Blockchain Club.",
    "When I get outside the city, I like heading for the mountains.",
    [
      ["University", "#tum"],
      ["Visit the club", "@community"],
      ["Take the trail", "@trail"],
    ],
  ],
  tum: [
    "Computer science",
    "I study computer science at the Technical University of Munich with a minor in mathematics. I’m particularly interested in GPU performance and AI inference.",
    "I also represented Informatics students in the winter semester of 2025/26 and the summer semester of 2026.",
    [
      ["Try our Julia renderer", "/julia/"],
      ["Visit the lab", "@research"],
    ],
  ],
  garching: [
    "Next stop, Garching",
    "My research takes me to the mechanical engineering building on TUM’s Garching campus. That’s where I work with the Institute of Automation and Information Systems.",
    "",
    [["Head to the lab", "@research"]],
  ],
  research: [
    "Robotics research",
    "I work as a research assistant at TUM’s Institute of Automation and Information Systems in Garching. I use large language models to help researchers search industrial data from construction robotics experiments.",
    "My system connects questions about sensor readings, video and audio to the original files. I tested it using two projects with the same name to make sure their records stayed separate.",
    [
      ["Inspect the data", "#datasets"],
      ["Research write-up", "/projects/tum-ais.html"],
      ["TUM AIS", "https://www.mec.ed.tum.de/en/ais/homepage/"],
    ],
  ],
  work: [
    "Uhrwerk.AI",
    "I’m a working student software engineer in Munich. I build AI workflows that automate ERP and CRM tasks for mid-sized German companies.",
    "I connect third-party APIs with OAuth, build tools for agents and test how the system handles invalid input and retries.",
    [
      ["Watch TV on the couch", "#lounge"],
      ["My earlier internship", "#zarm"],
      ["Experience timeline", "/portfolio/#experience"],
    ],
  ],
  zarm: [
    "Before Munich",
    "In June and July 2022 I interned in the IT department at ZARM, the Center of Applied Space Technology and Microgravity in Bremen. I set up a Debian Linux virtual machine and saw how the team used high-performance computing to study drop-tower experiments.",
    "",
    [["More about ZARM", "/projects/hawkvision.html"]],
  ],
  club: [
    "TUM Blockchain Club",
    "I’m part of the core team at TUM Blockchain Club. I work on external affairs, coordinate with industry partners and help organize our conference and hackathon.",
    "I also built the websites for the Blockchain & AI Hackathon and the Trading Challenge.",
    [
      ["Event websites", "#events"],
      ["Our hackathon project", "#award"],
    ],
  ],
  events: [
    "Around the stage",
    "At TUM Blockchain Club I help bring students and industry partners together. I built the hackathon website so the team could update tracks, prizes and schedules without changing the layout.",
    "",
    [
      ["Hackathon", "https://hackathon.tum-blockchain.com/"],
      ["Trading Challenge", "https://trading.tum-blockchain.com/"],
    ],
  ],
  mercatum: [
    "MercaTUM",
    "Our on-demand language model marketplace prototype earned third place in the BSV Association’s DeFi Rails for Agentic Payments track at the 2026 TUM Blockchain & AI Hackathon.",
    "Each task starts with a quote and a spending cap. The server checks the payment receipt before running the model.",
    [
      ["View demo", "#award"],
      ["Project notes", "/projects/mercatum.html"],
      ["Devfolio", "https://devfolio.co/projects/mercatum-2a92"],
    ],
  ],
  gear: [
    "Packed for the trail",
    "I keep three jackets by my desk. There’s a black puffer, a blue jacket and a lighter black one with a yellow lining.",
    "My sunglasses usually end up on top of my head.",
    [
      ["My backpack", "#pack"],
      ["Follow the trail", "@trail"],
    ],
  ],
  pack: [
    "My backpack",
    "My black backpack has a crisscrossed cord down the back. I keep my water bottle in the side pocket.",
    "",
    [
      ["Back to the jackets", "#gear"],
      ["Follow the trail", "@trail"],
    ],
  ],
  devices: [
    "On my desk",
    "I code on the silver laptop. Open the folders to explore my projects, or sit down to see the tools I use.",
    "",
    [
      ["Browse projects", "#files"],
      ["Go to the studio", "@studio"],
    ],
  ],
  posts: [
    "Field notes",
    "A few things I’ve written about my work, from finding a bug in a renderer to keeping industrial research data traceable.",
    "",
    [
      ["Profiling a SIMD Julia-set renderer", "/projects/julia.html"],
      ["Searching experiment records", "/projects/tum-ais.html"],
      ["Building Purus", "/projects/purus.html"],
      ["Saved links", "/links/"],
    ],
  ],
  vlogs: [
    "Behind the camera",
    "I film with the Osmo Pocket 4 Creator Combo. A mini tripod, a wireless mic and a fill light round out my kit.",
    "I’ll share my first vlog here once it’s ready.",
    [["Find me online", "#contact"]],
  ],
  future: [
    "An open trail",
    "I don’t know where the next stretch leads yet. That’s why the stepping stones disappear into the clouds.",
    "If you’re building something you’d like to tell me about, I’d love to hear from you.",
    [
      ["Get in touch", "#contact"],
      ["Back to Munich", "@munich"],
    ],
  ],
  contact: [
    "Get in touch",
    "Have a project in mind or a question about my research?",
    "",
    [
      ["inquiries@ardatas.com", "mailto:inquiries@ardatas.com"],
      ["LinkedIn", "https://linkedin.com/in/arda-tas"],
      ["X · @simdiverge", "https://x.com/simdiverge"],
      ["GitHub", "https://github.com/ardatas"],
      ["Instagram & TikTok", "/me/"],
    ],
  ],
};
