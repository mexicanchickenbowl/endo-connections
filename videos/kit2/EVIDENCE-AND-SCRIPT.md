# Evidence and script standard

Short narrated cut-paper explainers (vertical, 40 to 60 s) for an endodontic resident's Instagram account.
Viewers: endodontic residents preparing for boards, plus general dentists and endodontists.
What has worked best on this account: two pieces of evidence that disagree, or a chairside decision most people make on habit,
settled by naming the actual studies. The payoff has to be visible and audible in the first 2 to 3 seconds.

All files for a video live in `videos/<slug>/`. Never edit another video's folder or the kits. Do not run git.
Do not use ElevenLabs, image generation or any paid generation tool.

## 1. evidence.json (researcher, then verifier)
Tools: PubMed connector (ToolSearch "PubMed": search_articles, get_article_metadata, get_full_text_article, find_related_articles, convert_article_ids),
WebSearch and WebFetch for guideline PDFs and publisher pages. Never put anything about the account owner in an outside request.

Standard:
- Start from the best available evidence: current guidelines and position statements, Cochrane and other systematic reviews with meta-analysis, RCTs, then landmark cohorts.
  Use lab or animal studies only when the question is mechanistic, and label them.
- Search for the newest work (2022 to 2026) and actively search for evidence that DISAGREES with the obvious answer. Check for corrections and retractions.
- Read the full text whenever it is in PMC or open access. Otherwise use the abstract and mark it.
- Every number needs a verbatim quote from the source with where it was found. Never use a number from memory. If you cannot find it in the source, leave it out.
- Record design, sample size, population, follow-up, effect with 95% CI, and certainty (GRADE or your plain reading).
- Aim for 4 to 7 strong sources and 6 to 12 usable claims. Quality over quantity.

```json
{
 "question": "the clinical question",
 "bottom_line": "2 sentences a careful specialist would sign",
 "tension": "what disagrees with what, and why a viewer would care",
 "claims": [{"id":"c1","text":"plain statement","number":"77%","quote":"verbatim text from the source","where":"Abstract | Results p.4 | Table 2",
   "source":"s1","population":"","caveat":"","level":"fulltext | abstract | secondary","verified":null,"verifier_note":""}],
 "sources": [{"id":"s1","short":"Ng 2008, Int Endod J","full":"authors. title. journal year;vol:pages","design":"","n":"","followup":"","pmid":"","doi":"","url":""}],
 "limits": ["what the evidence cannot tell us"],
 "do_not_say": ["tempting overclaims"]
}
```
Verifier: independently re-open every source and try to REFUTE each claim. Check the number, the denominator, the population, the comparator, the follow-up, the direction,
whether it is association or causation, whether the study is what the citation says it is, and whether a newer or better source changes the answer.
Set `verified` to true or false with a `verifier_note`. Fix or delete what fails. Add missing better evidence. Only `verified: true` claims may be used in the script.

## 2. script.json (writer, then editor)
Narration is spoken by a calm, warm, confident voice. Write for the ear.
- 105 to 145 spoken words in total, 7 to 10 beats. One idea per beat. A beat is 1 or 2 sentences, 8 to 22 words.
- Beat 1 is the clinical question or the surprising finding itself, stated plainly in under 10 words where possible. Beat 2 raises the stakes with the first hard fact.
- Then: what most people do or assume, what the best evidence found (name the study type and year in words: "a 2022 Cochrane review of 47 trials"), what cuts against it, what it means at the chair, and one honest limit.
- End on the clinical takeaway as a complete thought. No sign-off, no question to the audience, no "follow", no "save this", no "let me know".
- At most 3 numbers spoken in the whole video. Say what each number means. Round sensibly and only to what the source supports.
- Natural spoken rhythm: vary sentence length, use contractions, active verbs, concrete nouns. Read it aloud in your head; cut anything a person would not say.
- Banned: hype, rhetorical filler ("here's the thing", "but wait", "spoiler", "game changer", "it turns out", "the truth is"), "not X but Y" as a repeated device, em dashes, exclamation marks, emoji.
- Never say "decay" (say caries). Say "facial" not "buccal", "dentin" not "dentine". US spelling. Plain teaching voice, no first person, never call the author an endodontist.
- Do not open with "the guideline says"; lead with the clinical question or the finding.
- Association is not causation; lab data is labeled as lab data. Do not overstate.
- `say` is exactly what appears in the subtitles. `tts` is the same sentence respelled only where a speech engine would stumble
  (numbers as words, "C B C T", "sodium hypochlorite" for NaOCl, "E P T"). Same words in the same order wherever possible.

Visual plan: everything is layered cut paper in navy, blues, gold and cream, seen in a shallow 3D shadowbox with moving light and depth.
Each video needs ONE memorable hero object or paper metaphor that belongs to its topic and TRANSFORMS as the argument moves
(for example a balance that tips, a sinus floor that lifts away, a calendar shedding pages, two teeth racing to heal). Do not default to a plain tooth cross-section beside a list of labels.
Something meaningful should change on screen in every beat. On-screen text is tiny in quantity: a headline of 2 to 5 words and at most one number or label per beat.

```json
{
 "slug":"", "title":"", "cover_headline":"2 to 5 words", "cover_visual":"",
 "hero":"the one paper object or metaphor and how it transforms",
 "beats":[{"id":"b1","say":"","tts":"","headline":"2 to 5 words or null to keep the previous one","visual":"what moves, appears, transforms; be concrete about shapes and positions",
   "number":"77%|null","number_label":"short label|null","source":"Mergoni 2022, Cochrane|null","claims":["c1"]}],
 "ig_caption":"under 1900 characters, plain teaching voice, first line states the question or finding, then the reasoning, limits, then Refs with authors, journal and year, then 5 hashtags. No calls to action.",
 "check_before_posting":["anything abstract-only, contested or simplified"]
}
```
Editor: judge the script as a viewer who will swipe away in 2 seconds and as a specialist who will check every number. Rewrite whatever is flat, generic, wordy, overclaimed or hard to say aloud.
Confirm each beat against a `verified: true` claim. Count the words. Make the hero visual specific and buildable from simple paper shapes.
