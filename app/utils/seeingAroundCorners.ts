
export const STAFF = [
  {
    name: "Rita McGrath",
    avatar: "/uploads/6884a586-fec0-44b9-b462-127b665321d5.png",
    title: "Professor, Columbia Business School",
    affiliation: "Founder, Valize",
    linkedin: "https://www.linkedin.com/in/ritamcgrath/"
  },
  {
    name: "Kes Sampanthar",
    avatar: "/uploads/d2c362b3-f2eb-4e0d-bf86-111b6dd98d69.png",
    title: "Head of Advisory",
    affiliation: "Valize",
    linkedin: "https://www.linkedin.com/in/kessampanthar/"
  },
  {
    name: "Scott Wolfson",
    avatar: "/uploads/4bfbd5aa-c927-4d63-8052-1c1bf4904a39.png",
    title: "Managing Director",
    affiliation: "Valize",
    linkedin: "https://www.linkedin.com/in/scottwolfson/"
  }
];

export const SURVEY_QUESTIONS = [
  {
    title: 'Direct, personal experience at the edges',
    description: 'Do I have mechanisms to come in direct contact with the edges of my organization?',
    dbField: 'edges_response'
  },
  {
    title: 'Diverse perspectives on key decisions',
    description: 'Am I regularly gaining exposure to diverse perspectives?',
    dbField: 'perspective_response'
  },
  {
    title: 'Small, empowered agile teams',
    description: 'Am I trusting and empowering small, agile teams?',
    dbField: 'agility_response'
  },
  {
    title: 'Resources for little bets & experiments',
    description: 'Do I have mechanisms for placing \'little bets\'?',
    dbField: 'experiments_response'
  },
  {
    title: 'Regularly get out of the building',
    description: 'Do I regularly "get out of the building"?',
    dbField: 'exposure_response'
  },
  {
    title: 'Incentives that reward truth‑telling',
    description: 'Are incentives aligned with hearing uncomfortable news?',
    dbField: 'incentives_response'
  },
  {
    title: 'Systematic confrontation of disconfirming evidence',
    description: 'Am I making sure we\'re not ignoring inconvenient or disconfirming evidence?',
    dbField: 'denial_response'
  },
  {
    title: 'Talk to the future (unevenly distributed)',
    description: 'How do I go to where the future lives?',
    dbField: 'future_response'
  }
];

