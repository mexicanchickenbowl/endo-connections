"""Builds SCRIPTS.md from content/videos.json plus the notes below (what each beat is for, sources, wording to vet).
   usage: python3 tools/scripts_md.py        (run from the myth-videos directory)"""
import json, os
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
d = json.load(open(f'{root}/content/videos.json'))

INTRO = """# Root Canal Myths — scripts and the argument behind each

Five stand-alone, patient-facing explainers (vertical 1080×1920, about 64–73 s each). This file holds the narration
exactly as recorded, what each beat is there to do, and the sources shown on screen.

Narration: ElevenLabs "Jack – Warm, Grounded Conversational Host" (model `eleven_v4`), played at its natural speed.

## The persuasion rules all five follow

1. **Fact first, myth flagged, fact last.** A myth repeated as a headline gets remembered as true. Each video opens on
   the true statement, labels the myth when it appears ("the joke:", "the claim:"), and ends with the fact large on
   screen and the myth small and struck through.
2. **Replace the story, don't just delete it.** People keep a wrong explanation until they are handed a better one.
   Every video supplies the missing cause: where the pain really comes from, where the "toxic tooth" claim came from,
   why a toothache can stop on its own, why a pill can't reach a dead tooth.
3. **Concede what is true.** "Will it be sore afterward? Often." "For many infections, that's right." "Implants are a
   great option when a tooth can't be saved." A two-sided message is more believable than a one-sided one, and it is
   also simply more accurate.
4. **Validate before correcting.** "It's natural to think…", "It sounds reasonable…", "It's tempting…". Telling someone
   they were foolish makes them defend the belief; telling them the belief was reasonable lets them drop it.
5. **One picture per video.** The firefighter blamed for the fire. A hundred-year-old claim. A decision you can't undo.
   A smoke alarm that goes quiet. A medicine with no road in. The analogy carries the logic for viewers who will not
   remember a statistic.
6. **Numbers as people, not percentages.** "8 in 10", "97 out of 100", "about half of adults" — one or two per video,
   each drawn as a row of figures or teeth, each with its source on screen.
7. **Fear needs an exit, and the viewer keeps control.** A risk with no next step produces avoidance, which is the
   opposite of the goal. Every risk is followed by something doable: an X-ray can spot it; ask one question; "if you
   feel anything, say so".
8. **The ask is short and specific.** "Can this tooth be saved?" "What about the tooth?" "If a bad toothache suddenly
   disappears, get it checked anyway." The viewer stays in charge of the decision.
9. **A last line built to be repeated.** Each takeaway is a two-part contrast: "doesn't cause the pain — ends it",
   "pull later — can't put back".
10. **Colour carries meaning.** Red pen is the myth or the problem. Blue pen is the fix and the evidence. The yellow
    highlighter only ever touches true statements — the opening fact, the key finding, the takeaway — never the myth.

Each myth is also a different *kind* of disagreement, so each gets a different kind of argument: #1 is about cause
(what actually hurts), #2 about evidence (was it ever shown), #3 about a choice and its consequences, #4 about what a
sign means (is "no pain" proof of health), #5 about mechanism (how the medicine gets there).

## What changed in the second edit

- **Shorter.** Each script lost its weakest sentence or two (155–170 words now), so nothing has to be sped up and the
  last line of each video is the one worth remembering.
- **#1** opens the myth as the joke people actually repeat ("I'd rather have a root canal") and asks the viewer to work
  out the answer ("think about when people get one"). "You're numb / no worse than a filling" became a promise the
  patient can enforce: numbed first, say so if you feel anything, more can be added. "Endodontist" is explained.
- **#2** no longer lists heart disease, arthritis and cancer. Naming them repeats the link the video is trying to
  break. The closing line after the question was cut so the question is the last thing heard.
- **#3** says "they last about as long" instead of "survival is about the same", and gets to the replacement in one
  sentence.
- **#4** keeps to what the prevalence review measured ("in studies worldwide … had"), drops "often with no symptoms"
  from that sentence, and adds the everyday version of the takeaway: don't skip check-ups because nothing hurts.
- **#5** gives the guideline's reason ("little benefit, and real risks"), puts the urgency where it belongs (fever or
  facial swelling "needs care right away"), drops the resistance aside, and ends on the one question.
"""

