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
    "classification": "EDUCATIONAL USE - A TEACHING COMPOSITE, NOT A VALIDATED INDEX",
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
        ("FIRMICUTES MOB",
         "Enterococcus, Streptococcus, Parvimonas, Filifactor, Dialister."),
        ("BACTEROIDETES SYNDICATE",
         "Porphyromonas, Prevotella, Tannerella. Black-pigmented."),
        ("FUSOBACTERIUM FAMILY",
         "Fusobacterium. One suspect - and it runs the whole biofilm."),
        ("SPIROCHAETE CARTEL",
         "Treponema. Motile, corkscrew-shaped, nearly invisible to culture."),
        ("ACTINOBACTERIA CREW",
         "Actinomyces, Cutibacterium. Slow and filamentous."),
    ],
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
        charges="Apical actinomycosis - lesions that will not heal after technically sound treatment.",
        weapons="Forms cohesive colonies that survive out in the periapical tissue. No mechanism characterised.",
        apprehension="Surgery. Irrigants cannot reach it - but it is rare.",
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
        charges="Turns up in acute abscesses - but only when present in high numbers, not merely present.",
        weapons="Mechanism uncharacterised. It earns its place on prevalence and apical position alone.",
        apprehension="Hypochlorite. Commoner still in teeth that do not hurt.",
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
        charges="Primary and persistent infection. Invisible to forty years of culture-based surveys.",
        weapons="Shrugs off oxidative stress that kills its neighbours, and reshapes the community around it.",
        apprehension="No special resistance - routine debridement does it.",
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
        charges="Outlasting you. The top survivor after preparation, and again after the dressing comes out.",
        weapons="Chemical survival, not toxins. Being facultative, irrigant and calcium hydroxide trouble it least.",
        apprehension="Irrigant time, volume and activation - not a redressing.",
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
        charges="Pain, tenderness to percussion and swelling - the strongest symptom record in this file.",
        weapons="No characterised mechanism. Convicted on epidemiology: high prevalence, high load, real symptoms.",
        apprehension="Routine disinfection - but expect a symptomatic course.",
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
        charges="Being everywhere and going unnoticed. Culture-based surveys missed it entirely for decades.",
        weapons="Never works alone - always alongside Treponema, Porphyromonas and Fusobacterium.",
        apprehension="No known resistance. Just as common in painless teeth.",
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
        charges="Acute apical abscess - significantly more frequent there once the load gets high.",
        weapons="Dentilisin protease, Msp pore-forming sheath protein, and flagella that drive it through tissue.",
        apprehension="Easily killed - the hard part is reaching the tubules.",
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
        charges="Persistent infection. Roughly seven times likelier in a treated canal than an untreated one.",
        weapons="Ace adhesin in 100% of failure isolates, gelatinase in 75%. Invades tubules to 400 microns.",
        apprehension="CORRECTION: killed at pH 11.5 - the usual claim is backwards.",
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
        charges="Purulent exudate, and far higher numbers in acute abscesses. P. gingivalis takes the blame.",
        weapons="LPS-driven cytokine activation, capsule and proteinases. Causes pus in mixed infection.",
        apprehension="Hypochlorite. Culture sees 5%, molecular methods 59-79%.",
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
        charges="Running the biofilm. It bridges early and late colonisers, and survives prep in 40% of cases.",
        weapons="FadA adhesin invades host cells. Fap2 lectin coaggregates with almost every oral species.",
        apprehension="Not tough alone - breaking up its community is the job.",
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
         "Same samples, three methods, three different rates. Always ask how a number was produced."),
        ("THE FAMOUS ONE IS OVERSTATED",
         "It is killed at pH 11.5, and sequencing puts Streptococcus and Fusobacterium above it. (PMIDs 11985673, 29306533)"),
        ("SOME OF THEM SURVIVE YOU",
         "Streptococcus persisted in 47% of canals after preparation and 47% after calcium hydroxide. (PMID 20003934)"),
    ],
    "associates": "Olsenella uli (74% of chronic lesions), Pseudoramibacter alactolyticus, Tannerella forsythia - and Candida albicans, in only 8.2%.",
    "cta": "SAVE THIS FILE  /  SHARE WITH YOUR TEAM",
    "credit": "PubMed-indexed primary literature. PMIDs on every slide.",
}
