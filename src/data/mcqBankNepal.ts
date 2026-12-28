import type { BankMCQ } from './mcqBankTypes';

type CompactMCQ = [
  subject: string,
  priority: 'P1' | 'P2' | 'P3',
  exam: BankMCQ['exam'],
  question: string,
  options: [string, string, string, string],
  correctIndex: 0 | 1 | 2 | 3,
  explanation: string
];

const RAW_NEPAL_MCQS: CompactMCQ[] = [
  // NTC (NEPAL TELECOM) SPECIFIC
  ['NTC Telecom', 'P1', ['NTC', 'NEC'], 'In FTTH GPON networks, downstream wavelength is typically:', ['850 nm', '1310 nm', '1490 nm', '1650 nm'], 2, 'GPON uses 1490 nm downstream (data), 1310 nm upstream, and 1550 nm for RF video.'],
  ['NTC Telecom', 'P1', ['NTC'], 'Standard maximum split ratio commonly deployed in NTC GPON FTTH?', ['1:4', '1:16', '1:64', '1:512'], 2, 'GPON supports up to 1:64 (or 1:128) passive optical splitting per OLT port.'],
  ['NTC Telecom', 'P1', ['NTC', 'NEC'], 'What does MPLS stand for in ISP/telecom backbone networks?', ['Multi-Path Local Switch', 'Multiprotocol Label Switching', 'Multiple Packet Link Service', 'Managed Port Line System'], 1, 'MPLS forwards packets based on short fixed-length labels for fast TE and VPNs.'],
  ['NTC Telecom', 'P1', ['NTC'], 'Signaling protocol widely used to set up and tear down VoIP calls?', ['SNMP', 'SIP', 'FTP', 'BGP'], 1, 'SIP (Session Initiation Protocol) uses port 5060/5061; media flows over RTP.'],
  ['NTC Telecom', 'P1', ['NTC'], 'Protocol that carries actual real-time voice/video media packets in VoIP?', ['RTP', 'SIP', 'TCP', 'SMTP'], 0, 'RTP (Real-time Transport Protocol) carries audio/video streams over UDP.'],
  ['NTC Telecom', 'P1', ['NTC'], 'In 4G LTE, the core network architecture is called:', ['GPRS', 'EPC (Evolved Packet Core)', 'MSC', 'ATM'], 1, 'EPC includes MME, SGW, PGW, and HSS for all-IP LTE networks.'],
  ['NTC Telecom', 'P1', ['NTC'], '5G network key feature allowing dedicated virtual networks on shared hardware?', ['Frequency Hopping', 'Network Slicing', 'CDMA', 'Circuit Switching'], 1, 'Network slicing enables eMBB, URLLC, and mMTC slices over the same 5G core.'],
  ['NTC Telecom', 'P1', ['NTC'], 'DWDM (Dense Wavelength Division Multiplexing) allows:', ['Single channel per fiber', 'Multiple laser wavelengths on one optical fiber', 'Wireless microwave hops', 'Copper DSL boosting'], 1, 'Dramatically multiplies long-haul backbone fiber capacity (terabits/sec).'],
  ['NTC Telecom', 'P1', ['NTC', 'NEC'], 'Single-mode optical fiber core diameter is typically around:', ['9 µm', '50 µm', '62.5 µm', '200 µm'], 0, 'Single-mode (~9 µm) eliminates modal dispersion for long distances.'],
  ['NTC Telecom', 'P1', ['NTC'], 'Optical Loss / Attenuation in fiber is measured in:', ['Watts', 'dB/km', 'Ohms', 'Hertz'], 1, 'Decibels per kilometer quantifies optical signal loss over distance.'],
  ['NTC Telecom', 'P1', ['NTC'], 'Protocol used by ISPs to monitor routers, bandwidth & link status (UDP 161)?', ['SMTP', 'SNMP', 'POP3', 'SSH'], 1, 'SNMP collects MIB metrics and sends traps to NMS dashboards.'],
  ['NTC Telecom', 'P1', ['NTC'], 'In PPPoE broadband, authentication is commonly done via:', ['RADIUS server', 'DNS', 'SMTP', 'BGP'], 0, 'RADIUS handles AAA (Authentication, Authorization, Accounting) for ISP subscribers.'],
  ['NTC Telecom', 'P1', ['NTC'], 'Nyquist bit rate for a noiseless channel of bandwidth B and M signal levels:', ['B log2(M)', '2B log2(M)', 'B log2(1+M)', '2B M'], 1, 'Nyquist theorem: C = 2B log₂(M).'],
  ['NTC Telecom', 'P1', ['NTC'], 'Primary purpose of BSS/OSS in a telecom operator like NTC?', ['Radio transmission', 'Billing, customer care & network operations', 'Fiber splicing', 'Civil tower design'], 1, 'BSS handles billing/CRM; OSS handles provisioning, fault & performance management.'],
  ['NTC Telecom', 'P1', ['NTC'], 'Standard GSM voice encoding uses which multiple access scheme?', ['TDMA + FDMA', 'CDMA only', 'OFDMA only', 'CSMA/CD'], 0, '2G GSM combines FDMA frequency channels with 8 TDMA time slots.'],

  // NRB (NEPAL RASTRA BANK) & GOVT BANKS / FINTECH
  ['NRB & FinTech', 'P1', ['NRB', 'Banks'], 'Real-time settlement of high-value interbank transfers in Nepal runs on:', ['RTGS', 'FTP', 'Batch CSV', 'SMTP'], 0, 'Nepal Rastra Bank operates RTGS (Real Time Gross Settlement) for large-value clearing.'],
  ['NRB & FinTech', 'P1', ['NRB', 'Banks'], 'Core Banking Solution (CBS) examples widely used in Nepal commercial banks:', ['Finacle & T24', 'Photoshop & GIMP', 'Word & Excel', 'Apache & Nginx'], 0, 'Infosys Finacle, Temenos T24, and Pumori are major CBS platforms in Nepal.'],
  ['NRB & FinTech', 'P1', ['NRB', 'Banks'], 'Payment card security standard mandatory for Visa/Mastercard merchants?', ['ISO 9001', 'PCI-DSS', 'CMMI', 'IEEE 830'], 1, 'PCI-DSS protects cardholder data through encryption, tokenization & audits.'],
  ['NRB & FinTech', 'P1', ['NRB', 'Banks'], 'International standard for Information Security Management Systems (ISMS)?', ['ISO/IEC 27001', 'ISO 14001', 'IEEE 802.11', 'ITIL v2'], 0, 'ISO 27001 defines policies, risk assessment, and controls for ISMS.'],
  ['NRB & FinTech', 'P1', ['NRB'], 'Core principle of Zero Trust Architecture (ZTA)?', ['Trust inside LAN', 'Never Trust, Always Verify', 'Disable encryption internally', 'One shared admin account'], 1, 'Every request, user, and device is continuously authenticated and authorized.'],
  ['NRB & FinTech', 'P1', ['NRB', 'Banks'], 'Hardware device that securely stores banking cryptographic keys & PINs?', ['HUB', 'HSM (Hardware Security Module)', 'Repeater', 'Modem'], 1, 'HSMs provide tamper-resistant key generation, storage & signing.'],
  ['NRB & FinTech', 'P1', ['NRB', 'Banks'], 'Global interbank secure messaging network for cross-border payments?', ['SWIFT', 'VLAN', 'DHCP', 'IMAP'], 0, 'SWIFT routes standardized ISO 20022 / MT financial messages globally.'],
  ['NRB & FinTech', 'P1', ['NRB', 'Banks'], 'Replacing sensitive credit card numbers with non-sensitive surrogate values:', ['Compression', 'Tokenization', 'Fragmentation', 'Subnetting'], 1, 'Tokenization prevents raw PAN exposure during payment processing.'],
  ['NRB & FinTech', 'P1', ['NRB', 'Banks'], 'What does RPO (Recovery Point Objective) measure in Disaster Recovery?', ['Max acceptable downtime', 'Max acceptable data loss in time', 'CPU clock speed', 'Network latency'], 1, 'RPO = max age of lost data; RTO = max acceptable downtime after outage.'],
  ['NRB & FinTech', 'P1', ['NRB', 'Banks'], 'Act governing licensing and regulation of Banks & Financial Institutions in Nepal?', ['ETA 2063', 'BAFIA 2073', 'NEC Act 2055', 'RTI Act 2064'], 1, 'Bank and Financial Institution Act (BAFIA) 2073 governs BFIs in Nepal.'],
  ['NRB & FinTech', 'P1', ['NRB', 'Banks'], 'AML/CFT in banking stands for:', ['Automated Machine Learning / Cloud File Transfer', 'Anti-Money Laundering / Combating Financing of Terrorism', 'Account Management Log / Credit Fund Tax', 'None'], 1, 'Banks monitor KYC and suspicious transactions under AML/CFT compliance.'],
  ['NRB & FinTech', 'P1', ['NRB', 'Banks'], 'Centralized platform aggregating security logs for 24/7 SOC alerting?', ['CRM', 'SIEM', 'ERP', 'LMS'], 1, 'SIEM (Security Information & Event Management) correlates real-time alerts.'],
  ['NRB & FinTech', 'P1', ['NRB'], 'In Nepal, QR interoperability is facilitated via:', ['NepalPay QR / National Payment Switch', 'FTP Server', 'BitTorrent', 'Telnet'], 0, 'NCHL operates the National Payment Switch (NPS) and NepalPay QR.'],
  ['NRB & FinTech', 'P1', ['NRB', 'Banks'], 'Multi-Factor Authentication (MFA) requires combining at least two factors from:', ['Two passwords', 'Knowledge, Possession, Inherence', 'Two emails', 'Same device'], 1, 'e.g., Password (know) + OTP phone (have) or Biometric (are).'],
  ['NRB & FinTech', 'P1', ['NRB'], 'Simple formula for Compound Interest amount A:', ['P(1 + rt)', 'P(1 + r/n)^(nt)', 'Prt/100', 'P + r'], 1, 'Standard compounding formula tested frequently in NRB & state bank math sections.'],

  // NEPAL ICT LAW & E-GOVERNANCE
  ['Nepal ICT Law', 'P1', ['Lok Sewa', 'NEC', 'NRB', 'NTC'], 'Electronic Transaction Act (ETA) of Nepal was enacted in:', ['2055 BS', '2063 BS', '2072 BS', '2080 BS'], 1, 'ETA 2063 (2006 AD) legalizes e-records, digital signatures & cybercrime penalties.'],
  ['Nepal ICT Law', 'P1', ['Lok Sewa', 'NRB'], 'Which section of ETA 2063 grants legal validity to electronic records?', ['Section 1', 'Section 4', 'Section 44', 'Section 70'], 1, 'Section 4 recognizes electronic records as legally equivalent to written documents.'],
  ['Nepal ICT Law', 'P1', ['Lok Sewa', 'NRB'], 'Office responsible for licensing Certifying Authorities for digital signatures in Nepal?', ['NEC', 'OCC (Office of Controller of Certification)', 'NTA', 'PPMO'], 1, 'OCC oversees PKI Certifying Authorities under ETA 2063.'],
  ['Nepal ICT Law', 'P1', ['Lok Sewa', 'NTC'], 'Digital Nepal Framework 2019 is organized into how many sectors & initiatives?', ['5 sectors, 50 initiatives', '8 sectors, 80 initiatives', '10 sectors, 100 initiatives', '7 sectors, 70 initiatives'], 1, 'Digital Foundation, Agriculture, Health, Education, Energy, Tourism, Finance, Urban Infra.'],
  ['Nepal ICT Law', 'P1', ['Lok Sewa'], 'Nepal’s National Government Integrated Data Center (GIDC) is in Singha Durbar and DR site in:', ['Pokhara', 'Hetauda', 'Biratnagar', 'Butwal'], 1, 'Hetauda hosts the Disaster Recovery (DR) site for GIDC.'],
  ['Nepal ICT Law', 'P1', ['Lok Sewa'], 'Framework ensuring data & technical compatibility across Nepal govt ministries?', ['NeGIF', 'GSM', 'CDMA', 'HDMI'], 0, 'Nepal e-Government Interoperability Framework (NeGIF).'],
  ['Nepal ICT Law', 'P1', ['Lok Sewa'], 'Electronic Government Procurement (e-GP) portal in Nepal is managed by:', ['NRB', 'PPMO', 'NEC', 'UGC'], 1, 'Public Procurement Monitoring Office operates bolpatra.gov.np.'],
  ['Nepal ICT Law', 'P1', ['Lok Sewa'], 'National ICT Policy of Nepal was updated in:', ['2057 BS', '2072 BS', '2060 BS', '2065 BS'], 1, 'National ICT Policy 2072 guides broadband, cloud & e-governance growth.'],
  ['Nepal ICT Law', 'P1', ['Lok Sewa'], 'National Cyber Security Policy of Nepal was approved in:', ['2070 BS', '2075 BS', '2080 BS', '2068 BS'], 2, 'Approved in 2080 BS (2023 AD) to strengthen critical infrastructure resilience.'],
  ['Nepal ICT Law', 'P1', ['Lok Sewa'], 'Which mobile app serves as Nepal’s single-window citizen digital identity portal?', ['Nagarik App', 'Hamro Patro', 'eSewa', 'Meroshare'], 0, 'Nagarik App integrates PAN, Citizenship, Passport, Driving License & Tax services.'],

  // NEPAL GK, CONSTITUTION 2072 & SAKHA ADHIKRIT
  ['Nepal GK', 'P3', ['Lok Sewa', 'Sakha Adhikrit', 'NRB'], 'Constitution of Nepal 2072 was promulgated on:', ['3 Ashoj 2072', '15 Jestha 2072', '1 Baisakh 2072', '11 Baisakh 2072'], 0, 'Promulgated on 20 September 2015 (3 Ashoj 2072 BS).'],
  ['Nepal GK', 'P3', ['Lok Sewa', 'Sakha Adhikrit'], 'Total number of Articles and Schedules in the Constitution of Nepal 2072?', ['290 Articles, 7 Schedules', '308 Articles, 9 Schedules', '315 Articles, 10 Schedules', '280 Articles, 8 Schedules'], 1, '308 Articles, 35 Parts, and 9 Schedules.'],
  ['Nepal GK', 'P3', ['Lok Sewa', 'Sakha Adhikrit'], 'Schedule listing exclusive powers of the Federal Government?', ['Schedule 5', 'Schedule 6', 'Schedule 7', 'Schedule 8'], 0, '5=Federal, 6=Provincial, 7=Fed+Prov, 8=Local, 9=All 3 levels.'],
  ['Nepal GK', 'P3', ['Lok Sewa', 'Sakha Adhikrit'], 'Schedule listing exclusive powers of Local Level governments?', ['Schedule 5', 'Schedule 6', 'Schedule 8', 'Schedule 9'], 2, 'Schedule 8 defines 22 exclusive powers of local municipalities & rural municipalities.'],
  ['Nepal GK', 'P3', ['Lok Sewa', 'Sakha Adhikrit'], 'Part 3 of the Constitution of Nepal 2072 deals with:', ['Citizenship', 'Fundamental Rights & Duties', 'Federal Executive', 'Judiciary'], 1, 'Articles 16–48 cover 31 Fundamental Rights and Duties.'],
  ['Nepal GK', 'P3', ['Lok Sewa', 'Sakha Adhikrit'], 'Official number of provinces and districts in Federal Nepal?', ['7 Provinces, 75 Districts', '7 Provinces, 77 Districts', '8 Provinces, 77 Districts', '5 Provinces, 75 Districts'], 1, 'Nawalparasi and Rukum were split to form 77 districts.'],
  ['Nepal GK', 'P3', ['Lok Sewa', 'Sakha Adhikrit'], 'Nepal’s current Periodic Five-Year Plan (2081/82–2085/86)?', ['14th Plan', '15th Plan', '16th Plan', '17th Plan'], 2, '16th Plan emphasizes good governance, social justice & prosperity.'],
  ['Nepal GK', 'P3', ['Lok Sewa', 'Sakha Adhikrit'], 'Constitutional body investigating abuse of authority/corruption in Nepal?', ['PSC', 'CIAA', 'OAG', 'Election Commission'], 1, 'Commission for the Investigation of Abuse of Authority (Akhtiyar).'],
  ['Nepal GK', 'P3', ['Lok Sewa', 'Sakha Adhikrit'], 'Headquarters of SAARC Secretariat is located in:', ['New Delhi', 'Dhaka', 'Kathmandu', 'Colombo'], 2, 'Located in Tridevi Marg, Kathmandu, Nepal.'],
  ['Nepal GK', 'P3', ['Lok Sewa', 'Sakha Adhikrit'], 'Which article of Constitution 2072 guides Nepal’s foreign policy?', ['Article 16', 'Article 51(m)', 'Article 74', 'Article 235'], 1, 'Article 51(m): Panchasheel, UN Charter, Non-Alignment, and international law.'],
  ['Nepal GK', 'P3', ['Lok Sewa', 'Sakha Adhikrit'], 'Right to Information Act in Nepal was enacted in:', ['2049 BS', '2055 BS', '2064 BS', '2072 BS'], 2, 'Guarantees citizen access to public information under Article 27.'],
  ['Nepal GK', 'P3', ['Lok Sewa', 'Sakha Adhikrit'], 'Civil Service Act of Nepal currently in force is:', ['2049 BS', '2063 BS', '2070 BS', '2075 BS'], 0, 'Civil Service Act 2049 & Regulations 2050.'],

  // IQ, QUANT & ENGLISH (ENGINEER'S SCORING EDGE)
  ['IQ & Aptitude', 'P3', ['Lok Sewa', 'Sakha Adhikrit', 'Banks', 'NRB'], 'Find the next number: 2, 6, 12, 20, 30, ?', ['36', '40', '42', '48'], 2, 'n(n+1): 1×2, 2×3, 3×4, 4×5, 5×6, 6×7 = 42.'],
  ['IQ & Aptitude', 'P3', ['Lok Sewa', 'Sakha Adhikrit', 'Banks'], 'A can finish a job in 12 days, B in 24 days. Together they finish in:', ['6 days', '8 days', '10 days', '18 days'], 1, '1/12 + 1/24 = 3/24 = 1/8 → 8 days.'],
  ['IQ & Aptitude', 'P3', ['Lok Sewa', 'Sakha Adhikrit', 'Banks'], 'If COST = 200 and Profit = 25%, Selling Price is:', ['225', '240', '250', '260'], 2, 'SP = 200 × 1.25 = 250.'],
  ['IQ & Aptitude', 'P3', ['Lok Sewa', 'Sakha Adhikrit'], 'If CAT is coded as DBU, then DOG is coded as:', ['EPH', 'EPG', 'FQI', 'CPH'], 0, 'Shift each letter forward by +1: D→E, O→P, G→H.'],
  ['IQ & Aptitude', 'P3', ['Lok Sewa', 'Sakha Adhikrit'], 'Angle between hour and minute hands of a clock at 3:00?', ['60°', '75°', '90°', '120°'], 2, '3 × 30° = 90°.'],
  ['English', 'P3', ['Sakha Adhikrit', 'Banks'], 'Choose the correct synonym of "Pragmatic":', ['Idealistic', 'Practical', 'Reckless', 'Stubborn'], 1, 'Pragmatic means realistic and practical.'],
  ['English', 'P3', ['Sakha Adhikrit', 'Banks'], 'Neither the teacher nor the students ___ present yesterday.', ['was', 'were', 'is', 'has been'], 1, 'With neither...nor, the verb agrees with the nearer plural subject "students".'],
  ['English', 'P3', ['Sakha Adhikrit', 'Banks'], 'He is proficient ___ Python and SQL.', ['at', 'in', 'with', 'on'], 1, 'Standard collocation: "proficient in" a skill/language.'],
];

export const NEPAL_MCQS: BankMCQ[] = RAW_NEPAL_MCQS.map((row, idx) => ({
  id: `np-${idx + 1}`,
  subject: row[0],
  priority: row[1],
  exam: row[2],
  question: row[3],
  options: row[4],
  correctIndex: row[5],
  explanation: row[6],
}));