export const UNCERTAINTY_META = [
  {
    label: "S",
    title: "Social Uncertainties",
    description: "Select the uncertainty that feels most relevant, then share your thoughts.",
    signals: [
      "Global Aging Shift: Longer lives, lower birthrates tighten labor supply while fueling an expansive \"silver economy\" for age-inclusive products, services, and healthcare.",
      "Gen Z Leadership Transition: Gen Z's ascent demands transparency, flexibility, and purpose, reshaping management norms and brand authenticity worldwide.",
      "Normalized Remote Work: Hybrid models embed \"talent-anywhere,\" shrinking offices and altering urban economics, taxation, and hiring practices.",
      "Trust-Erosion Consumer: Deepfakes spur skepticism; brands gain edge through verified sourcing, transparency, and community-based credibility.",
      "Stakeholder Capitalism Expansion: Investors and employees reward firms aligning profits with climate, equity, and community metrics; laggards face discount.",
      "Workplace Mental-Health Focus: Burnout emphasizes mental well-being programs and flexible hours as core productivity levers.",
      "Employee & Consumer Activism: Online walkouts and boycotts pressure CEOs to address social and environmental controversies.",
      "Digital Community Fragmentation: Global niche forums replace geographic identity, spawning hyper-targeted products and radical echo-chambers.",
      "AI Companion Adoption: Chatbots mitigate loneliness, creating markets in virtual friendship and therapy while redefining \"connection.\"",
      "Mandatory Diversity Expectations: Diverse leadership and inclusive design become baseline; absence harms talent attraction and brand equity."
    ]
  },
  {
    label: "T",
    title: "Technological Uncertainties",
    description: "Select the uncertainty that feels most relevant, then share your thoughts.",
    signals: [
      "Enterprise AI Assistants: Generative co-pilots embed across workflows, boosting productivity, reshaping roles, and triggering mass reskilling plus governance challenges.",
      "Immersive & Synthetic Media: Deepfakes and widespread AR/VR blur reality, enable new commerce, and require robust authentication standards.",
      "Scalable Gene & Biotech Advances: CRISPR and mRNA therapies scale, promising disease cures and bio-manufactured foods while sparking ethical debate.",
      "Emerging Quantum Computing: Approaching quantum power threatens encryption, unlocks complex optimization, and intensifies national tech races.",
      "Advances in Clean Energy: Fusion progress and cheap renewables promise abundant carbon-free power, disrupting fossil economics and geopolitics.",
      "Autonomous Systems Expansion: Self-driving vehicles, drones, and robots deliver 24/7 efficiency yet raise liability and workforce-displacement issues.",
      "Commercial Space Growth: Reusable rockets catalyze satellite constellations, lunar resource plans, and space tourism, extending economic activity beyond Earth.",
      "Human Augmentation Technologies: Brain-computer interfaces, AR wearables, and exoskeletons enhance capabilities, challenging identity, equity, and workforce norms.",
      "Distributed Ledger & Web3: Blockchain and tokens enable peer-to-peer commerce, contest platform dominance, and attract regulator attention.",
      "Pervasive IoT & Digital Twins: Billions of sensors create self-optimizing environments and digital twins while escalating interoperability and cybersecurity demands."
    ]
  },
  {
    label: "E",
    title: "Economic Uncertainties",
    description: "Select the uncertainty that feels most relevant, then share your thoughts.",
    signals: [
      "Regionalized Supply Networks: Resilience prioritizes reshoring, friend-shoring, and regional blocs, redrawing cost structures and logistics landscapes.",
      "Digital Currency Evolution: Crypto and central-bank digital currencies modernize money flows, accelerate settlements, and challenge banking models.",
      "Automation Productivity Shifts: AI and robotics automate routine labor, boosting output and demanding large-scale reskilling plus new social contracts.",
      "Renewable Energy Economics: Plummeting solar-wind costs plus storage undermine hydrocarbons while spawning electrification opportunities.",
      "Platform Dominance Dynamics: Network-effect ecosystems capture value; linear firms must integrate or specialize to avoid marginalization.",
      "ESG Performance Metrics: Standardized impact disclosures steer capital toward responsible firms, exposing greenwashing risks.",
      "Intangible Asset Value: Data and IP surpass physical assets; monetization rises alongside antitrust and privacy scrutiny.",
      "Senior Consumer Markets: Wealthy older adults drive longevity tech, age-friendly services, and experiential travel demand.",
      "High-Rate Capital Environment: Elevated interest rates and volatile inflation force firms to rethink leverage, pricing, and hedging strategies.",
      "Emerging Market Growth: Expanding middle classes in Asia, Africa, LatAm power global consumption; multinationals pivot investments accordingly."
    ]
  },
  {
    label: "P",
    title: "Political Uncertainties",
    description: "Select the uncertainty that feels most relevant, then share your thoughts.",
    signals: [
      "Tech Geopolitical Decoupling: U.S.–China rivalry spurs rival standards, supply-chain separation, and heightened security vetting.",
      "Strengthened Tech Regulation: Tougher antitrust, AI, and privacy rules end laissez-faire era, demanding proactive compliance engagement.",
      "Mandatory Climate Policies: Carbon pricing, ICE bans, and green mandates compel high-emission sectors to pivot; innovators benefit.",
      "Persistent Political Polarization: Populism sustains policy swings, complicating long-term planning and pressuring brands to navigate societal rifts.",
      "Surveillance–Privacy Balance: AI monitoring expands as privacy protections strengthen, creating divergent regulatory regimes and compliance challenges.",
      "Evolving Global Alliances: Multipolar blocs reshape international norms; companies adjust strategies to divergent rulesets and standards.",
      "Demographic & Climate Migration: Climate stress and labor imbalances drive large migration flows, provoking nationalist pushback and integration opportunities.",
      "Advanced Defense Technologies: Nations invest in AI, space, and hypersonic weapons, raising cyber-attack risks and spurring tech spillovers.",
      "Non-State Governance Roles: Corporations and cities fill policy gaps, wielding quasi-sovereign influence yet facing accountability questions.",
      "Reform of Global Institutions: Bretton-Woods bodies face modernization or decline, shaping future trade, tax, and climate frameworks."
    ]
  }
];
