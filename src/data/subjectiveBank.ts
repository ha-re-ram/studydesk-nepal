import type { SubjectiveModel } from './mcqBankTypes';
import { EXTRA_SUBJECTIVE_MODELS } from './subjectiveExtra';

const BASE_SUBJECTIVE_MODELS: SubjectiveModel[] = [
  {
    id: 'sub-1',
    exam: ['Lok Sewa', 'NRB', 'NTC'],
    subject: 'Security & TLS',
    marks: '10 Marks',
    question: 'Compare Symmetric and Asymmetric Cryptography. Explain how HTTPS (TLS) combines both to secure banking and government portals.',
    outline: `1. DEFINITION (2 lines): Cryptography ensures confidentiality, integrity & authenticity over untrusted networks.
2. COMPARISON TABLE:
   • Symmetric: 1 shared key | 100×–1000× faster | Key distribution hard | AES, ChaCha20
   • Asymmetric: Public + Private key pair | Slower | Easy key distribution | RSA, ECC
3. HYBRID TLS FLOW DIAGRAM:
   [Browser] <--1. Asymmetric Handshake (RSA/ECDHE shares Session Key)--> [Server]
   [Browser] <==2. Fast Symmetric Channel (AES-256 bulk data)==> [Server]
4. CONCLUSION: Hybrid TLS yields both secure key exchange and high-speed encryption.`,
  },
  {
    id: 'sub-2',
    exam: ['Lok Sewa', 'NEC'],
    subject: 'Operating Systems',
    marks: '10 Marks',
    question: 'Explain Virtual Memory and Demand Paging. How does the OS handle a Page Fault step-by-step?',
    outline: `1. VIRTUAL MEMORY: Decouples logical address space from physical RAM, running apps larger than RAM.
2. DEMAND PAGING: Lazy swapper loads pages into RAM frames only when referenced.
3. 6-STEP PAGE FAULT HANDLER:
   (1) CPU references page → Page Table invalid bit triggers trap to OS
   (2) OS verifies valid access in PCB
   (3) Locate free frame (or run LRU/FIFO replacement if full)
   (4) Disk I/O reads missing page into frame
   (5) Update Page Table with frame # & valid bit ('v')
   (6) Restart interrupted instruction
4. CONCLUSION: Maximizes multiprogramming while requiring thrashing control.`,
  },
  {
    id: 'sub-3',
    exam: ['Lok Sewa', 'NRB'],
    subject: 'Nepali ICT Law',
    marks: '10 Marks',
    question: 'Explain the Electronic Transaction Act (ETA) 2063 of Nepal: major provisions, digital signature mechanism & challenges.',
    outline: `1. INTRO: Enacted 2063 BS (2006 AD) to legalize e-records, digital signatures & penalize cybercrime.
2. PKI DIAGRAM: [Subscriber] --(Private Key)--> [Digital Signature] --(Public Key via OCC)--> [Verifier]
3. PROVISIONS: Sec 4 (legal validity), Sec 5–7 (Digital Signatures), OCC licensing, Sec 44–59 (offenses: up to NPR 2L fine / 5 yrs jail), IT Tribunal.
4. CHALLENGES: Outdated penalties vs modern ransomware, limited forensic labs outside Kathmandu.
5. CONCLUSION: Needs modernization aligned with Cyber Security Policy 2080 & Digital Nepal Framework.`,
  },
  {
    id: 'sub-4',
    exam: ['NRB', 'Banks'],
    subject: 'NRB / FinTech',
    marks: '10 Marks',
    question: 'What is Core Banking Solution (CBS)? Explain Zero Trust Architecture (ZTA) and digital payment gateway security under NRB.',
    outline: `1. CBS: Centralized real-time banking software (Finacle, T24) uniting all branches to a single core DB.
2. ZTA: 'Never Trust, Always Verify' — continuous auth for every user, device & API regardless of LAN.
3. SECURITY CONTROLS:
   • TLS 1.3 end-to-end encryption + HSM for PIN/key protection
   • MFA, Tokenization, WAF, DDoS mitigation & 24/7 SIEM/SOC
   • Compliance with NRB IT Guidelines, ISO 27001 & PCI-DSS
4. CONCLUSION: Active-Active DC + DR site + Zero Trust safeguards Nepal's National Payment Switch.`,
  },
  {
    id: 'sub-5',
    exam: ['NTC'],
    subject: 'NTC Telecom',
    marks: '10 Marks',
    question: 'Explain FTTH GPON architecture used by Nepal Telecom. Discuss OLT, optical splitter, ONT, wavelengths & troubleshooting.',
    outline: `1. OVERVIEW: Passive Optical Network delivering high-speed triple-play (data, voice, IPTV) over single fiber.
2. ARCHITECTURE: [Central Office OLT] ===(1490/1310 nm)===> [Passive Splitter 1:64] ---> [Customer ONT/Router]
3. WAVELENGTHS: 1490 nm downstream, 1310 nm upstream, 1550 nm RF video.
4. TROUBLESHOOTING: Optical power meter (RX -8 to -27 dBm), OTDR for fiber cuts, PPPoE/VLAN checks, LOS LED.
5. CONCLUSION: GPON dramatically reduces active field power needs & scales to 2.5G/1.25G (and XGS-PON 10G).`,
  },
  {
    id: 'sub-6',
    exam: ['NTC', 'Lok Sewa'],
    subject: 'Computer Networks',
    marks: '10 Marks',
    question: 'Compare OSPF and BGP routing protocols. Explain MPLS traffic engineering benefits for a national telecom backbone.',
    outline: `1. OSPF (IGP): Link-State, Dijkstra SPF, intra-AS, Metric = Cost, AD = 110, Area 0 backbone.
2. BGP (EGP): Path Vector, TCP port 179, inter-AS internet routing, AS-PATH policy control.
3. MPLS: Label-based forwarding (L2.5 shim header) enabling fast failover, L3 VPNs, QoS & Traffic Engineering.
4. CONCLUSION: NTC/ISPs run OSPF/IS-IS internally + MPLS forwarding + BGP at peering edges.`,
  },
  {
    id: 'sub-7',
    exam: ['Lok Sewa'],
    subject: 'DBMS',
    marks: '10 Marks',
    question: 'Design an ER diagram and normalized relational schema (3NF) for a National Land Registration System (LRIMS) in Nepal.',
    outline: `1. ENTITIES: Owner(owner_id, name, citizenship_no), Parcel(parcel_id, kitta_no, area, district, ward), Transaction(txn_id, date, type, amount), Office(office_id, name).
2. RELATIONSHIPS: Owner (M:N) Parcel via Ownership(share_pct, acquired_date); Parcel (1:N) Transaction; Office (1:N) Transaction.
3. NORMALIZATION: Separate district/ward lookups to remove transitive dependencies → satisfies 3NF/BCNF.
4. INTEGRITY: Primary keys + Foreign keys + audit logs for tamper-evident history.`,
  },
  {
    id: 'sub-8',
    exam: ['Lok Sewa', 'Sakha Adhikrit'],
    subject: 'E-Governance',
    marks: '10 Marks',
    question: 'Evaluate the role of GIDC, Nagarik App, and Digital Nepal Framework 2019 in modernizing public service delivery.',
    outline: `1. CONTEXT: DNF 2019 covers 8 sectors & 80 initiatives (Digital Foundation, Agriculture, Health, Education, Energy, Tourism, Finance, Urban).
2. CORE PLATFORMS: GIDC Singha Durbar + Hetauda DR site, Nagarik App (single citizen gateway), e-GP (bolpatra.gov.np), LRIMS.
3. BENEFITS: Reduced paper queues, transparency, lower corruption, data-driven policymaking.
4. CHALLENGES: Digital divide, cybersecurity threats, siloed ministry databases (need NeGIF interoperability).
5. CONCLUSION: Interoperable citizen-first APIs + strong privacy law will unlock DNF's potential.`,
  },
  {
    id: 'sub-9',
    exam: ['Sakha Adhikrit'],
    subject: 'Governance (Paper 2)',
    marks: '10 Marks',
    question: 'Critically evaluate intergovernmental coordination among Federal, Provincial & Local levels under Nepal Constitution 2072.',
    outline: `1. CONSTITUTIONAL BASIS: Schedules 5–9 distribute powers; Article 232 mandates cooperation, coexistence & coordination.
2. MECHANISMS: National Coordination Council (Art. 235 laws), Inter-Provincial Council (Art. 234), Fiscal Commission.
3. CHALLENGES: Overlapping concurrent lists, delayed federal umbrella acts, limited local technical HR.
4. SOLUTIONS: Clarify laws promptly, strengthen capacity building & e-governance fiscal dashboards.`,
  },
  {
    id: 'sub-10',
    exam: ['NRB', 'Lok Sewa', 'NTC'],
    subject: 'Interview',
    marks: 'Oral Board',
    question: 'How would you handle a sudden ransomware attack or core database outage on a bank/government server during peak hours?',
    outline: `1. CONTAIN: Immediately isolate infected subnets — do NOT wipe logs or pay ransom.
2. FAILOVER: Switch traffic to DR site / immutable offline backup to restore service within RTO.
3. FORENSICS & PATCH: Identify vector (phishing, unpatched VPN/API), patch & rotate privileged credentials.
4. REPORT: Escalate to management, NRB/CERT regulatory teams & publish post-mortem lessons.`,
  },
];

