import type { SubjectiveModel } from './mcqBankTypes';

export const EXTRA_SUBJECTIVE_MODELS: SubjectiveModel[] = [
  // --- LOK SEWA PAPER 2 & COMPUTER NETWORKS ---
  {
    id: 'sub-11',
    exam: ['Lok Sewa', 'NTC', 'NEC'],
    subject: 'Computer Networks',
    marks: '10 Marks',
    question: 'Explain the TCP 3-way handshake, connection teardown (4-way), and congestion control mechanisms (Slow Start & AIMD).',
    outline: `1. CONNECTION SETUP (3-Way Handshake):
   [Client] --SYN(seq=x)--> [Server]
   [Client] <--SYN-ACK(seq=y, ack=x+1)-- [Server]
   [Client] --ACK(ack=y+1)--> [Server]  (ESTABLISHED)
2. CONNECTION TEARDOWN (4-Way): FIN → ACK → FIN → ACK (TIME_WAIT = 2×MSL).
3. CONGESTION CONTROL:
   • Slow Start: cwnd doubles every RTT (exponential) until ssthresh.
   • Congestion Avoidance (AIMD): +1 MSS per RTT; on timeout/loss → ssthresh = cwnd/2, cwnd = 1 MSS.
   • Fast Retransmit / Fast Recovery: Triggered on 3 duplicate ACKs.
4. CONCLUSION: Balances reliable in-order delivery with fair shared-link utilization.`,
  },
  {
    id: 'sub-12',
    exam: ['Lok Sewa', 'NTC'],
    subject: 'Network Security',
    marks: '10 Marks',
    question: 'Design a secure enterprise network architecture using a DMZ, dual firewalls, IDS/IPS, and site-to-site IPsec VPN.',
    outline: `1. TOPOLOGY DIAGRAM:
   [Internet] --> [Ext Firewall + WAF] --> [DMZ: Web/DNS/Mail] --> [Int Firewall + IPS] --> [Internal LAN / Core DB]
                                                     \\-- [IPsec VPN Gateway] <==> [Branch Office / DR Site]
2. DEFENSE-IN-DEPTH LAYERS:
   • Perimeter: Packet filtering + DDoS scrubbing + NAT.
   • DMZ Isolation: Public servers cannot initiate connections into Internal DB LAN.
   • Internal: RBAC, VLAN segmentation, SIEM/SOC logging, endpoint EDR.
3. VPN (IPsec): ESP encrypts payload + authenticates headers (IKEv2 key exchange).
4. CONCLUSION: Compromising a web server in the DMZ never exposes internal citizen/bank databases.`,
  },
  {
    id: 'sub-13',
    exam: ['Lok Sewa', 'NEC'],
    subject: 'Computer Networks',
    marks: '10 Marks',
    question: 'Compare IPv4 and IPv6. Explain transition strategies (Dual Stack, Tunneling, NAT64) for government and telecom networks in Nepal.',
    outline: `1. COMPARISON:
   • Address size: 32-bit (4.3B) vs 128-bit (3.4×10³⁸).
   • Header: Variable (20–60B) vs Fixed (40B, faster router forwarding).
   • Security/Config: Optional IPsec & DHCP vs Built-in IPsec & SLAAC auto-config.
   • Broadcast: Used in IPv4 vs Replaced by Multicast/Anycast in IPv6.
2. TRANSITION STRATEGIES:
   • Dual Stack: Routers/servers run both IPv4 & IPv6 simultaneously (preferred).
   • Tunneling (6in4 / 6to4 / Teredo): Encapsulate IPv6 inside IPv4 packets across legacy cores.
   • Translation (NAT64/DNS64): Connects IPv6-only mobile clients (NTC 4G/5G) to IPv4 servers.
3. NEPAL CONTEXT: Critical for NTC mobile growth, IoT smart metering (NEA), and GIDC expansion.`,
  },

  // --- DBMS, OS, COA, DSA, SE ---
  {
    id: 'sub-14',
    exam: ['Lok Sewa', 'NRB', 'Banks'],
    subject: 'DBMS',
    marks: '10 Marks',
    question: 'What are ACID properties? Explain Two-Phase Locking (2PL), Strict 2PL, and log-based Write-Ahead Logging (WAL) recovery.',
    outline: `1. ACID PROPERTIES:
   • Atomicity (all-or-nothing) | Consistency (valid state invariants)
   • Isolation (concurrent safety) | Durability (survives crash)
2. TWO-PHASE LOCKING (2PL):
   • Growing Phase: Transaction acquires locks, releases NONE.
   • Shrinking Phase: Releases locks, acquires NONE → Guarantees Conflict Serializability.
   • Strict 2PL: Holds all exclusive (X) locks until COMMIT/ABORT → Prevents cascading rollbacks.
3. WAL RECOVERY: Write undo/redo log records to disk BEFORE modifying data pages.
   • Crash recovery: Redo committed txns, Undo uncommitted txns (ARIES algorithm).`,
  },
  {
    id: 'sub-15',
    exam: ['Lok Sewa', 'Banks'],
    subject: 'Data Warehousing',
    marks: '10 Marks',
    question: 'Compare Star Schema and Snowflake Schema in Data Warehousing. Explain OLAP operations with banking/government examples.',
    outline: `1. ARCHITECTURE: [OLTP DBs] → [ETL Pipeline] → [Data Warehouse] → [OLAP / BI Dashboards].
2. STAR vs SNOWFLAKE:
   • Star: Central Fact table + denormalized Dimension tables (faster joins, simpler SQL).
   • Snowflake: Normalized sub-dimensions (less storage redundancy, more joins).
3. OLAP OPERATIONS:
   • Roll-up: Summarize Ward → District → Province revenue.
   • Drill-down: Year → Quarter → Monthly transactions.
   • Slice / Dice: Filter single dimension (year=2083) or multiple dimensions (branch + product).
   • Pivot: Rotate rows/columns for executive reporting.`,
  },
  {
    id: 'sub-16',
    exam: ['Lok Sewa', 'NEC'],
    subject: 'Operating Systems',
    marks: '10 Marks',
    question: "Explain Deadlock, the 4 Coffman conditions, and Banker's Algorithm for deadlock avoidance with Need matrix formula.",
    outline: `1. DEADLOCK: Set of processes permanently blocked waiting for resources held by one another.
2. 4 COFFMAN CONDITIONS (all 4 must hold):
   (1) Mutual Exclusion  (2) Hold & Wait  (3) No Preemption  (4) Circular Wait.
3. BANKER'S ALGORITHM (Dijkstra):
   • Matrices: Allocation, Max, Available, and Need = Max − Allocation.
   • Safety check: Find process P_i with Need_i ≤ Available → pretend it finishes → Available += Allocation_i.
   • If all processes finish → SAFE STATE; otherwise UNSAFE (deny request).
4. OTHER OPTIONS: Prevention (break 1 condition), Detection + Recovery (process termination/preemption).`,
  },
  {
    id: 'sub-17',
    exam: ['Lok Sewa', 'NEC'],
    subject: 'Operating Systems',
    marks: '10 Marks',
    question: 'Compare FCFS, SJF, Priority, and Round Robin CPU scheduling algorithms with respect to turnaround time, starvation, and response time.',
    outline: `1. KEY METRICS: Turnaround = CT − AT | Waiting = TAT − BT | Response = First CPU − AT.
2. COMPARISON:
   • FCFS: Non-preemptive, simple, suffers Convoy Effect (poor avg wait).
   • SJF / SRTF: Optimal minimum avg waiting time, but can starve long processes.
   • Priority: Important tasks run first; starvation solved via Aging.
   • Round Robin: Preemptive with Time Quantum q → Best response time for interactive systems.
3. CONCLUSION: Modern OS uses Multilevel Feedback Queues (MLFQ) combining priority + aging + time-slicing.`,
  },
  {
    id: 'sub-18',
    exam: ['Lok Sewa', 'NEC'],
    subject: 'Computer Architecture',
    marks: '10 Marks',
    question: 'Explain instruction pipelining hazards (Structural, Data, Control) and techniques to resolve them.',
    outline: `1. PIPELINING: Overlaps Fetch, Decode, Execute, Memory, Write-Back stages. Ideal speedup = k (stages).
2. THREE HAZARDS & FIXES:
   • Structural Hazard (hardware conflict, e.g. single memory): Separate I-Cache & D-Cache (Harvard).
   • Data Hazard (RAW, WAR, WAW dependencies): Operand forwarding/bypassing, compiler reordering, stalls (bubbles).
   • Control Hazard (branch instructions): Branch prediction (static/dynamic BTB), delayed branching, pipeline flush.
3. FORMULA: Actual Speedup = (k × n) / (k + n − 1 + stalls).`,
  },
  {
    id: 'sub-19',
    exam: ['Lok Sewa', 'NEC'],
    subject: 'Computer Architecture',
    marks: '10 Marks',
    question: 'Draw the block diagram of DMA (Direct Memory Access) and explain how it improves I/O performance over Programmed & Interrupt-driven I/O.',
    outline: `1. PROBLEM: Programmed I/O polls CPU continuously; Interrupt I/O still interrupts CPU per byte/word.
2. DMA FLOW:
   [CPU] --(1. Setup: addr, count, R/W)--> [DMA Controller]
   [DMA] --(2. HOLD request)--> [CPU releases bus (HLDA)]
   [DMA] <==(3. Direct Block Transfer)==> [RAM] <==> [Disk/NIC]
   [DMA] --(4. Completion Interrupt)--> [CPU]
3. MODES: Burst mode, Cycle stealing (steals 1 bus cycle), Transparent mode.
4. RESULT: Frees CPU for computation during bulk transfers (disk, video, network).`,
  },
  {
    id: 'sub-20',
    exam: ['Lok Sewa', 'NEC'],
    subject: 'Software Engineering',
    marks: '10 Marks',
    question: 'Compare Waterfall and Agile Scrum models. Recommend the better fit for a Nepal government e-service portal and justify.',
    outline: `1. WATERFALL: Linear phases (Req → Design → Code → Test → Deploy); rigid, clear docs, late user feedback.
2. AGILE SCRUM: Iterative 2-week sprints, Product Backlog, Sprint Planning, Daily Standup, Review & Retro.
3. COMPARISON:
   • Requirements: Fixed vs Evolving | Delivery: End of project vs Every sprint | Risk: Late discovery vs Early feedback.
4. NEPAL GOVT RECOMMENDATION: Hybrid ("Wagile") — Fixed procurement milestones & IEEE 830 SRS contract (required by Public Procurement Act 2063) + iterative Agile sprints for UI/API delivery and user testing (e.g., Nagarik App).`,
  },
  {
    id: 'sub-21',
    exam: ['Lok Sewa', 'NEC'],
    subject: 'Software Engineering',
    marks: '10 Marks',
    question: 'Outline a standard IEEE 830 Software Requirements Specification (SRS) for a Nepal Government Online Tax / E-Payment Portal.',
    outline: `1. INTRODUCTION: Purpose, Scope, Definitions, References (ETA 2063, NRB IT Guidelines).
2. OVERALL DESCRIPTION: Product perspective (connects to ConnectIPS/eSewa/CBS), User classes (Citizen, Officer, Admin), Constraints & Assumptions.
3. SPECIFIC REQUIREMENTS:
   • Functional: Registration/KYC, Tax calculation, Payment gateway callback, Receipt PDF & audit trail.
   • Non-Functional: 99.9% uptime, <2s latency, TLS 1.3, OWASP Top 10 security, WCAG accessibility, Nepali/English localization.
4. CHARACTERISTICS OF GOOD SRS: Correct, Unambiguous, Complete, Consistent, Verifiable, Modifiable, Traceable.`,
  },
  {
    id: 'sub-22',
    exam: ['Lok Sewa', 'NEC'],
    subject: 'DSA & Algorithms',
    marks: '10 Marks',
    question: 'Compare Quick Sort, Merge Sort, and Heap Sort (time/space/stability). Explain AVL tree rotations with diagrams.',
    outline: `1. SORTING COMPARISON:
   • Quick Sort: Avg O(n log n), Worst O(n²), Space O(log n), Unstable, fastest in practice (cache friendly).
   • Merge Sort: All cases O(n log n), Space O(n), Stable, ideal for linked lists & external disk sort.
   • Heap Sort: All cases O(n log n), Space O(1), Unstable, guaranteed worst-case bound.
2. AVL TREE ROTATIONS (Balance Factor = h(L) − h(R) ∈ {-1, 0, +1}):
   • LL Case → Single Right Rotation
   • RR Case → Single Left Rotation
   • LR Case → Left Rotation on child, then Right Rotation on root
   • RL Case → Right Rotation on child, then Left Rotation on root.`,
  },

  // --- NTC, NRB, BANKS & NEA ---
  {
    id: 'sub-23',
    exam: ['NTC'],
    subject: 'NTC Telecom',
    marks: '10 Marks',
    question: 'Explain 4G LTE EPC architecture and key improvements introduced by 5G (Network Slicing, eMBB, URLLC, mMTC).',
    outline: `1. 4G LTE EPC (All-IP Core):
   [UE] --> [eNodeB] --> [SGW] --> [PGW] --> [Internet]
                  \\--> [MME (Control/Mobility)] <--> [HSS (Subscriber DB)]
2. 5G THREE PILLARS:
   • eMBB (Enhanced Mobile Broadband): Multi-Gbps peak speed for 4K/VR.
   • URLLC (Ultra-Reliable Low Latency): <1 ms latency for telemedicine/grid automation.
   • mMTC (Massive Machine-Type Comm): Up to 1M IoT sensors/km².
3. NETWORK SLICING: Virtualizes a shared physical 5G core into isolated logical networks with independent SLAs.
4. NEPAL CONTEXT: Critical for expanding NTC coverage across hilly/Himalayan terrain and smart cities.`,
  },
  {
    id: 'sub-24',
    exam: ['NTC'],
    subject: 'NTC Telecom',
    marks: '10 Marks',
    question: 'Explain VoIP architecture using SIP and RTP. How are NAT traversal and QoS (jitter/latency) handled?',
    outline: `1. SIGNALING vs MEDIA:
   • SIP (port 5060/5061 TLS): INVITE → 100 Trying → 180 Ringing → 200 OK → ACK → BYE.
   • SDP: Negotiates codecs (G.711, Opus), IP & ports.
   • RTP/RTCP (UDP): Carries live voice packets; RTCP reports packet loss & jitter.
2. NAT TRAVERSAL: STUN (discovers public IP), TURN (relays media), ICE (selects best path).
3. QoS TARGETS: One-way latency <150 ms, Jitter <30 ms, Loss <1% (enforced via DiffServ/DSCP EF marking & jitter buffers).`,
  },
  {
    id: 'sub-25',
    exam: ['NRB', 'Banks'],
    subject: 'NRB / FinTech',
    marks: '10 Marks',
    question: 'Explain RTGS, National Payment Switch (NPS), and Disaster Recovery (Active-Active vs Active-Passive, RPO vs RTO) in banking.',
    outline: `1. RTGS (Real Time Gross Settlement): High-value, real-time, irrevocable interbank settlement operated by Nepal Rastra Bank.
2. NPS & NepalPay QR: Unified switch interconnecting banks, wallets & QR merchants for instant retail interoperability.
3. DR METRICS:
   • RPO (Recovery Point Objective): Max acceptable DATA LOSS measured in time (e.g., 5 mins).
   • RTO (Recovery Time Objective): Max acceptable DOWNTIME after outage (e.g., 15 mins).
4. ARCHITECTURE:
   • Active-Active: Both DC & DR serve live traffic (near-zero RTO/RPO, higher cost).
   • Active-Passive: Standby DR synced continuously; failover triggered on outage.`,
  },
  {
    id: 'sub-26',
    exam: ['NRB', 'Banks'],
    subject: 'NRB / FinTech',
    marks: '10 Marks',
    question: 'Discuss AML/CFT compliance, KYC automation, and ISO/IEC 27001 controls required for Nepalese commercial banks.',
    outline: `1. AML/CFT: Anti-Money Laundering / Combating Financing of Terrorism under NRB directives & BAFIA 2073.
2. DIGITAL KYC & MONITORING:
   • Verify Citizenship/NID, beneficial ownership & PEP screening.
   • Rule + ML transaction monitoring flags structuring, rapid cross-border hops & anomalies (STR/TTR reporting to FIU).
3. ISO/IEC 27001 ISMS: Risk assessment → Access control (MFA/RBAC) → Cryptography → Logging/SIEM → Vendor security → Annual audit.
4. IMPACT: Prevents financial crime, preserves correspondent banking trust (SWIFT), and protects depositors.`,
  },
  {
    id: 'sub-27',
    exam: ['Lok Sewa', 'NEC'],
    subject: 'NEA / Smart Grid',
    marks: '10 Marks',
    question: 'Explain SCADA architecture and smart metering (AMI) for power utilities like Nepal Electricity Authority (NEA).',
    outline: `1. SCADA LAYERS:
   [Field Sensors / RTUs / PLCs] --> [Secure Comms (Fiber/LTE/MQTT)] --> [SCADA Master Server + Historian] --> [Control Room HMI]
2. SMART METERING (AMI): Two-way automated meter reading, real-time outage alerts, time-of-use billing & theft detection.
3. SECURITY RISKS: Air-gapping legacy OT vs IT convergence, Modbus/DNP3 authentication, VLAN isolation & IDS.
4. BENEFIT FOR NEPAL: Cuts technical losses, stabilizes grid dispatch & improves billing transparency.`,
  },

  // --- SAKHA ADHIKRIT & PARARASHTRA ---
  {
    id: 'sub-28',
    exam: ['Sakha Adhikrit'],
    subject: 'Governance (Paper 2)',
    marks: '10 Marks',
    question: 'Explain Rule of Law, Good Governance Act 2064, and Citizen Charters in strengthening accountability in Nepal.',
    outline: `1. RULE OF LAW: Supremacy of law, equality before law, independent judiciary & fair administrative process.
2. GOOD GOVERNANCE ACT 2064:
   • Predictability, transparency, accountability & citizen-centric public service delivery.
   • Mandatory Citizen Charter (Nagarik Badapatra) displaying service fee, timeline, officer & remedy.
   • Public hearing, social audit & grievance handling units.
3. CHALLENGES: Weak enforcement, digital divide, bureaucratic inertia.
4. REFORM: E-Citizen Charter via Nagarik App + performance contracts linked to KPIs.`,
  },
  {
    id: 'sub-29',
    exam: ['Sakha Adhikrit'],
    subject: 'Contemporary Issues (Paper 3)',
    marks: '10 Marks',
    question: "Analyze Nepal's remittance-dependent economy and propose policy steps to channel remittance into productive capital formation.",
    outline: `1. CONTEXT: Remittance contributes ~23–25% of GDP — vital for FX reserves, poverty reduction & household consumption.
2. VULNERABILITIES: Over-reliance on external labor shocks, low domestic industrialization, high import bill, Dutch-disease effects.
3. POLICY SOLUTIONS:
   • Formal banking channels & digital remittance incentives (5% IT export TDS model).
   • Remittance-linked hydropower/infrastructure bonds & sovereign diaspora funds.
   • Skill-based migration + domestic IT/startup incubation & agriculture modernization.
4. CONCLUSION: Shift from consumption-led inflows to investment-led sustainable growth aligned with the 16th Plan.`,
  },
  {
    id: 'sub-30',
    exam: ['Sakha Adhikrit'],
    subject: 'Foreign Policy (Pararashtra)',
    marks: '10 Marks',
    question: "Discuss the guiding principles of Nepal's Foreign Policy under Article 51(m) and balancing relations between India and China.",
    outline: `1. CONSTITUTIONAL BASIS (Art. 51(m)): UN Charter, Non-Alignment, Panchasheel (5 principles of peaceful coexistence), international law & world peace.
2. GEOPOLITICAL REALITY: Prithvi Narayan Shah's "yam between two boulders" → Modern bridge of economic connectivity & transit.
3. STRATEGIC BALANCE:
   • India: Open border, trade/transit, hydropower export & cultural ties.
   • China: Connectivity, infrastructure, trans-Himalayan trade & tourism.
   • Never play one neighbor against the other; sovereign, interest-based neutrality.
4. NICHE STRENGTHS: UN Peacekeeping leader, Himalayan climate diplomacy, Lumbini/soft power.`,
  },

  // --- COMPREHENSIVE INTERVIEW BOARD Q&As (ALL EXAMS) ---
  {
    id: 'int-1',
    exam: ['Lok Sewa', 'NRB', 'NTC', 'Sakha Adhikrit'],
    subject: 'Interview — Intro',
    marks: 'Oral Board',
    question: 'Tell us about yourself and why you chose public service over a high-paying private/remote tech job.',
    outline: `FRAMEWORK (60 seconds, calm & authentic):
"Sir/Madam, I am a B.E. CSE graduate from KPRIET (Anna University, 7.9 CGPA) from Parsa, Nepal. During my degree I built practical full-stack, networking, and database foundations. While private tech offers speed and pay, public service lets me apply engineering rigor to systems that serve millions of Nepali citizens—such as GIDC, digital payments, and telecom connectivity—with lifelong institutional impact, integrity, and stability."`,
  },
  {
    id: 'int-2',
    exam: ['Lok Sewa', 'NRB', 'NTC'],
    subject: 'Interview — Fresh Grad',
    marks: 'Oral Board',
    question: 'You graduated from India with limited work experience. Why should we select you over someone with 3 years experience in Kathmandu?',
    outline: `"Sir/Madam, clearing the NEC license and Lok Sewa written and practical stages proves I meet the exact statutory and technical benchmark required for this post. As a fresh graduate, I bring current knowledge in cloud, cybersecurity, and modern software architecture, high adaptability, and zero unlearning curve—allowing me to immediately follow government standards, procurement rules, and institutional workflows."`,
  },
  {
    id: 'int-3',
    exam: ['Lok Sewa', 'Sakha Adhikrit'],
    subject: 'Interview — Ethics',
    marks: 'Oral Board',
    question: 'If a senior official verbally asks you to approve a flawed IT procurement specification favoring one vendor, what will you do?',
    outline: `1. STAY RESPECTFUL & FIRM: Never confront rudely; cite the Public Procurement Act 2063 & Regulations 2064.
2. DOCUMENT & ADVISE: Politely explain the technical/legal risk and submit objective, vendor-neutral specs in writing.
3. ESCALATE LAWFULLY: If pressured to break the law, request a written order and escalate through official channels (Chief/Secretary/OAG/CIAA guidelines) while protecting public funds & transparency.`,
  },
  {
    id: 'int-4',
    exam: ['NTC'],
    subject: 'Interview — NTC Tech',
    marks: 'Oral Board',
    question: 'A customer reports frequent FTTH drops and a red LOS light on their ONT. How do you diagnose it step-by-step?',
    outline: `1. LOS (Loss of Signal) = physical optical power problem, NOT Wi-Fi/router config.
2. CHECK CUSTOMER END: Bent/dirty SC/APC patch cord, loose connector, adapter cleaning.
3. OPTICAL POWER METER: Verify RX power is within -8 dBm to -27 dBm (worse than -28 dBm causes drops).
4. FIELD / OLT: Check splitter port, run OTDR from exchange to pinpoint exact distance of fiber cut or high splice loss, then re-splice & verify PPPoE session.`,
  },
  {
    id: 'int-5',
    exam: ['NRB', 'Banks'],
    subject: 'Interview — NRB Security',
    marks: 'Oral Board',
    question: 'What are your top 3 priorities in the first 90 days as an Assistant Director (IT) at Nepal Rastra Bank?',
    outline: `1. LEARN & MAP (Days 1–30): Study NRB IT Guidelines, CBS/RTGS/NPS architecture, DR runbooks & current audit/risk findings.
2. HARDEN & MONITOR (Days 31–60): Review IAM/MFA/Zero Trust gaps, patch SLAs, backup immutability & SIEM alert quality.
3. IMPROVE & DOCUMENT (Days 61–90): Support automation of routine compliance checks, run tabletop DR/incident drills & maintain clear documentation for stakeholders.`,
  },
  {
    id: 'int-6',
    exam: ['Lok Sewa', 'NRB', 'NTC'],
    subject: 'Interview — Cyber Incident',
    marks: 'Oral Board',
    question: 'How would you handle a DDoS attack taking down a public portal or mobile banking API during peak festival hours?',
    outline: `1. DETECT & VERIFY: Confirm via SIEM/WAF/firewall telemetry (volumetric vs Layer-7 HTTP flood).
2. MITIGATE IMMEDIATELY: Enable upstream ISP/CDN scrubbing, tighten rate limiting, WAF geo/bot rules & block abusive ASNs.
3. PROTECT CORE: Shed non-critical features (reports/PDF downloads) so essential transactions stay alive.
4. POST-INCIDENT: Preserve logs, report to CERT/NRB, review autoscaling & capacity benchmarks.`,
  },
  {
    id: 'int-7',
    exam: ['Sakha Adhikrit'],
    subject: 'Interview — Admin',
    marks: 'Oral Board',
    question: 'Why does a Computer Engineer want to join Sakha Adhikrit (General Administration) instead of only technical posts?',
    outline: `"Modern public administration is increasingly data-driven and digital. My engineering training gives me structured problem-solving, systems thinking, and technical literacy—helping me drive e-governance, transparent service delivery, and evidence-based policy inside ministries, municipalities, and district offices."`,
  },
  {
    id: 'int-8',
    exam: ['Banks'],
    subject: 'Interview — Banking',
    marks: 'Oral Board',
    question: 'How do you keep a bank’s Core Banking database fast during month-end interest posting and festival traffic?',
    outline: `1. INDEXING & TUNING: Use proper composite/B+ Tree indexes, examine EXPLAIN plans, avoid N+1 queries.
2. ARCHITECTURE: Offload read-only reports/statements to read replicas & Data Warehouse; batch interest jobs during off-peak windows.
3. CACHING & POOLING: Redis for hot lookups (FX rates/branches), connection pooling, and proactive monitoring.`,
  },
  {
    id: 'int-9',
    exam: ['Lok Sewa', 'NTC', 'NRB', 'Banks'],
    subject: 'Interview — Weakness',
    marks: 'Oral Board',
    question: 'What is one genuine weakness and how are you actively improving it?',
    outline: `"Earlier I relied mostly on English coding tools, so my Devanagari (Unicode/Preeti) typing speed and formal Nepali administrative drafting were slower than my technical writing. I now dedicate 25–30 minutes daily to timed Nepali typing and drafting concise 5-part structured answers, and my speed and accuracy have improved steadily."`,
  },
  {
    id: 'int-10',
    exam: ['Lok Sewa', 'NTC', 'NRB'],
    subject: 'Interview — Local Context',
    marks: 'Oral Board',
    question: 'What is the biggest cybersecurity challenge facing Nepal right now, and one practical solution?',
    outline: `1. CHALLENGES: Low public/staff cyber hygiene (phishing/social engineering), legacy unpatched systems, shortage of regional SOC/forensic capacity & outdated penalties under ETA 2063.
2. PRACTICAL SOLUTION: Enforce mandatory baseline security audits + MFA/Zero Trust across all govt/bank portals, regular phishing simulations for staff, and establish a centralized 24/7 national CSIRT/SOC under Cyber Security Policy 2080.`,
  },
];