V = {
 'v1': dict(
  why="The toothache that leads to treatment is some of the worst pain people feel, and it gets filed in memory under the procedure that happened the same week. The joke (\"I'd rather have a root canal\") keeps the reputation going.",
  arg="Don't argue that root canals feel nice. Move the blame: the pain has a cause, the cause is the inflamed nerve, and the treatment is what removes it.",
  moves={'hook':"Truth-first hook with a small puzzle (how can the worst part come *before* the appointment?). The myth is not stated yet.",
   'myth':"The myth arrives as the joke everyone has heard, which is how it actually travels. Then a question instead of a correction: \"think about when people get one.\" The viewer takes the first step of the reasoning themselves.",
   'already':"The answer, in three words, with a held beat after it. A conclusion people reach themselves sticks better than one they are handed.",
   'cause':"The replacement explanation: a swollen nerve inside walls that can't stretch. Drawn as the diagram a clinician would sketch chairside.",
   'analogy':"What the treatment does, then the one picture: blaming the firefighter for the fire. Nothing follows it, so the picture is what stays.",
   'stat':"Evidence as people: about 8 in 10 in pain before, about 1 in 10 a week after. Source on screen.",
   'during':"Answers the next objection (\"fine, but what about during?\") with a promise of control rather than a promise of comfort: numbed first, speak up, more can be added. A promise the viewer can enforce is easier to believe than \"it won't hurt\".",
   'honest':"Volunteers the downside. Admitting a few sore days is what makes \"it ends the pain\" believable.",
   'truth':"The takeaway as a two-part contrast, followed by a held pause.",
   'cta':"Speaks to the person in pain tonight; one concrete step, and the one unfamiliar word (endodontist) is explained."},
  src=["Pak JG, White SN. Pain prevalence and severity before, during, and after root canal treatment: a systematic review. *J Endod.* 2011;37(4):429–38. [doi:10.1016/j.joen.2010.12.016](https://doi.org/10.1016/j.joen.2010.12.016)",
       "American Association of Endodontists, patient information on root canal myths. [aae.org](https://www.aae.org/patients/root-canal-treatment/myths-root-canals/)"]),
 'v2': dict(
  why="It comes with a mechanism that sounds right (hidden bacteria) and a named researcher. Online it is usually presented as suppressed knowledge.",
  arg="\"Experts say it's false\" loses to a good story, so tell the better story: who claimed it, when, that it was re-tested and failed, and that the one true part of it (infections can spread) is the reason to treat the tooth.",
  moves={'hook':"Dates the claim before describing it. \"Older than penicillin\" makes it old news, and it is called a *claim* from the first second.",
   'plausible':"Validation: it does sound reasonable. The claim is stated once, in general terms, and drawn in red as a claim. No diseases are named, because naming them repeats the association.",
   'origin':"The origin story, with a name and a date. \"Countless teeth were pulled\" shows the myth has a cost of its own.",
   'retest':"Not authority but method: others repeated the work with better methods and it didn't hold up. Science correcting itself is more persuasive than science pulling rank.",
   'verdict':"The verdict, worded as carefully as the source words it. Highlighted on screen, like the takeaway.",
   'real':"Concede and turn: yes, a tooth infection left alone can spread — which is the argument *for* treatment.",
   'truth':"Two-part contrast that swaps the villain.",
   'cta':"Inoculation. The viewer leaves with a question that works on the next version of the claim too, and it is the last thing heard."},
  src=["American Association of Endodontists. Root Canal Safety fact sheet. [aae.org (PDF)](https://www.aae.org/specialty/wp-content/uploads/sites/2/2023/10/RootCanalSafety_FactSheet_2026_final.pdf)",
       "American Association of Endodontists. The focal infection theory. [aae.org](https://www.aae.org/specialty/the-focal-infection-theory/)"]),
 'v3': dict(
  why="It isn't really a false belief. Extraction is one visit, the pain goes, and it usually costs less that day. The mistake is in the time frame.",
  arg="This is a choice, so argue consequences, not facts. Grant every advantage of extraction, then widen the time frame, then show the asymmetry: one option keeps the other open and the other doesn't.",
  moves={'hook':"Reframes extraction from \"the simple option\" to \"the one you can't undo\". People weigh a permanent loss more heavily than an equal gain.",
   'tempting':"States the case for pulling the tooth honestly. \"That day\" quietly sets up the time-frame argument.",
   'gap':"What happens next, in three concrete pictures: neighbours drift, bone shrinks, chewing can get harder.",
   'replace':"The second bill, in one sentence. Three parallel items: more procedures, more months, usually more money.",
   'stat':"Proof the alternative works, with a sample size that is itself the argument: 1.4 million teeth, 97 in 100 still there at eight years.",
   'compare':"Fairness to implants: a great option when a tooth can't be saved, and they last about as long. The one difference is labelled as one study and drawn in neutral ink, not red.",
   'truth':"The asymmetry as a mirrored sentence. This is the line the video exists to deliver.",
   'cta':"One question that fits any tooth, including the ones that can't be saved."},
  src=["Salehrabi R, Rotstein I. Endodontic treatment outcomes in a large patient population in the USA: an epidemiological study. *J Endod.* 2004;30(12):846–50. [doi:10.1097/01.don.0000145031.04236.ca](https://doi.org/10.1097/01.don.0000145031.04236.ca)",
       "Doyle SL, Hodges JS, Pesun IJ, Law AS, Bowles WR. Retrospective cross sectional comparison of initial nonsurgical endodontic treatment and single-tooth implants. *J Endod.* 2006;32(9):822–7. [doi:10.1016/j.joen.2006.06.002](https://doi.org/10.1016/j.joen.2006.06.002)",
       "Iqbal MK, Kim S. For teeth requiring endodontic treatment, what are the differences in outcomes of restored endodontically treated teeth compared to implant-supported restorations? *Int J Oral Maxillofac Implants.* 2007;22 Suppl:96–116. PMID 18437793"]),
 'v4': dict(
  why="Pain is the only signal most people have, so its absence reads as recovery. A toothache that stops by itself feels like the body winning.",
  arg="The truth is counter-intuitive, so start with a case where the viewer already agrees: a smoke alarm that goes quiet mid-fire. Then show that a tooth's nerve is the alarm.",
  moves={'hook':"The whole argument in six seconds, with no teeth in it. The viewer agrees with the logic before knowing what it will be applied to.",
   'myth':"Applies it to the tooth and validates the natural reading: of course it feels like healing.",
   'dies':"Mechanism mapped onto the analogy (nerve = alarm), ending on two short matched sentences.",
   'silent':"The quiet consequence, and a number for how often it is quiet: about 4 in 10.",
   'common':"About half of adults. Makes it normal rather than shameful, and makes it relevant to the viewer. \"In studies\" and the past tense keep it to what was measured.",
   'xray':"The exit: this can be found before it flares. Fear without a way out makes people look away.",
   'truth':"A carefully limited claim (\"doesn't *always*\") and a callback that closes the loop opened in the first line.",
   'cta':"An if–then plan tied to the exact moment the myth does its damage, then the same idea for everyone else: nothing hurting is not a reason to skip a check-up."},
  src=["Michaelson PL, Holland GR. Is pulpitis painful? *Int Endod J.* 2002;35(10):829–32. [doi:10.1046/j.1365-2591.2002.00579.x](https://doi.org/10.1046/j.1365-2591.2002.00579.x)",
       "Tibúrcio-Machado CS, et al. The global prevalence of apical periodontitis: a systematic review and meta-analysis. *Int Endod J.* 2021;54(5):712–35. [doi:10.1111/iej.13467](https://doi.org/10.1111/iej.13467)"]),
 'v5': dict(
  why="Infection → antibiotic → cured is correct for most infections people have had. And antibiotics often do calm a dental flare-up for a while, which looks like proof.",
  arg="Agree with the general rule, then show why a tooth is the exception using one mechanism (no blood supply, no road in). Say plainly when antibiotics *do* matter, so the message can't be heard as \"never take them\".",
  moves={'hook':"A surprising mechanism stated flatly, then an open loop: \"Here's why.\"",
   'logic':"Agreement first. The viewer's reasoning is sound; it just doesn't apply here.",
   'blood':"The mechanism, and the one picture: the medicine has no road in.",
   'return':"Explains the viewer's own experience — it got better, then came back — so that experience stops counting as evidence for the myth.",
   'ada':"Authority with its reason attached: little benefit, and real risks.",
   'fix':"The positive alternative, said as a mechanism: physically removing the bacteria.",
   'when':"The safety-critical concession: fever or facial swelling needs care right away. \"Alongside treatment, not instead of it.\"",
   'truth':"Two parallel sentences; the second is the takeaway.",
   'cta':"One question for the appointment, and nothing after it."},
  src=["Lockhart PB, et al. Evidence-based clinical practice guideline on antibiotic use for the urgent management of pulpal- and periapical-related dental pain and intraoral swelling: a report from the American Dental Association. *J Am Dent Assoc.* 2019;150(11):906–21. [doi:10.1016/j.adaj.2019.08.020](https://doi.org/10.1016/j.adaj.2019.08.020)",
       "American Association of Endodontists. Guidance on the use of systemic antibiotics in endodontics. [aae.org (PDF)](https://www.aae.org/specialty/wp-content/uploads/sites/2/2017/06/aae_systemic-antibiotics.pdf)"]),
}