export const SUBJECTIVE_MODELS: SubjectiveModel[] = [
  ...BASE_SUBJECTIVE_MODELS,
  ...EXTRA_SUBJECTIVE_MODELS,
];

export interface ExamPrepTrack {
  id: string;
  exam: string;
  badge: string;
  pay: string;
  necRule: string;
  calendar: string;
  focusAreas: string[];
  fourWeekPlan: { week: string; goal: string }[];
}

export const EXAM_PREP_TRACKS: ExamPrepTrack[] = [
  {
    id: 'track-ntc',
    exam: 'Nepal Telecom (NTC) — Telecom Engineer (Computer, Level 7)',
    badge: 'NTC',
    pay: 'NPR 65k–75k/mo + profit bonus + 4G/FTTH',
    necRule: 'Active NEC License MANDATORY',
    calendar: 'Kartik or Chaitra (~10 seats)',
    focusAreas: [
      'FTTH GPON (1490/1310 nm, splitters, OLT/ONT, OTDR)',
      'MPLS, OSPF, BGP, VLAN/802.1Q, IPv4/IPv6 & Linux admin',
      '4G LTE EPC, 5G Network Slicing, DWDM, VoIP (SIP/RTP)',
      'BSS/OSS billing, RADIUS/PPPoE, SNMP & Cybersecurity',
    ],
    fourWeekPlan: [
      { week: 'Week 1', goal: 'Networking deep-dive (OSI, CIDR, OSPF/BGP, MPLS) + 100 NTC/CN MCQs' },
      { week: 'Week 2', goal: 'Optical & Telecom (GPON FTTH, DWDM, GSM/LTE/5G, SIP/RTP)' },
      { week: 'Week 3', goal: 'DBMS/SQL, OS/Linux permissions, BSS/OSS & SNMP monitoring' },
      { week: 'Week 4', goal: 'Timed 10-mark diagrams (FTTH, MPLS backbone, LTE EPC) + 2 mocks' },
    ],
  },
  {
    id: 'track-nrb',
    exam: 'Nepal Rastra Bank (NRB) — Assistant Director (IT, Level 7)',
    badge: 'NRB',
    pay: 'NPR 100,110/mo (~18–22L/yr CTC + 4% loans)',
    necRule: 'No NEC needed (UGC Equivalence only)',
    calendar: 'Notice: Kartik • Exam: Magh–Chaitra',
    focusAreas: [
      'Core Banking Solutions (Finacle, T24), RTGS & National Payment Switch',
      'Zero Trust, ISO/IEC 27001, PCI-DSS, HSM, Tokenization & SIEM/SOC',
      'NRB IT Guidelines, BAFIA 2073, AML/CFT & Disaster Recovery (RPO/RTO)',
      'Complex SQL, DBMS transactions, Networking + Quantitative Math',
    ],
    fourWeekPlan: [
      { week: 'Week 1', goal: 'CBS, RTGS, NPS, payment gateways & NRB IT Guidelines summary' },
      { week: 'Week 2', goal: 'Cybersecurity (Zero Trust, TLS 1.3, HSM, ISO 27001, PCI-DSS, SIEM)' },
      { week: 'Week 3', goal: 'DBMS (ACID, indexing, SQL joins) + High-speed Quant/Banking math' },
      { week: 'Week 4', goal: 'Write 10-mark FinTech security essays + DR/BCP diagrams + 2 mocks' },
    ],
  },
  {
    id: 'track-banks',
    exam: 'Govt Banks (RBB / ADBL / Nepal Bank) — IT & General Officer (Level 6)',
    badge: 'Banks',
    pay: 'NPR 60k–80k/mo + 2–4 mo bonus + 3–4% staff loans',
    necRule: 'No NEC needed (UGC Equivalence only)',
    calendar: 'Notice: Poush–Chaitra (~25–35 IT seats)',
    focusAreas: [
      'Banking SQL, relational design, backup/recovery & network security',
      'BAFIA 2073, AML/CFT, KYC & digital banking channels (mobile/QR)',
      'Quantitative Math, Profit/Loss, Simple/Compound Interest & Data Interpretation',
      'English comprehension, banking management & basic economics',
    ],
    fourWeekPlan: [
      { week: 'Week 1', goal: 'Banking fundamentals, BAFIA 2073, AML/CFT & KYC rules' },
      { week: 'Week 2', goal: 'DBMS SQL practicals + Network security basics' },
      { week: 'Week 3', goal: '100% accuracy drills on Interest, Profit/Loss, Ratios & DI' },
      { week: 'Week 4', goal: 'Past RBB/ADBL Level 6 papers + timed writing practice' },
    ],
  },
  {
    id: 'track-nea',
    exam: 'Nepal Electricity Authority (NEA) — Computer Engineer (Level 7)',
    badge: 'NEA',
    pay: 'NPR 60k–70k/mo + utility bonus & allowances',
    necRule: 'Active NEC License MANDATORY',
    calendar: 'Notice: Bhadra–Kartik • Exam: Poush–Falgun',
    focusAreas: [
      'SCADA & smart metering networks for power grid monitoring',
      'Enterprise ERP, DBMS, Cybersecurity & Linux server admin',
      'Public Procurement Act 2063 (e-GP) & NEC Code of Ethics',
      'Core CS overlap (OS, CN, SE, Computer Architecture)',
    ],
    fourWeekPlan: [
      { week: 'Week 1', goal: 'Core CN/OS/DBMS revision + SCADA basics for utility IT' },
      { week: 'Week 2', goal: 'Smart metering, IoT protocols (MQTT/CoAP) & ERP modules' },
      { week: 'Week 3', goal: 'Public Procurement Act 2063 + Nepal Energy / NEA act highlights' },
      { week: 'Week 4', goal: 'Past NEA technical sets + 10-mark grid IT architecture diagrams' },
    ],
  },
];
