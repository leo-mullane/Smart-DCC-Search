/* ==========================================================================
   data.js — the prototype's sample content and its search CONFIG.

   Taxonomy names (topics, document types, audiences, statuses, formats and
   today's Document Centre categories) come from ClerksWell's search review.
   Every page, document, consultation, news item, event and supplier below is
   ILLUSTRATIVE: invented to have the shape of smartdcc.co.uk content, not
   copied from it. About 170 items stand in for roughly 1,500 live documents
   and the site's pages, keeping the real proportions (around 60% of
   documents are redacted service provider contracts).

   CONFIG at the bottom is the point of R28: ranking tiers, synonym groups,
   facets, promoted results and title clean-up are data, not code.
   ========================================================================== */

(function () {
  'use strict';

  var TOPICS = [
    'SMETS1', 'SMETS2', 'Communications hubs and networks', 'Switching', 'Change of supplier',
    'Data services', 'Half-hourly settlement', 'Testing', 'Charging and price control',
    'Governance and regulation', 'Innovation'
  ];
  var DOC_TYPES = [
    'Annual report', 'Business plan', 'Charging statement', 'Contract', 'Datasheet', 'Guidance',
    'Plan or schedule', 'Policy', 'Report', 'Specification'
  ];
  var AUDIENCES = [
    'Energy suppliers and SEC Parties', 'Network operators', 'Device manufacturers',
    'Innovators and other users', 'Suppliers to DCC', 'Consumers'
  ];

  /* Shorthand for audiences in the rows below. */
  var A = { sup: AUDIENCES[0], net: AUDIENCES[1], dev: AUDIENCES[2], inn: AUDIENCES[3], dcc: AUDIENCES[4], con: AUDIENCES[5] };

  /* --- Pages -------------------------------------------------------------
     key: true marks a key service or information page (ranked highest).
     { id, title, section, key, topics, audience, summary, body } */
  var PAGES = [
    { id: 'charges', title: 'Charges', section: 'Our Smart Network', key: true, topics: ['Charging and price control'], audience: [A.sup, A.net],
      summary: 'How DCC charges are set, the current charging statement and the charging methodology for DCC Users.',
      body: 'DCC charges are recovered from energy suppliers and network operators. Fixed charges, explicit charges and communications hub charges are published each regulatory year.' },
    { id: 'price-control', title: 'Price Control', section: 'About DCC', key: true, topics: ['Charging and price control', 'Governance and regulation'], audience: [A.sup, A.net],
      summary: 'How Ofgem reviews DCC costs each year through the price control, and where to find our submissions and Ofgem decisions.',
      body: 'The DCC price control is an annual review of costs by Ofgem. It sets the allowed revenue that DCC charges recover.' },
    { id: 'communications-hub', title: 'Communications Hub', section: 'Our Smart Network', key: true, topics: ['Communications hubs and networks', 'SMETS2'], audience: [A.sup, A.net, A.dev],
      summary: 'The communications hub connects smart meters in the home to the DCC network. Ordering, installation, returns and technical guidance.',
      body: 'Energy suppliers order communications hubs from DCC, install them with SMETS2 meters and return faulty hubs. Each hub links the home area network to the wide area network.' },
    { id: 'dual-band-communications-hub', title: 'Dual Band Communications Hub', section: 'Our Smart Network', key: true, topics: ['Communications hubs and networks', 'SMETS2'], audience: [A.sup, A.dev],
      summary: 'The dual band communications hub works on two radio frequencies so that smart meters connect in homes where a single band struggles.',
      body: 'The dual band communications hub uses 2.4GHz and sub-GHz radio. It helps in larger homes and flats where the meter and display are far apart.' },
    { id: 'central-switching-service', title: 'Central Switching Service (CSS)', section: 'Our Smart Network', key: true, topics: ['Switching'], audience: [A.sup, A.net],
      summary: 'The Central Switching Service makes switching energy supplier faster and more reliable for consumers.',
      body: 'The Central Switching Service, CSS, is the industry system that manages switching between energy suppliers. DCC runs CSS for the industry.' },
    { id: 'enduring-change-of-supplier', title: 'Enduring Change of Supplier (ECoS)', section: 'Our Smart Network', key: true, topics: ['Change of supplier', 'SMETS2'], audience: [A.sup],
      summary: 'Enduring Change of Supplier lets a smart meter keep working in smart mode when the consumer switches supplier.',
      body: 'Enduring Change of Supplier, ECoS, replaces the transitional arrangements for updating meter security credentials when a supplier changes.' },
    { id: 'mhhs', title: 'Market-Wide Half-Hourly Settlement', section: 'Our Smart Network', key: true, topics: ['Half-hourly settlement', 'Data services'], audience: [A.sup, A.net],
      summary: 'How DCC supports market-wide half-hourly settlement: the data services, timetable and readiness for DCC Users.',
      body: 'Market-wide half-hourly settlement, MHHS, settles electricity on half-hourly consumption data. DCC provides data services for settlement.' },
    { id: 'smart-meter-statistics', title: 'Smart Meter Statistics', section: 'About DCC', key: true, topics: ['SMETS1', 'SMETS2'], audience: [A.sup, A.con, A.inn],
      summary: 'Monthly figures for smart meters connected to the DCC network, by generation and region.',
      body: 'Statistics on SMETS1 and SMETS2 meters connected and operating in smart mode, updated monthly.' },
    { id: 'customer-service-centre', title: 'Customer Service Centre', section: 'Our Smart Network', key: true, topics: ['Governance and regulation'], audience: [A.sup, A.net, A.dev],
      summary: 'Contact the DCC service desk to raise an incident or service request, and check current service status.',
      body: 'The service desk is open around the clock for DCC Users. Raise incidents, service requests and problems, and track them through the self-service portal.' },
    { id: 'smets1-services', title: "Upgrading Britain's first-generation smart meters", section: 'Our Smart Network', key: true, topics: ['SMETS1'], audience: [A.sup],
      summary: 'How first-generation (SMETS1) smart meters are enrolled and adopted into the DCC network, and the services available for them.',
      body: 'SMETS1 meters are enrolled and adopted so that they work in smart mode for any supplier. Migration cohorts are complete.' },
    { id: 'careers', title: 'Careers', section: 'About DCC', key: true, topics: [], audience: [A.con],
      summary: 'Work at DCC: current vacancies, early careers, benefits and how we recruit.',
      body: 'See our current vacancies across technology, operations and corporate teams, and find out what it is like to work at DCC.' },
    { id: 'contact-us', title: 'Contact us', section: 'About DCC', key: true, topics: [], audience: [A.con, A.sup],
      summary: 'How to get in touch with DCC, including the service desk, media enquiries and our offices.',
      body: 'Phone and email details for DCC teams. Consumers with a question about their own smart meter should contact their energy supplier.' },
    { id: 'outages', title: 'Planned maintenance and outages', section: 'Our Smart Network', key: true, topics: ['Governance and regulation'], audience: [A.sup, A.net],
      summary: 'Planned maintenance windows and the current outage plan for DCC systems.',
      body: 'The outage plan lists planned maintenance on DCC systems and the services affected.' },
    { id: 'data-services', title: 'Data Service Provider (DSP) programme', section: 'Our Smart Network', key: true, topics: ['Data services'], audience: [A.sup, A.net, A.inn],
      summary: 'Data services from DCC, including the data service provider platform and access for other users.',
      body: 'The data service provider, DSP, routes messages between DCC Users and smart meters.' },
    { id: 'becoming-a-dcc-user', title: 'Becoming a DCC User', section: 'Our Smart Network', key: false, topics: ['Governance and regulation', 'Testing'], audience: [A.sup, A.net, A.inn],
      summary: 'The steps to become a DCC User under the Smart Energy Code, from SEC accession to user entry process tests.',
      body: 'Organisations accede to the Smart Energy Code, complete user entry process tests and then connect to the DCC network.' },
    { id: 'testing-services', title: 'Testing Services', section: 'Our Smart Network', key: false, topics: ['Testing'], audience: [A.sup, A.dev, A.inn],
      summary: 'Test environments and testing services for DCC Users and device manufacturers.',
      body: 'Device and user integration testing, the GFI test tool, and booking time in a test environment.' },
    { id: 'device-assurance', title: 'Devices and Technology Support', section: 'Our Smart Network', key: false, topics: ['SMETS2', 'Testing'], audience: [A.dev],
      summary: 'How device manufacturers get meters, in-home displays and prepayment devices ready for the DCC network.',
      body: 'Manufacturers of meters, in-home displays and PPMIDs test devices against GBCS and the device models list.' },
    { id: 'innovation', title: 'Enabling Innovation', section: 'Enabling Innovation', key: false, topics: ['Innovation'], audience: [A.inn],
      summary: 'How the smart metering network can support new services, from network data to trials with partners.',
      body: 'Innovation projects and partnerships that build on the smart metering network.' },
    { id: 'network-evolution', title: 'Network evolution', section: 'Our Smart Network', key: false, topics: ['Communications hubs and networks', 'Innovation'], audience: [A.sup, A.net, A.inn],
      summary: 'How the DCC network will change as technology contracts end and new communications services are procured.',
      body: 'Network evolution covers the replacement of communications services and the move to new technology.' },
    { id: 'smart-energy-code', title: 'The Smart Energy Code', section: 'About DCC', key: false, topics: ['Governance and regulation'], audience: [A.sup, A.net],
      summary: 'The Smart Energy Code sets the rules for DCC and its users. The definitive versions sit on the SEC website.',
      body: 'The SEC is administered by the Smart Energy Code Company. DCC is a party to it.' },
    { id: 'about-dcc', title: 'Who We Are', section: 'About DCC', key: false, topics: ['Governance and regulation'], audience: [A.con],
      summary: 'Who we are and what we do: the national smart metering network for Great Britain, licensed by Ofgem.',
      body: 'DCC operates under a licence from the Secretary of State and is regulated by Ofgem.' },
    { id: 'our-licence', title: 'Smart Meter Communication Licence & Regulation', section: 'About DCC', key: false, topics: ['Governance and regulation'], audience: [A.sup, A.net],
      summary: 'The Smart Meter Communication Licence under which DCC operates, and the conditions it sets.',
      body: 'The smart meter communication licence sets out DCC obligations and the price control.' },
    { id: 'business-continuity', title: 'Business continuity and disaster recovery', section: 'Our Smart Network', key: false, topics: ['Governance and regulation'], audience: [A.sup, A.net],
      summary: 'How DCC keeps services running and recovers from major incidents, and the annual BCDR test.',
      body: 'Business continuity and disaster recovery arrangements, tested annually with DCC Users.' },
    { id: 'board', title: 'Company Leadership', section: 'About DCC', key: false, topics: ['Governance and regulation'], audience: [A.con],
      summary: 'The people who lead DCC.',
      body: 'Our board and executive team.' },
    { id: 'modern-slavery', title: 'Modern slavery statement', section: 'About DCC', key: false, topics: ['Governance and regulation'], audience: [A.dcc],
      summary: 'Our annual statement on preventing modern slavery in our business and supply chain.',
      body: 'Steps DCC takes with suppliers to prevent modern slavery.' },
    { id: 'working-with-us', title: 'Work with the DCC', section: 'About DCC', key: false, topics: ['Governance and regulation'], audience: [A.dcc],
      summary: 'How DCC buys goods and services, current procurement opportunities, and where our published contracts are kept.',
      body: 'Procurement at DCC. Contracts with service providers are published in redacted form in the Document Centre.' },
    { id: 'accessibility', title: 'Accessibility statement', section: 'Footer', key: false, topics: [], audience: [A.con],
      summary: 'How accessible this website is and how to tell us about a problem.',
      body: 'This website aims to meet WCAG 2.2 AA.' }
  ];

  /* --- Consultations and DCC responses ------------------------------------
     [id, title, date, status, [topics], summary]
     The programme each belongs to sits in the title today; here it is also
     tagged as a Topic so it can be filtered (R20). Two rows are deliberate
     exact duplicates, as found on the live site (R12). */
  var CONSULTATIONS = [
    ['c-smets1-transition', 'SMETS1 Consultation: changes to transition and migration arrangements', '2024-03-14', 'Closed', ['SMETS1'], 'Proposed changes to the SEC to close down SMETS1 transition arrangements once migration completes.'],
    ['c-smets1-transition-dup', 'SMETS1 Consultation: changes to transition and migration arrangements', '2024-03-14', 'Closed', ['SMETS1'], 'Proposed changes to the SEC to close down SMETS1 transition arrangements once migration completes.'],
    ['c-smets1-response', 'DCC response: SMETS1 transition and migration arrangements', '2024-06-20', 'DCC response', ['SMETS1'], 'Our conclusions on the SMETS1 transition consultation and the next steps.'],
    ['c-chn-4g', 'CH&N Consultation: 4G communications hubs and networks rollout plan', '2026-10-30', 'Open', ['Communications hubs and networks'], 'Views sought on the rollout plan for 4G communications hubs and the network changes it needs.'],
    ['c-chn-dual-band', 'CH&N Consultation: dual band communications hub allocation', '2025-05-12', 'Closed', ['Communications hubs and networks'], 'How dual band communications hubs are allocated to energy suppliers.'],
    ['c-chn-response', 'DCC response: dual band communications hub allocation', '2025-08-04', 'DCC response', ['Communications hubs and networks'], 'Our conclusions on how dual band hubs will be allocated.'],
    ['c-dsp-conclusions', 'DSP conclusions: data service provider re-procurement', '2025-11-18', 'DCC response', ['Data services'], 'Conclusions on re-procuring the data service provider and the transition timetable.'],
    ['c-dsp-reprocurement', 'DSP Consultation: data service provider re-procurement approach', '2025-07-02', 'Closed', ['Data services'], 'Views sought on the approach to re-procuring data services.'],
    ['c-fcn-1', 'FCN Consultation: future communications network requirements', '2026-12-01', 'Open', ['Communications hubs and networks', 'Innovation'], 'Requirements for the future communications network that will replace today’s wide area network services.'],
    ['c-fcn-2', 'FCN Consultation: future communications network transition principles', '2027-01-19', 'Upcoming', ['Communications hubs and networks'], 'Principles for moving meters to the future communications network.'],
    ['c-css-readiness', 'CSS Consultation: switching service operational changes', '2025-02-10', 'Closed', ['Switching'], 'Proposed operational changes to the Central Switching Service after go-live.'],
    ['c-ecos-transition', 'ECoS Consultation: Enduring Change of Supplier transition', '2023-09-07', 'Closed', ['Change of supplier'], 'Moving suppliers from transitional to enduring change of supplier arrangements.'],
    ['c-mhhs-data', 'MHHS Consultation: data services for half-hourly settlement', '2026-11-12', 'Open', ['Half-hourly settlement', 'Data services'], 'Changes to DCC data services to support market-wide half-hourly settlement.'],
    ['c-charging-methodology', 'Charging methodology consultation RY2728', '2026-09-22', 'Closed', ['Charging and price control'], 'Proposed changes to the charging methodology for regulatory year 2027/28.'],
    ['c-charging-response', 'DCC response: charging methodology RY2728', '2026-11-25', 'DCC response', ['Charging and price control'], 'Our decision on the charging methodology for 2027/28.'],
    ['c-business-plan', 'Business plan consultation 2027/28', '2027-01-08', 'Upcoming', ['Governance and regulation'], 'Our draft business plan for 2027/28 and the priorities behind it.'],
    ['c-testing', 'Testing services consultation: test environment booking rules', '2024-11-05', 'Closed', ['Testing'], 'Changes to how test environments are booked and shared.'],
    ['c-incentive', 'Operational performance regime consultation', '2026-10-01', 'Closed', ['Governance and regulation', 'Charging and price control'], 'Proposed changes to the performance measures in the price control.']
  ];

  /* --- News and events ----------------------------------------------------
     [id, title, date, [topics], summary]. The lockdown article appears twice
     at two addresses, as on the live site (R12). */
  var NEWS = [
    ['n-lockdown-job', 'Starting a new job in lockdown', '2020-06-11', [], 'Three colleagues on what it was like to join DCC and start a new job remotely.'],
    ['n-lockdown-job-2', 'Starting a new job in lockdown', '2020-06-11', [], 'Three colleagues on what it was like to join DCC and start a new job remotely.'],
    ['n-meters-milestone', 'Smart meters on the DCC network pass a new milestone', '2026-11-03', ['SMETS2', 'SMETS1'], 'The number of meters connected and working in smart mode reached a new high in October.'],
    ['n-css-anniversary', 'Faster switching: the Central Switching Service three years on', '2025-07-18', ['Switching'], 'How faster, more reliable switching has worked for consumers since CSS went live.'],
    ['n-4g-hubs', '4G communications hubs begin field trials', '2026-09-09', ['Communications hubs and networks'], 'The first 4G communications hubs have been installed in homes as part of a field trial.'],
    ['n-price-control', 'Ofgem publishes price control decision', '2026-07-24', ['Charging and price control'], 'Ofgem has published its decision on DCC costs for the last regulatory year.'],
    ['n-mhhs', 'Ready for half-hourly settlement', '2026-10-15', ['Half-hourly settlement'], 'What DCC Users need to do before data services for MHHS go live.'],
    ['n-graduates', 'Our graduate programme opens for applications', '2026-10-01', [], 'Applications for next year’s graduate and apprentice programmes are now open.'],
    ['n-ihd', 'Making in-home displays easier to use', '2025-03-27', ['SMETS2', 'Innovation'], 'Work with device manufacturers on in-home display usability for consumers.'],
    ['n-annual-report', 'Annual report 2025/26 published', '2026-08-28', ['Governance and regulation'], 'Our annual report for 2025/26 is now available in the Document Centre.']
  ];
  var EVENTS = [
    ['e-user-forum', 'DCC User Forum: December 2026', '2026-12-16', ['Governance and regulation'], 'Quarterly forum for DCC Users: service performance, upcoming releases and questions.'],
    ['e-fcn-webinar', 'Future communications network: industry webinar', '2027-01-21', ['Communications hubs and networks'], 'An introduction to the FCN consultation and how to respond.'],
    ['e-mhhs-clinic', 'MHHS readiness clinic', '2026-11-20', ['Half-hourly settlement'], 'Drop-in sessions on data services for market-wide half-hourly settlement.'],
    ['e-charging-briefing', 'Charging statement briefing RY2627', '2026-03-05', ['Charging and price control'], 'A walk-through of the charging statement for regulatory year 2026/27.'],
    ['e-innovation-day', 'Innovation day: building on the smart network', '2026-06-12', ['Innovation'], 'Partners and DCC Users share ideas for new services using the network.']
  ];

  /* --- Documents (not contracts) ------------------------------------------
     { id, file, date, doctype, topics, audience, format, kb, pages, cat,
       archived, ref, ry, summary, text: [[page, text], ...] }
     'file' is the name as stored today; search displays a cleaned title (R16).
     'cat' is today's Document Centre category, kept so the old categories
     can still be offered as routes into the new filters. */
  var DOCUMENTS = [
    { id: 'd-cs-2627', file: 'DCC Charging Statement RY2627 v1.0.pdf', date: '2026-02-27', doctype: 'Charging statement', topics: ['Charging and price control'], audience: [A.sup, A.net], format: 'PDF', kb: 1840, pages: 42, cat: 'Charging', ry: 'RY2627',
      summary: 'Charges for DCC services for regulatory year 2026/27: fixed charges, explicit charges and communications hub charges.',
      text: [[3, 'This charging statement sets out the charges payable by DCC Users from 1 April 2026.'], [17, 'Communications hub charges are recovered through a monthly charge per installed hub, including the dual band variant.'], [31, 'Explicit charges apply to elective services, including additional test environment time.']] },
    { id: 'd-cs-2627-indic', file: 'Indicative Charging Statement RY2728 (1).pdf', date: '2026-11-28', doctype: 'Charging statement', topics: ['Charging and price control'], audience: [A.sup, A.net], format: 'PDF', kb: 1210, pages: 36, cat: 'Charging', ry: 'RY2728',
      summary: 'Indicative charges for regulatory year 2027/28, published ahead of the final statement.',
      text: [[5, 'These indicative charges are subject to the outcome of the price control.']] },
    { id: 'd-cs-2526', file: 'DCC Charging Statement RY2526 v2.0.pdf', date: '2025-02-26', doctype: 'Charging statement', topics: ['Charging and price control'], audience: [A.sup, A.net], format: 'PDF', kb: 1790, pages: 40, cat: 'Charging', ry: 'RY2526',
      summary: 'Charges for DCC services for regulatory year 2025/26.', text: [[3, 'This charging statement sets out the charges payable from 1 April 2025.']] },
    { id: 'd-cs-2425', file: 'DCC_Charging_Statement_RY2425.pdf', date: '2024-02-28', doctype: 'Charging statement', topics: ['Charging and price control'], audience: [A.sup, A.net], format: 'PDF', kb: 1650, pages: 38, cat: 'Charging', ry: 'RY2425', archived: true,
      summary: 'Charges for DCC services for regulatory year 2024/25.', text: [[3, 'This charging statement sets out the charges payable from 1 April 2024.']] },
    { id: 'd-cm-2627', file: 'Charging Methodology RY2627.pdf', date: '2026-01-30', doctype: 'Guidance', topics: ['Charging and price control'], audience: [A.sup, A.net], format: 'PDF', kb: 720, pages: 24, cat: 'Charging', ry: 'RY2627',
      summary: 'How DCC calculates its charges: the methodology behind the charging statement.', text: [[9, 'National fixed revenue is shared between suppliers in proportion to their market share of meters.']] },
    { id: 'd-charges-model', file: 'Charges model RY2627.xlsx', date: '2026-02-27', doctype: 'Charging statement', topics: ['Charging and price control'], audience: [A.sup, A.net], format: 'Excel', kb: 860, pages: 0, cat: 'Charging', ry: 'RY2627',
      summary: 'The workbook behind the 2026/27 charging statement, for DCC Users who model their charges.', text: [] },
    { id: 'd-pc-submission', file: 'Price Control Submission RY2526 - Redacted.pdf', date: '2026-07-31', doctype: 'Report', topics: ['Charging and price control', 'Governance and regulation'], audience: [A.sup, A.net], format: 'PDF', kb: 3120, pages: 88, cat: 'Charging', ry: 'RY2526',
      summary: 'Our submission to Ofgem’s price control for regulatory year 2025/26, with commercially sensitive figures redacted.', text: [[12, 'This submission explains the costs DCC incurred and why they were economic and efficient.']] },
    { id: 'd-ar-2526', file: 'DCC Annual Report 2025-26.pdf', date: '2026-08-28', doctype: 'Annual report', topics: ['Governance and regulation'], audience: [A.sup, A.net, A.con], format: 'PDF', kb: 5400, pages: 96, cat: 'Annual Reports',
      summary: 'Our annual report for 2025/26: performance, finances and the year ahead.', text: [[14, 'Over the year the number of SMETS1 and SMETS2 meters on the network grew steadily.']] },
    { id: 'd-ar-2425', file: 'DCC Annual Report 2024-25.pdf', date: '2025-08-29', doctype: 'Annual report', topics: ['Governance and regulation'], audience: [A.sup, A.net, A.con], format: 'PDF', kb: 5100, pages: 92, cat: 'Annual Reports',
      summary: 'Our annual report for 2024/25.', text: [] },
    { id: 'd-ar-2122', file: 'Annual-Report-2021-22-c-work-dcc-media.pdf', date: '2022-08-30', doctype: 'Annual report', topics: ['Governance and regulation'], audience: [A.sup, A.con], format: 'PDF', kb: 4300, pages: 80, cat: 'Annual Reports', archived: true,
      summary: 'Our annual report for 2021/22.', text: [] },
    { id: 'd-bp-2627', file: 'DCC Business Development Plan 2026-27.pdf', date: '2026-03-31', doctype: 'Business plan', topics: ['Governance and regulation'], audience: [A.sup, A.net], format: 'PDF', kb: 2600, pages: 54, cat: 'Business & Development plans',
      summary: 'Our business development plan for 2026/27: priorities, investment and delivery milestones.', text: [[20, 'Network evolution and the future communications network are our largest programmes this year.']] },
    { id: 'd-ch-datasheet', file: 'Communications Hub Technical Datasheet v4.2.pdf', date: '2025-10-14', doctype: 'Datasheet', topics: ['Communications hubs and networks', 'SMETS2'], audience: [A.sup, A.dev], format: 'PDF', kb: 2240, pages: 28, cat: 'Communication hubs',
      summary: 'Physical and radio specifications for single band communications hubs.', text: [[6, 'The hub mounts on the meter using the standard interface.'], [14, 'Zigbee channel selection avoids radio frequency interference from nearby home networks.']] },
    { id: 'd-dbch-datasheet', file: 'Dual Band Communications Hub Datasheet v2.0 (1).pdf', date: '2025-11-20', doctype: 'Datasheet', topics: ['Communications hubs and networks', 'SMETS2'], audience: [A.sup, A.dev], format: 'PDF', kb: 2510, pages: 32, cat: 'Communication hubs',
      summary: 'Specifications for the dual band communications hub, including sub-GHz radio.', text: [[11, 'The sub-GHz band improves range in multi-occupancy buildings.']] },
    { id: 'd-ch-install', file: 'Communications Hub Installation and Maintenance Guide.pdf', date: '2026-04-09', doctype: 'Guidance', topics: ['Communications hubs and networks'], audience: [A.sup], format: 'PDF', kb: 3900, pages: 64, cat: 'Communication hubs',
      summary: 'How installers fit, test and replace communications hubs.', text: [[22, 'Before leaving site, confirm the hub has joined the wide area network and the in-home display is paired.'], [47, 'Faulty hubs are returned using the returns process with a fault code.']] },
    { id: 'd-ch-returns', file: 'CH Returns Process Guidance.docx', date: '2026-05-02', doctype: 'Guidance', topics: ['Communications hubs and networks'], audience: [A.sup], format: 'Word', kb: 210, pages: 12, cat: 'Communication hubs',
      summary: 'How energy suppliers return communications hubs to DCC.', text: [[3, 'Returns are booked through the self-service portal.']] },
    { id: 'd-ch-forecast', file: 'CH Order Forecast Template.xlsx', date: '2026-06-18', doctype: 'Plan or schedule', topics: ['Communications hubs and networks'], audience: [A.sup], format: 'Excel', kb: 140, pages: 0, cat: 'Communication hubs',
      summary: 'Template energy suppliers use to forecast communications hub orders.', text: [] },
    { id: 'd-duis', file: 'DCC User Interface Specification (DUIS) v5.1.pdf', date: '2026-06-30', doctype: 'Specification', topics: ['Data services', 'SMETS2'], audience: [A.sup, A.net, A.inn], format: 'PDF', kb: 6800, pages: 412, cat: 'General',
      summary: 'The interface DCC Users use to send service requests to smart meters. The definitive version is published under the Smart Energy Code.', text: [[118, 'A service request to read the prepayment balance returns the meter balance and emergency credit.'], [301, 'Response codes identify why a service request was rejected.']] },
    { id: 'd-duis-schema', file: 'DUIS XML Schema v5.1.zip', date: '2026-06-30', doctype: 'Specification', topics: ['Data services'], audience: [A.sup, A.inn], format: 'ZIP', kb: 980, pages: 0, cat: 'General',
      summary: 'XML schema files for DUIS v5.1.', text: [] },
    { id: 'd-gbcs', file: 'GBCS Implementation Notes.pdf', date: '2025-09-12', doctype: 'Guidance', topics: ['SMETS2', 'Testing'], audience: [A.dev], format: 'PDF', kb: 1100, pages: 46, cat: 'General',
      summary: 'Notes on implementing the Great Britain Companion Specification for device manufacturers.', text: [[19, 'Devices must support over-the-air firmware updates as described in this section.']] },
    { id: 'd-outage-plan', file: 'DCC Outage Plan Q1 2027.pdf', date: '2026-12-02', doctype: 'Plan or schedule', topics: ['Governance and regulation'], audience: [A.sup, A.net], format: 'PDF', kb: 320, pages: 8, cat: 'Service Management',
      summary: 'Planned maintenance and outages on DCC systems for January to March 2027.', text: [[2, 'Planned maintenance on the data service provider platform will take place overnight.']] },
    { id: 'd-outage-plan-old', file: 'DCC Outage Plan Q4 2026.pdf', date: '2026-09-01', doctype: 'Plan or schedule', topics: ['Governance and regulation'], audience: [A.sup, A.net], format: 'PDF', kb: 300, pages: 8, cat: 'Service Management',
      summary: 'Planned maintenance and outages on DCC systems for October to December 2026.', text: [] },
    { id: 'd-sm-performance', file: 'Service Management Performance Report Oct 2026.pdf', date: '2026-11-14', doctype: 'Report', topics: ['Governance and regulation'], audience: [A.sup, A.net], format: 'PDF', kb: 900, pages: 22, cat: 'Service Management',
      summary: 'Monthly report on service desk, incident and availability performance.', text: [[6, 'The service desk answered most calls within target.']] },
    { id: 'd-bcdr', file: 'BCDR Test Summary 2026.pdf', date: '2026-10-20', doctype: 'Report', topics: ['Governance and regulation'], audience: [A.sup, A.net], format: 'PDF', kb: 610, pages: 14, cat: 'Service Management',
      summary: 'Results of this year’s business continuity and disaster recovery test.', text: [] },
    { id: 'd-dmct-schedule', file: 'DMCT Process Migration Schedule v12 FINAL.xlsx', date: '2023-11-30', doctype: 'Plan or schedule', topics: ['SMETS1'], audience: [A.sup], format: 'Excel', kb: 420, pages: 0, cat: 'DMCT Process', archived: true,
      summary: 'Schedule of SMETS1 migration cohorts through the DMCT process.', text: [] },
    { id: 'd-dmct-guide', file: 'DMCT Process Guide for Suppliers.pdf', date: '2023-05-15', doctype: 'Guidance', topics: ['SMETS1'], audience: [A.sup], format: 'PDF', kb: 1300, pages: 34, cat: 'DMCT Process',
      summary: 'How SMETS1 meters move through the dormant meter communications testing process.', text: [[8, 'Dormant meters are tested for communications before they are enrolled.']] },
    { id: 'd-tmad-spec', file: 'TMAD Specification v3.pdf', date: '2023-02-08', doctype: 'Specification', topics: ['SMETS1'], audience: [A.sup, A.dev], format: 'PDF', kb: 1500, pages: 58, cat: 'TMAD',
      summary: 'Specification for transition and migration approach documents for SMETS1 meters.', text: [] },
    { id: 'd-tcr-smets1', file: 'Test Completion Report - SMETS1 Cohort 3.pdf', date: '2022-09-19', doctype: 'Report', topics: ['Testing', 'SMETS1'], audience: [A.sup], format: 'PDF', kb: 1900, pages: 44, cat: 'Test Completion Reports', archived: true,
      summary: 'Testing results before migrating SMETS1 cohort 3.', text: [] },
    { id: 'd-tcr-css', file: 'Test Completion Report - CSS Release 2.pdf', date: '2024-10-04', doctype: 'Report', topics: ['Testing', 'Switching'], audience: [A.sup, A.net], format: 'PDF', kb: 1400, pages: 30, cat: 'Test Completion Reports',
      summary: 'Testing results for Central Switching Service release 2.', text: [[11, 'All switching scenarios passed regression testing.']] },
    { id: 'd-sit-db', file: 'SIT Depth and Breadth Report R4.2.pdf', date: '2024-06-12', doctype: 'Report', topics: ['Testing', 'SMETS1'], audience: [A.sup], format: 'PDF', kb: 1250, pages: 26, cat: 'SIT Depth and Breadth',
      summary: 'Depth and breadth of systems integration testing for release 4.2.', text: [] },
    { id: 'd-gfi-guide', file: 'GFI Test Tool User Guide.pdf', date: '2025-04-22', doctype: 'Guidance', topics: ['Testing', 'Innovation'], audience: [A.dev, A.inn], format: 'PDF', kb: 1600, pages: 40, cat: 'GFI',
      summary: 'How to use the GFI test tool to test devices and service requests without a live meter.', text: [[9, 'The GFI test tool simulates meters, in-home displays and prepayment devices.']] },
    { id: 'd-pc-spec', file: 'Parse and Correlate Specification v2.3.pdf', date: '2025-01-15', doctype: 'Specification', topics: ['Innovation', 'Data services'], audience: [A.inn, A.sup], format: 'PDF', kb: 900, pages: 31, cat: 'Parse and Correlate',
      summary: 'How DCC Users parse and correlate meter responses against service requests.', text: [] },
    { id: 'd-pc-tool', file: 'Parse and Correlate Tool v2.3.zip', date: '2025-01-15', doctype: 'Specification', topics: ['Innovation', 'Data services'], audience: [A.inn, A.sup], format: 'ZIP', kb: 14200, pages: 0, cat: 'Parse and Correlate',
      summary: 'The parse and correlate software tool.', text: [] },
    { id: 'd-css-guide', file: 'Central Switching Service User Guide.pdf', date: '2025-06-03', doctype: 'Guidance', topics: ['Switching'], audience: [A.sup, A.net], format: 'PDF', kb: 1700, pages: 50, cat: 'General',
      summary: 'How energy suppliers and network operators use the Central Switching Service.', text: [[27, 'A switch request is validated against the registration service within minutes.']] },
    { id: 'd-ecos-guide', file: 'ECoS Transition Guidance for Suppliers.pdf', date: '2024-01-25', doctype: 'Guidance', topics: ['Change of supplier'], audience: [A.sup], format: 'PDF', kb: 820, pages: 20, cat: 'General',
      summary: 'What suppliers need to do to move to Enduring Change of Supplier.', text: [] },
    { id: 'd-mhhs-plan', file: 'MHHS Data Services Implementation Plan.pdf', date: '2026-08-12', doctype: 'Plan or schedule', topics: ['Half-hourly settlement', 'Data services'], audience: [A.sup, A.net], format: 'PDF', kb: 760, pages: 18, cat: 'General',
      summary: 'The plan and milestones for DCC data services supporting half-hourly settlement.', text: [[7, 'Consumption data is made available to settlement in half-hourly intervals.']] },
    { id: 'd-ppmid-guide', file: 'Prepayment Meter Interface Device (PPMID) Guidance.pdf', date: '2025-08-19', doctype: 'Guidance', topics: ['SMETS2'], audience: [A.sup, A.dev, A.con], format: 'PDF', kb: 540, pages: 16, cat: 'General',
      summary: 'Guidance on prepayment meter interface devices, which let prepayment customers top up and see their balance.', text: [[4, 'A PPMID shows the prepayment balance and lets the consumer accept emergency credit.']] },
    { id: 'd-ihd-guide', file: 'In-Home Display Pairing Guidance.pdf', date: '2025-05-06', doctype: 'Guidance', topics: ['SMETS2'], audience: [A.sup, A.dev, A.con], format: 'PDF', kb: 480, pages: 12, cat: 'General',
      summary: 'How in-home displays pair with the communications hub and what to do when pairing fails.', text: [] },
    { id: 'd-stats-csv', file: 'Smart meter statistics Oct 2026.csv', date: '2026-11-03', doctype: 'Report', topics: ['SMETS1', 'SMETS2'], audience: [A.inn, A.con], format: 'CSV', kb: 60, pages: 0, cat: 'General',
      summary: 'Monthly figures for meters on the DCC network, as data.', text: [] },
    { id: 'd-network-evo', file: 'Network Evolution Programme Overview.pptx', date: '2026-05-21', doctype: 'Report', topics: ['Communications hubs and networks', 'Innovation'], audience: [A.sup, A.net, A.inn], format: 'PowerPoint', kb: 3300, pages: 24, cat: 'General',
      summary: 'Slides from the network evolution industry briefing.', text: [] },
    { id: 'd-procurement-policy', file: 'Procurement Policy.pdf', date: '2025-12-01', doctype: 'Policy', topics: ['Governance and regulation'], audience: [A.dcc], format: 'PDF', kb: 300, pages: 10, cat: 'General',
      summary: 'How DCC buys goods and services and publishes the contracts it awards.', text: [] },
    { id: 'd-privacy', file: 'Privacy Policy.pdf', date: '2026-01-10', doctype: 'Policy', topics: ['Governance and regulation'], audience: [A.con], format: 'PDF', kb: 220, pages: 8, cat: 'General',
      summary: 'How DCC uses personal data.', text: [] }
  ];

  /* --- Service provider contracts -----------------------------------------
     Generated: each subject has several schedules, all redacted, all with a
     DCCT reference. Their titles are full of subject words, which is why they
     crowd out pages today. Suppliers are fictional. */
  var CONTRACT_SUBJECTS = [
    ['Service desk support services', 'Fernhollow Service Partners', ['Governance and regulation']],
    ['Service desk tooling and licences', 'Calder Software Ltd', ['Governance and regulation']],
    ['Price control governance review support', 'Orchard Audit Partners', ['Charging and price control', 'Governance and regulation']],
    ['DCC charges order form and modelling support', 'Brackenfield Consulting', ['Charging and price control']],
    ['In-home display supply and audit', 'Lumen Devices UK', ['SMETS2']],
    ['Prepayment interface device supply', 'Lumen Devices UK', ['SMETS2']],
    ['Personal career management and outplacement services', 'Hartmoor People Services', []],
    ['Communications hub manufacturing - dual band', 'Tidewell Electronics', ['Communications hubs and networks']],
    ['Communications hub returns and repair services', 'Tidewell Electronics', ['Communications hubs and networks']],
    ['Data service provider hosting and operations', 'Northline Data Services', ['Data services']],
    ['Central switching service integration support', 'Kestrel Systems Integration', ['Switching']],
    ['SMETS1 enrolment and migration services', 'Ashby Meter Services', ['SMETS1']],
    ['Test environment hosting', 'Calder Software Ltd', ['Testing']],
    ['Business continuity and disaster recovery services', 'Greystone Resilience', ['Governance and regulation']],
    ['Half-hourly settlement readiness consultancy', 'Brackenfield Consulting', ['Half-hourly settlement']],
    ['Smart meter statistics data processing', 'Northline Data Services', ['Data services']]
  ];
  var SCHEDULES = ['Agreement', 'Schedule 2.1 Services Description', 'Schedule 7.1 Charges', 'Change Note 3'];
  var CONTRACTS = [];
  var refNo = 340;
  CONTRACT_SUBJECTS.forEach(function (s, si) {
    SCHEDULES.forEach(function (sch, i) {
      refNo += 1;
      var ref = 'DCCT0' + refNo;
      var year = 2019 + ((si + i) % 7);
      var month = ('0' + (1 + ((si * 3 + i * 5) % 12))).slice(-2);
      var file = ref + ' - ' + s[0] + ' - ' + sch + (i % 2 ? ' PROPOSED_Redacted.pdf' : ' Redacted.pdf');
      CONTRACTS.push({
        id: 'k-' + ref.toLowerCase(), file: file, date: year + '-' + month + '-15', doctype: 'Contract', topics: s[2], audience: [A.dcc],
        format: 'PDF', kb: 400 + ((si * 97 + i * 131) % 2400), pages: 12 + ((si * 7 + i * 11) % 90), cat: 'Service provider contracts',
        archived: year < 2020, ref: ref, supplier: s[1], contract: true,
        summary: 'Redacted ' + (i === 0 ? 'agreement' : sch.toLowerCase()) + ' between DCC and ' + s[1] + ' for ' + s[0].toLowerCase() + '.',
        text: []
      });
    });
  });
  /* DCCT0373 is the reference used in the review. Make sure it exists. */
  CONTRACTS.forEach(function (c) { if (c.ref === 'DCCT0373') c.summary += ' Reference used in the search review.'; });

  /* --- CONFIG (R28) -------------------------------------------------------- */
  var CONFIG = {
    /* Score multipliers by kind of content (R03). Contracts are weighted
       well down unless the search is clearly for a contract (R04). */
    tiers: {
      'Key page': 6.0, 'Page': 3.0, 'Consultation': 1.5, 'DCC response': 1.5,
      'Event': 1.2, 'News': 1.0, 'Document': 1.0, 'Contract': 0.25
    },
    /* When any of these appear, or the search is a contract reference or a
       supplier name, contracts rank as ordinary documents (R04). */
    contractIntent: ['contract', 'contracts', 'procurement', 'tender', 'order form', 'schedule', 'redacted', 'supplier', 'agreement'],
    contractTierWhenIntended: 1.0,

    /* Field weights inside a result (R05). */
    weights: { title: 10, tags: 4, summary: 2, body: 1, exactTitle: 60, titlePrefix: 12, reference: 400 },

    /* Reference formats looked up exactly (R10). */
    referencePatterns: [
      { label: 'Contract reference', pattern: '^dcct ?0?\\d{3,4}$' },
      { label: 'Regulatory year', pattern: '^ry ?\\d{4}$' }
    ],

    /* Synonym groups (R06): any member finds the others. Starting list from
       the review's appendix, plus service desk and licence spellings. */
    synonyms: [
      ['communications hub', 'comms hub', 'ch', 'hub'],
      ['communications hubs and networks', 'ch&n', 'chn'],
      ['smets1', 'smets 1', 'first-generation smart meter', 'first generation'],
      ['smets2', 'smets 2', 'second-generation smart meter', 'second generation'],
      ['in-home display', 'in home display', 'ihd'],
      ['prepayment', 'ppmid', 'prepayment meter interface device', 'prepayment interface'],
      ['data service provider', 'data services provider', 'dsp'],
      ['central switching service', 'css', 'switching'],
      ['enduring change of supplier', 'ecos', 'change of supplier'],
      ['half-hourly settlement', 'half hourly settlement', 'mhhs', 'market-wide half-hourly settlement'],
      ['smart energy code', 'sec'],
      ['dcc user interface specification', 'duis'],
      ['great britain companion specification', 'gbcs'],
      ['business continuity', 'bcdr', 'disaster recovery'],
      ['charges', 'charging statement', 'charging methodology'],
      ['careers', 'jobs', 'vacancies', 'recruitment'],
      ['service desk', 'customer service centre', 'helpdesk', 'help desk'],
      ['future communications network', 'fcn'],
      ['licence', 'license'],
      ['enrolment', 'enrollment']
    ],

    /* Content categories, in tab order (R24). */
    categories: [
      { key: 'pages', label: 'Pages' },
      { key: 'documents', label: 'Documents' },
      { key: 'consultations', label: 'Consultations' },
      { key: 'news', label: 'News' },
      { key: 'events', label: 'Events' }
    ],

    /* Facets, in display order (R14). 'source' records whether the values
       exist today or would need new tagging, from the review's taxonomy. */
    facets: [
      { key: 'status', label: 'Status', source: 'Exists today (consultations)' },
      { key: 'doctype', label: 'Document type', source: 'Mostly mapped from current categories' },
      { key: 'topic', label: 'Topic', source: 'Partly mapped; some new tagging' },
      { key: 'audience', label: 'Audience', source: 'New tagging' },
      { key: 'year', label: 'Year', source: 'Exists today' },
      { key: 'ry', label: 'Regulatory year', source: 'Exists today (in titles)' },
      { key: 'format', label: 'Format', source: 'Derived automatically' }
    ],
    /* Which facets apply to which tab. */
    facetsFor: {
      '': ['topic', 'audience', 'year'],
      pages: ['topic', 'audience'],
      documents: ['doctype', 'topic', 'audience', 'year', 'ry', 'format'],
      consultations: ['status', 'topic', 'year'],
      news: ['topic', 'year'],
      events: ['topic', 'year']
    },
    statusOrder: ['Upcoming', 'Open', 'Closed', 'DCC response'],

    /* Promoted results (R11): normalised query -> item id. */
    bestBets: {
      'charging statement': 'd-cs-2627',
      'duis': 'd-duis',
      'careers': 'careers',
      'jobs': 'careers',
      'outage plan': 'd-outage-plan',
      'sec': 'smart-energy-code'
    },

    /* Display-title clean-up (R16): applied to what search shows, never to
       the stored file. Order matters. */
    titleCleanup: [
      { find: '\\.(pdf|docx?|xlsx?|pptx?|zip|csv)$', replace: '', note: 'Remove the file extension' },
      { find: '\\s*\\(\\d+\\)$', replace: '', note: 'Remove copy numbers such as (1)' },
      { find: '[-_ ]*c-work-dcc-media', replace: '', note: 'Remove internal markers' },
      { find: '\\s*PROPOSED_Redacted|\\s*-\\s*Redacted|\\s+Redacted', replace: '', note: 'Remove redaction markers (shown as a label instead)' },
      { find: '\\s*FINAL$', replace: '', note: 'Remove FINAL' },
      { find: '_', replace: ' ', note: 'Underscores to spaces' }
    ],

    /* Today's 13 Document Centre categories, mapped onto the new filters
       (the review's mapping table), so the old routes still work. */
    categoryMap: [
      ['Annual Reports', { doctype: ['Annual report'] }],
      ['Business & Development plans', { doctype: ['Business plan'] }],
      ['Charging', { topic: ['Charging and price control'] }],
      ['Communication hubs', { topic: ['Communications hubs and networks'] }],
      ['DMCT Process', { topic: ['SMETS1'], doctype: ['Plan or schedule', 'Guidance'] }],
      ['General', {}],
      ['GFI', { q: 'GFI' }],
      ['Parse and Correlate', { q: 'parse and correlate' }],
      ['Service provider contracts', { scope: 'contracts' }],
      ['Service Management', { q: 'service management' }],
      ['TMAD', { q: 'TMAD' }],
      ['Test Completion Reports', { q: 'test completion report' }],
      ['SIT Depth and Breadth', { q: 'SIT depth and breadth' }]
    ],

    /* Editor-curated suggested searches. Never automatic. */
    suggested: ['Charging statement', 'Outage plan', 'DUIS', 'Communications hub returns', 'Smart meter statistics']
  };

  window.SD_DATA = {
    TOPICS: TOPICS, DOC_TYPES: DOC_TYPES, AUDIENCES: AUDIENCES,
    PAGES: PAGES, CONSULTATIONS: CONSULTATIONS, NEWS: NEWS, EVENTS: EVENTS,
    DOCUMENTS: DOCUMENTS, CONTRACTS: CONTRACTS, CONFIG: CONFIG
  };
})();