OUTRO = """## Wording to check before publishing

These lines rest on general clinical knowledge or patient-information wording rather than on a paper quoted on screen.
They are worth a read by the clinician whose name goes on the videos.

- #1 "You're numbed first. If you feel anything, say so — your dentist can add more" describes usual practice; it is not a study finding. Pak & White do report that supplemental anesthetic injections were often needed.
- #1 "usually mild, and usually handled by over-the-counter pain relievers" follows AAE patient information (which says over-the-counter *or prescription* medication). The chart on that page is Pak & White's mean pain severity on a 100-point scale: 54 before, 24 at one day, 5 at one week.
- #1 "an endodontist — a root canal specialist" is a plain-language gloss.
- #2 "older than penicillin" and the on-screen "early 1920s / 1928" dates (Price's work vs. Fleming's discovery) come from secondary sources, not a primary one.
- #2 "By the 1950s, the theory had been largely abandoned" is the cautious end of the range; the AAE and other secondary sources date the criticism to the 1930s and the decline to the 1940s.
- #2 the drawing of the bone lesion fading after treatment is a simplification of healing that takes months.
- #3 "usually cheaper that day" and "usually more money" are general statements; costs vary by country and insurance.
- #3 "They last about as long" rests on Iqbal & Kim's review (no significant difference in survival).
- #3 the bars "about 4 in 100" vs "about 18 in 100" are Doyle et al.'s "survival with intervention" figures (3.6% vs 17.9%), from one retrospective study at one university.
- #4 "about 4 in 10 teeth like this" is Michaelson & Holland's figure for teeth with periapical radiolucencies and no response to vitality tests that gave no history of spontaneous or prolonged pain; the sample was maxillary anterior teeth at one university.
- #4 "about half of adults" is the pooled figure in Tibúrcio-Machado et al. (52%); in general-population samples alone it was 40%, and the authors rate the underlying studies as highly heterogeneous.
- #4 "a dentist can usually spot it on an X-ray" is a general statement; early lesions can be missed on periapical films.
- #4 "don't skip check-ups just because nothing hurts" is general advice.
- #5 "little benefit, and real risks" paraphrases the guideline's "negligible benefits and potentially large harms".
- #5 "That needs care right away" (fever, facial swelling) is general safety advice; the guideline itself recommends antibiotics when there is systemic involvement.
- #5 "the medicine has no road in" is an analogy for the loss of pulpal blood supply.

According to PubMed, the journal details and the figures quoted from the papers above match the indexed records; the DOI links go to the original articles.
"""

out = [INTRO]
for v in d['videos']:
    x = V[v['id']]
    out.append(f"\n---\n\n## {v['num']} · “{v['myth']}”\n")
    out.append(f"**Takeaway:** {v['fact']}\n")
    out.append(f"**Why the myth feels true:** {x['why']}\n")
    out.append(f"**The argument:** {x['arg']}\n")
    out.append("| Narration | What the beat is doing |\n|---|---|")
    for s in v['scenes']:
        out.append(f"| {s['text']} | {x['moves'][s['id']]} |")
    out.append("\n**Sources**\n")
    out += [f"- {s}" for s in x['src']]
out.append("\n---\n\n" + OUTRO)
open(f'{root}/SCRIPTS.md', 'w').write('\n'.join(out) + '\n')
print('ok', sum(len(v['scenes']) for v in d['videos']), 'beats')
