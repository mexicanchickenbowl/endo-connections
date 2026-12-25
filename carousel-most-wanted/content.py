#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""
Copy for the B.E.I. Most Wanted carousel.

EVERY figure here is traced to a primary source in FACTCHECK.md.
Claims flagged as myths in the source review have been removed or corrected:
  - E. faecalis is killed at pH 11.5 (resistant at 11.1) - NOT "survives 11.5"
  - purulence attaches to P. endodontalis / P. nigrescens, NOT P. gingivalis
  - "Treponema causes wet canals" - no supporting study; removed
  - "P. micra causes flare-ups" - unverified; replaced with its real symptom data
  - no virulence MECHANISM is asserted for Prevotella, Parvimonas, Dialister,
    Actinomyces or Streptococcus, where no primary mechanism paper exists
"""

U = chr(0xB5) + "m"              # micro sign + m (U+00B5; GeistMono has it, U+03BC it does not)
DOT = "  " + chr(0xB7) + "  "    # middle dot separator for citation lines
RC = "R" + chr(0xD4) + chr(0xC7) + "AS"      # ROCAS with diacritics

TITLE = {
    "blurb": "Ten organisms, ranked 1-10 for virulence. Every rap sheet is built from "
             "PubMed-indexed primary literature - detection rates, documented virulence "
             "factors and treatment survival, with the PMID on every slide.",
    "classification": "FOR EDUCATIONAL USE - RANKINGS ARE A TEACHING COMPOSITE, NOT A VALIDATED INDEX",
}

BRIEFING = {
    "title": "CASE BRIEFING",
    "kicker": "HOW A SUSPECT EARNS A RANKING",
    "criteria": [
        ("PREVALENCE", "how often it is actually detected, and by which method"),
        ("ARSENAL", "virulence factors with a documented mechanism"),
        ("SYMPTOMS", "whether it really tracks with pain, swelling and pus"),
        ("SURVIVAL", "whether it is still there after you have finished"),
    ],
    "families": [
        ("THE FIRMICUTES MOB",
         "Enterococcus, Parvimonas, Streptococcus, Filifactor, Dialister. The biggest "
         "family in this file."),
        ("THE BACTEROIDETES SYNDICATE",
         "Porphyromonas, Prevotella, Tannerella. Black-pigmented anaerobes trading in "
         "proteases and LPS."),
        ("THE FUSOBACTERIUM FAMILY",
         "Fusobacterium. The coaggregation bridge that holds the whole biofilm together."),
        ("THE SPIROCHAETE CARTEL",
         "Treponema. Motile and corkscrew-shaped. Nearly invisible to culture, obvious by PCR."),
        ("THE ACTINOBACTERIA CREW",
         "Actinomyces, Cutibacterium. Slow, filamentous, and willing to live outside the canal."),
    ],
    "note": "No single percentage is 'the' prevalence. Method, denominator and country all "
            "change the answer.",
}

# ─────────────────────────────────────────────────────────────────────
#  THE LINEUP — listed 10 -> 1, which is also the swipe order
# ─────────────────────────────────────────────────────────────────────
ORGANISMS = [

    # ══ 10 ═══════════════════════════════════════════════════════════
    dict(
        rank=10, name="Actinomyces israelii", alias="The Fugitive",
        cartel="Actinobacteria Crew", morph="branching",
        gram="GRAM-POSITIVE / FILAMENTOUS", size="0.5-1.0 " + U + " FILAMENTS",
        case="A-1878", score=6, stamp="AT LARGE",
        score_note="Rare - but the only suspect that operates outside the canal.",
        prev_stat="85%", prev_label="of extraradicular biofilms, where it is the dominant member",
        prev_cite="WANG 2012, J ENDOD" + DOT + "PCR-DGGE" + DOT + "n=13" + DOT + "PMID 22703660",
        charges="Apical actinomycosis. Lesions that will not heal after technically sound "
                "treatment, because the infection is no longer inside the canal.",
        weapons="Forms cohesive colonies that persist in periapical tissue. No molecular "
                "mechanism has been characterised - its case rests on where it is found.",
        apprehension="Intracanal disinfection cannot reach it. Apical surgery. But keep it in "
                     "proportion: extraradicular biofilm was found in only 6% of 106 roots.",
        foot="RICUCCI & SIQUEIRA 2010" + DOT + "PMID 20647081",
    ),

    # ══ 9 ════════════════════════════════════════════════════════════
    dict(
        rank=9, name="Prevotella baroniae", alias="The Family Business",
        cartel="Bacteroidetes Syndicate", morph="short_rod_dark",
        gram="GRAM-NEGATIVE / ANAEROBE", size="0.4-0.7 x 1-2 " + U,
        case="P-4417", score=6,
        score_note="Sits apically, and turns up in abscesses when the numbers are high.",
        prev_stat="71%", prev_label="of apical root segments - 2nd most prevalent taxon there",
        prev_cite=RC + " 2010, J ENDOD" + DOT + "CHECKERBOARD" + DOT + "n=17" + DOT + "PMID 20850664",
        charges="One of only four taxa significantly more frequent in acute abscesses at high "
                "load - above 100,000 cells - rather than by mere presence.",
        weapons="Mechanism not characterised in endodontic infection. The genus earns its place "
                "on prevalence and apical position, not on proven biology.",
        apprehension="Readily killed by sodium hypochlorite. Note the family feud: P. nigrescens "
                     "is actually MORE frequent in asymptomatic teeth than in abscesses.",
        foot="BLACK-PIGMENTED" + DOT + RC + " & SIQUEIRA 2018" + DOT + "PMID 29293651",
    ),

    # ══ 8 ════════════════════════════════════════════════════════════
    dict(
        rank=8, name="Filifactor alocis", alias="The New Blood",
        cartel="Firmicutes Mob", morph="filament",
        gram="GRAM-POSITIVE / ANAEROBE", size="0.4-0.7 x 1-5 " + U,
        case="F-3301", score=7, stamp="NEW TO THE LIST",
        score_note="Unknown to the culture era. A prime suspect once PCR arrived.",
        prev_stat="46%", prev_label="of primary infections, rising to 57% in asymptomatic lesions",
        prev_cite="SIQUEIRA & " + RC + " 2003" + DOT + "NESTED PCR" + DOT + "n=50" + DOT + "PMID 12823804",
        charges="Primary and persistent infection, found in 27-48% of root-filled teeth. Missed "
                "entirely by decades of culture-based surveys.",
        weapons="Resists oxidative stress that kills its neighbours, and actively modulates both "
                "the host cell proteome and the surrounding microbial community.",
        apprehension="No special treatment resistance - standard chemomechanical debridement. "
                     "Its significance is how often it is quietly present.",
        foot="ARUNI 2014, J DENT RES" + DOT + "PMID 24898946",
    ),

    # ══ 7 ════════════════════════════════════════════════════════════
    dict(
        rank=7, name="Streptococcus species", alias="The Survivor",
        cartel="Firmicutes Mob", morph="strep_chain",
        gram="GRAM-POSITIVE / FACULTATIVE", size="0.6-1.0 " + U + " CHAINS",
        case="S-0471", score=7, stamp="TOP SURVIVOR",
        score_note="The organism most likely to still be there when you fill.",
        prev_stat="47%", prev_label="survive chemomechanical prep - and 47% survive calcium hydroxide",
        prev_cite=RC + " & SIQUEIRA 2010, J ENDOD" + DOT + "RT-PCR" + DOT + "n=15" + DOT + "PMID 20003934",
        charges="Outlasting treatment. The top surviving taxon at both stages, and with "
                "Fusobacterium one of the two dominant genera in retreatment sequencing.",
        weapons="Chemical survival rather than toxin biology. Being facultative, it tolerates "
                "irrigation and medication far better than the strict anaerobes around it.",
        apprehension="Irrigant time, volume and activation - not another dressing. At high load "
                     "it is one of four taxa linked to acute abscess.",
        foot="GENUS-LEVEL PROBE" + DOT + "NOT ANGINOSUS-SPECIFIC" + DOT + "PMID 29293651",
    ),

    # ══ 6 ════════════════════════════════════════════════════════════
    dict(
        rank=6, name="Parvimonas micra", alias="The Muscle",
        cartel="Firmicutes Mob", morph="cocci_cluster",
        gram="GRAM-POSITIVE / ANAEROBE", size="0.3-0.7 " + U + " COCCI",
        case="P-2286", score=7,
        score_note="The strongest, most reproducible symptom record in the whole file.",
        prev_stat="51%", prev_label="of acute abscesses - and 51% of persistent infections too",
        prev_cite=RC + " & SIQUEIRA 2018" + DOT + "GOMES 2008" + DOT + "PMID 29293651 / 18436030",
        charges="Pain (P<0.01), tenderness to percussion (P<0.001), swelling (P<0.01) and a "
                "history of pain (P<0.01). The one that tracks with how the tooth feels.",
        weapons="No characterised mechanism. It is convicted on epidemiology: consistently high "
                "prevalence, high load, and the most repeatable symptom links on record.",
        apprehension="Standard disinfection. Its presence should raise your expectation of a "
                     "symptomatic course - but 'causes flare-ups' is not supported.",
        foot="GOMES 2004, ORAL MICROBIOL IMMUNOL" + DOT + "PMID 14871344",
    ),

    # ══ 5 ════════════════════════════════════════════════════════════
    dict(
        rank=5, name="Dialister invisus", alias="The Ghost",
        cartel="Firmicutes Mob", morph="tiny_coccobacillus",
        gram="GRAM-NEGATIVE / ANAEROBE", size="0.3-0.5 " + U + " COCCI",
        case="D-2042", score=7, stamp="HIGHEST DETECTION",
        score_note="The highest detection rate of any organism in this file.",
        prev_stat="81%", prev_label="of primary infections - no suspect here is detected more often",
        prev_cite="SIQUEIRA & " + RC + " 2005, J CLIN MICROBIOL" + DOT + "n=21" + DOT + "PMID 16000454",
        charges="Being everywhere and never being noticed. Fastidious enough that culture-based "
                "surveys missed it for decades.",
        weapons="Never operates alone - always found in mixed infection alongside Treponema, "
                "Porphyromonas and Fusobacterium. Mechanism uncharacterised.",
        apprehension="No known treatment resistance. Note it is equally common in symptomatic "
                     "and asymptomatic teeth - high prevalence is not the same as high harm.",
        foot="MOLECULAR-ERA SUSPECT" + DOT + "SIQUEIRA & " + RC + " 2003" + DOT + "PMID 12877258",
    ),

    # ══ 4 ════════════════════════════════════════════════════════════
    dict(
        rank=4, name="Treponema denticola", alias="The Infiltrator",
        cartel="Spirochaete Cartel", morph="spirochete",
        gram="GRAM-NEGATIVE / SPIROCHAETE", size="0.1-0.4 x 5-20 " + U,
        case="T-1101", score=8,
        score_note="Motile, corkscrew, and built to drive through tissue.",
        prev_stat="79%", prev_label="of acute apical abscesses; spirochaetal DNA in 89% of them",
        prev_cite="SIQUEIRA & " + RC + " 2004" + DOT + "NESTED PCR" + DOT + "n=19" + DOT + "PMID 15327648",
        charges="Acute apical abscess. One of only four taxa significantly more frequent in "
                "abscesses at high load, and linked to tenderness to percussion.",
        weapons="Dentilisin, a chymotrypsin-like outer-sheath protease. Msp pore-forming outer "
                "sheath protein. Periplasmic flagella drive it through tissue.",
        apprehension="Fragile outside its niche and easily killed by irrigants. The difficulty "
                     "is reaching it in tubules and isthmuses, not killing it.",
        foot="ISHIHARA & OKUDA 1999" + DOT + "PMID 10585538",
    ),

    # ══ 3 ════════════════════════════════════════════════════════════
    dict(
        rank=3, name="Enterococcus faecalis", alias="The Repeat Offender",
        cartel="Firmicutes Mob", morph="diplococcus",
        gram="GRAM-POSITIVE / FACULTATIVE", size="0.5-1.0 " + U + " OVOID",
        case="E-0001", score=8, stamp="SEE CORRECTION",
        score_note="The most famous name in endodontics - and the most overstated.",
        prev_stat="77%", prev_label="of persistent infections by PCR - but only 5% of acute abscesses",
        prev_cite="SIQUEIRA & " + RC + " 2004" + DOT + RC + " 2004" + DOT + "PMID 14716262 / 15107642",
        charges="Persistent and secondary infection, with roughly 7-fold higher odds of being "
                "found in a treated canal than an untreated one. It is a poor primary pathogen.",
        weapons="Ace collagen-binding adhesin in 100% of failure-case isolates, efaA 95%, "
                "gelatinase 75%, esp 70%. Invades dentinal tubules to a depth of 400 microns.",
        apprehension="CORRECTION: it survives to pH 11.1 but is KILLED at pH 11.5, via a proton "
                     "pump - the usual 'resists pH 11.5' line is backwards.",
        foot="EVANS 2002" + DOT + "PMID 11985673" + DOT + "BARBOSA-RIBEIRO 2016" + DOT + "PMID 27221594",
    ),

    # ══ 2 ════════════════════════════════════════════════════════════
    dict(
        rank=2, name="Porphyromonas endodontalis", alias="The Quiet Boss",
        cartel="Bacteroidetes Syndicate", morph="coccobacillus_dark",
        gram="GRAM-NEGATIVE / ANAEROBE", size="0.5-0.8 x 1-2 " + U,
        case="P-1984", score=9, stamp="MOST PREVALENT",
        score_note="The most prevalent taxon in primary infection - and culture barely sees it.",
        prev_stat="59%", prev_label="of primary infections - the most prevalent of all 40 taxa tested",
        prev_cite=RC + " & SIQUEIRA 2018, PLOS ONE" + DOT + "n=128" + DOT + "PMID 29293651",
        charges="Purulent exudate in root-filled teeth, and significantly higher load in acute "
                "abscesses. Its periodontal cousin P. gingivalis takes most of the blame.",
        weapons="LPS-driven cytokine activation, capsule, outer membrane proteins and "
                "proteinases. Induces purulent infection in animals, especially in mixed culture.",
        apprehension="Highly susceptible to sodium hypochlorite. The real lesson: culture finds "
                     "it in 5% of canals, molecular methods in 59-79%. A 12-fold blind spot.",
        foot="CULTURE 5%" + DOT + "GOMES 2004" + DOT + "PMID 14871344",
    ),

    # ══ 1 ════════════════════════════════════════════════════════════
    dict(
        rank=1, name="Fusobacterium nucleatum", alias="The Fixer",
        cartel="Fusobacterium Family", morph="fusiform",
        gram="GRAM-NEGATIVE / ANAEROBE", size="0.4-0.7 x 3-10 " + U,
        case="F-0001", score=9, stamp="KEYSTONE",
        score_note="Without this one, the rest of the organisation never assembles.",
        prev_stat="60%", prev_label="of acute apical abscesses - the single most prevalent taxon",
        prev_cite=RC + " & SIQUEIRA 2018, PLOS ONE" + DOT + "n=55" + DOT + "PMID 29293651",
        charges="Running the biofilm. It bridges early and late colonisers, survives prep in "
                "40% of cases, and tops retreatment sequencing.",
        weapons="FadA adhesin and invasin drives attachment to and invasion of host cells. "
                "Fap2 lectin adhesin. Coaggregates with almost every oral species.",
        apprehension="Not individually tough - but 40% of cases still carry it after preparation, "
                     "and dismantling the community it built is the whole point of debridement.",
        foot="HAN 2015" + DOT + "PMID 25576662" + DOT + "ZANDI 2018" + DOT + "PMID 29306533",
    ),
]

CLOSING = {
    "title": "CASE CLOSED",
    "kicker": "FOUR THINGS THE FILE ACTUALLY PROVES",
    "points": [
        ("IT IS LOAD, NOT SPECIES",
         "None of 40 taxa was linked to abscess by mere presence. Only four were - and only "
         "at loads above 100,000 cells. (PMID 29293651)"),
        ("THE METHOD CHANGES THE ANSWER",
         "Same samples, three methods, three different rates. Same lab and primers, Brazil vs "
         "South Korea, different again. Always ask how a number was produced."),
        ("THE FAMOUS ONE IS OVERSTATED",
         "E. faecalis is killed at pH 11.5, not resistant to it, and sequencing puts "
         "Streptococcus and Fusobacterium above it in retreatment. (PMIDs 11985673, 29306533)"),
        ("SOME OF THEM SURVIVE YOU",
         "Streptococcus persisted in 47% of canals after preparation and 47% after calcium "
         "hydroxide. Disinfection is the treatment, not a step in it. (PMID 20003934)"),
    ],
    "associates": "Olsenella uli (74% of chronic lesions), Pseudoramibacter alactolyticus (the "
                  "most prevalent taxon in the apical canal), Tannerella forsythia, "
                  "Cutibacterium acnes - and Candida albicans, found in 8.2% of infections, far "
                  "less often than it is taught.",
    "cta": "SAVE THIS FILE  /  SHARE WITH YOUR TEAM",
    "credit": "Compiled from PubMed-indexed primary literature; PMIDs cited throughout. "
              "Virulence ratings are a teaching composite, not a validated index.",
}
