# Literature & pilot results — verified directly (2026-12-11)

## Civil engineering (CE)

### CE-A pavement low-temperature grade (Astana) — PRIMARY
Verified open full text (opened, not just abstract):
- Teltayev & Kaganovich, PIARC 2011, "Bitumen and asphalt concrete requirements improvement for the climatic conditions of the Republic of Kazakhstan." Astana design min pavement temp: −29 °C (Superpave), −37 (Kovalyov), −37 (Teltayev). Table 2 SHRP: Astana Tmax 51.9, Tmin −36.4. Zoning map. Says KZ warming at ~2× global rate. https://proceedings-mexico2011.piarc.org/ressources/files/4/0377-en.pdf
- FHWA-RD-97-104 TechBrief, "LTPP Data Analysis: Improved Low Pavement Temperature Prediction." LTPP low-temp model. Calibration ranges: Tair −41.53 to 4.61 °C, Tpav −33.01 to 13.67, Lat 26.98–51.908°. SHRP est. up to 15 °C lower than measured at 25 mm depth (conservative); C-SHRP ~7 °C lower. https://www.fhwa.dot.gov/publications/research/infrastructure/pavements/ltpp/97104/97104.pdf
- Kontson, Lill, Ellmann, Aavik 2025, Baltic J Road Bridge Eng 20(1):94–113, "The impact of climate change on pavement temperatures and asphalt binder grade selection in Estonia…" Low-temp PG grades more affected by climate change. https://doi.org/10.7250/bjrbe.2025-20.655 (PDF: https://bjrbe-journals.rtu.lv/bjrbe/article/download/bjrbe.2025-20.655/685/1766)
- Sepaspour, Zebarjadian, Ehsani, Hajikarimi, Moghadas Nejad 2024, Infrastructures 9(7):109, "Global Warming and Its Effect on Binder Performance Grading in the USA." LTPP-based forecasts to 2060; low air temp rose in 33 states. https://www.mdpi.com/2412-3811/9/7/109
- Teltayev, Loprencipe, Bonin, Suppes, Tileu 2020, Magazine of Civil Engineering 100(8):10011, "Temperature and moisture in highways in different climatic regions." DOI 10.18720/MCE.100.11. Sensors since 2009 at Nur-Sultan–Burabai km 76+30; freezing depth 14 Jan 2015 = 174 cm at the Nur-Sultan section. https://iris.uniroma1.it/retrieve/e383532a-20e4-15e8-e053-a505fe0a3de9/Teltayev_Temperature-and-moisture_2021.pdf
- (freeze–thaw) Teltayev et al. 2019, Applied Sciences 9(3):458. BBR at −24/−30/−36 °C; freeze–thaw +20/−18 °C, 25/50 cycles. https://www.mdpi.com/2076-3417/9/3/458

PILOT RESULT (my own calc 2026-12-11, python; GHCN KZ000035188 TMIN flag-filtered + GSOD 35188099999 MIN; LAT 51.13; z=2.055):
- Mean annual minimum air temp ≈ −35 °C across all periods; abs min −43 to −44 °C.
- SHRP (Superpave) Tpav and LTPP Tpav at 98% reliability both ≈ −35 °C → **PG low grade −40** for every period tried (1961–1990, 1996–2025, 1991–2020 spliced, 1950–2005).
- Bootstrap (5000×): LTPP98 95% CI ≈ [−36.8, −33.8]; P(a PG−34 binder is cold enough) ≈ 0.01–0.05. SHRP98 95% CI wider, ≈ [−36.7, −32.3], P(PG−34 suffices) ≈ 0.18–0.35. → **The model choice (SHRP vs LTPP) and the sampling uncertainty can flip the −34/−40 boundary; the period (1960s vs 2020s) barely moves the mean.** This is the defensible finding and the honest null on "warming changed the grade."
- Overlap 1995–2005 GSOD−GHCN annual-minimum diff: mean −1.3 °C, range −3.8..+0.5 (GSOD sometimes colder); flagged as a data-comparability caveat.
- Misuse check: plugging the absolute-minimum air temp into LTPP gives Tpav −41 → PG−46 (shows why you must use the mean+SD of annual minima, not the record low).
- GHCN TMIN usable 1950–2005 (then sparse); GSOD usable 1995–2025 (MIN mostly "*"-flagged = derived from synoptic, possible warm bias for extremes). Both open, no registration.

### CE-B bridge SHM temperature–frequency (KW51) — verified, but crowded
- Wittenberg, Knoth, Gertheiss 2024 (arXiv:2406.01262), "Structural Health Monitoring with Functional Data: Two Case Studies." Uses KW51 (Leuven) + Eisern (Germany); function-on-function regression + profile monitoring; R package funcharts; "negative effects of temperature on natural frequencies." OPEN full text. https://arxiv.org/pdf/2406.01262
- Komarizadehasl, Lozano, Lozano-Galant, Turmo 2022, Sensors 22(15):5725, "Low-Cost Wireless Structural Health Monitoring of Bridges." Arduino-based LARA accelerometer (ND 51 µg/√Hz, 333 Hz), eigenfrequency analysis of a short-span footbridge vs commercial sensor. CC BY. OPEN. https://pmc.ncbi.nlm.nih.gov/articles/PMC9371212/ (DOI 10.3390/s22155725)
- Gentile & Pirrò 2024, J Phys Conf Ser 2647:042004, "One-year dynamic monitoring of a steel-concrete composite overpass." 22 MEMS accelerometers + 1 temperature sensor; all natural frequencies fall as temperature rises; R² 0.739 (B1), 0.906 (T2); PCA to remove temperature. OPEN. https://re.public.polimi.it/retrieve/4b0a40af-c776-41c8-a941-652b9d3677dc/Gentile_2024_J._Phys.__Conf._Ser._2647_042004.pdf
- Data: KW51 Zenodo 3745914 (CC BY-NC-SA; trackedmodes.mat 12.9 MB has 14 modes + env incl. deck & air temp). Only ~130 sub-zero deck-temp records (see 03). Zenodo shows many 2026 KW51 temperature-compensation deposits → niche crowded.
- Peeters & De Roeck 2001, EESD 30(2), "One-year monitoring of the Z24-Bridge: environmental effects versus damage events" — classic bilinear frequency–temperature (stiffening below 0 °C from asphalt). NOT opened in full (paywalled); cite as background only.

### CE-D normative frost depth under warming — partly verified
- Frauenfeld & Zhang 2011, Environ Res Lett 6(4):044024, "An observational 71-year history of seasonally frozen ground changes in the Eurasian high latitudes." Seasonal freeze depth −4.5 cm/decade, net −31.9 cm; decline after late 1960s. OA (journal PDF Cloudflare-blocked to curl; TAMU OAKTrust copy exists: https://hdl.handle.net/1969.1/183259 ; OpenAlex confirms is_oa). DOI 10.1088/1748-9326/6/4/044024.
- Stefan-type frost depth d = d0·√(freezing index) can be computed from GHCN TAVG KZ000035188 (complete 1881–2025) → verified feasible. Validate against Teltayev 2020 (174 cm, 14 Jan 2015).
- SP RK 5.01-102-2013 normative frost-depth formula: NOT verified (standard not openable here). Mark conditional.
- (Snow-depth control variable: Zhong, Zhang et al. 2016 Cryosphere Discuss. tc-2016-182 over Eurasia 1966–2012 — OA PDF opened; Central Asia snow depth mostly flat/declining.)

## Neuroscience (Neuro)

### N-A benzodiazepine (temazepam) vs aperiodic exponent in sleep EEG — PRIMARY
Data: Sleep-EDF Expanded ST (PhysioNet, ODC-By, open). Header of ST7011J0-PSG.edf read directly: EEG Fpz-Cz & Pz-Oz 100 Hz (1000 samples / 10-s record), EOG, EMG submental, Marker. 22 subjects, temazepam vs placebo nights, crossover. (See 03 for subject table / lights-off in ST-subjects.xls.)
Verified open full text:
- Lendner, Helfrich, … Knight, Lin 2020, eLife 9:e55092, "An electrophysiological marker of arousal level in humans." 30–45 Hz spectral slope separates wake/NREM/REM; propofol → steeper slope; more-negative slope indexes inhibition (Gao 2017 E/I model). OPEN. https://pmc.ncbi.nlm.nih.gov/articles/PMC7394547/
- Prevot et al. 2025, Biol Psychiatry Glob Open Sci 5(2):100435, "Electroencephalography Biomarkers of α5-GABA Positive Allosteric Modulators in Rodents." Diazepam reduced the aperiodic exponent by 15% (p=.026); FOOOF 1–70 Hz. OPEN. https://pmc.ncbi.nlm.nih.gov/articles/PMC11846935/
- (psilocybin + midazolam) 2026, Transl Psychiatry 16, DOI 10.1038/s41398-026-03894-x, "Electrophysiological effects of psilocybin co-administered with midazolam." Midazolam (15–30 min, peak) → increased beta power and decreased spectral exponent [flatter]; FOOOF 1–50 Hz; spectral exponent = negative of fit slope. NOTE: paper's wording on direction is partly ambiguous (one figure caption equates "increase" with "flatter"); treat the robust claim as "benzodiazepine shifts the aperiodic component + raises beta," and flag the sign convention as a validity issue. OPEN. https://pmc.ncbi.nlm.nih.gov/articles/PMC13004994/
- Sheheitli, Johnson, Vitek 2026, Commun Biol 9, "Why the aperiodic slope is not a simple proxy for excitation–inhibition balance." Slope depends on GABA-A/AMPA synaptic kinetics, not E/I ratio alone. OPEN. https://pmc.ncbi.nlm.nih.gov/articles/PMC13816314/
GAP: Europe PMC search found no study of benzodiazepine effects on the aperiodic exponent of *human sleep* EEG specifically (wake/anesthesia yes; rodent yes). Plausible, not proven-empty.
THREATS: 100 Hz sampling → trustworthy aperiodic fit only to ~40 Hz (can't reach the 30–45 Hz band cleanly; Lendner's exact band is at the edge). Spindle/beta peaks from the drug contaminate the fit → must use FOOOF/specparam with a peak model. n=22, mild-insomnia sample, 1994 analog recordings. Competing predictions (E/I model: steeper; benzodiazepine wake data: flatter) = the real scientific hook.

### N-B sleep deprivation vs aperiodic exponent (ds004902) — weak gap
Data: OpenNeuro ds004902 (CC0), 71 participants, NS vs SD, 61-ch 500 Hz (see 03). Already analyzed by:
- Xiang, Fan, Bai, Lv, Lei 2024, Sci Data 11, DOI 10.1038/s41597-024-03268-2 (descriptor). OPEN. https://pmc.ncbi.nlm.nih.gov/articles/PMC11043390/
- "Exploring the differences in neural oscillation mechanisms before and after sleep deprivation," Front Neurosci 2026, DOI 10.3389/fnins.2026.1910878 (theta variability, FOOOF-adjusted, n=28 PVT). OPEN. https://pmc.ncbi.nlm.nih.gov/articles/PMC13478122/
- "Altering Temporal Dynamics of Sleepiness and Mood During Sleep Deprivation: … Resting-State EEG Microstates," Brain Sci 2025 15(4):423, DOI 10.3390/brainsci15040423. OPEN.
- Bai, Hu, Jülich, Lei 2024, J Neurophysiol (Nov 1), aperiodic offset ↑ occipital, linked to reduced subjective alertness; subscription (abstract only).
→ Several teams already own the obvious aperiodic/SD analysis on this exact set. Use as fallback, not first choice.

### N-D Kazakhstan 2024 single-time-zone natural experiment — conditional
- Kazakhstan moved to a single UTC+5 zone on 1 March 2024 (ref meridian 75°E); western cities now far off solar time (Oral 51.4°E solar noon ≈13:34; Ust-Kamenogorsk 82.6°E ≈11:30).
- Ismoldayev et al. 2026, Clocks & Sleep 8(2):34, national sleep survey ~5,872 adults 18–69, POST-reform baseline only; no chronotype/solar measure; no microdata. OPEN. https://pmc.ncbi.nlm.nih.gov/articles/PMC13298374/ → leaves the solar-time/social-jetlag question open.
- No open dataset → needs own MCTQ survey, school permission, ethics/consent. High originality, low pre-application feasibility.
- N-C (seasonal effect on Sleep-EDF SC) REJECTED: age confounded with recording month (r≈0.59), no Dec/Jan.

## Cross-cutting notes
- All full texts above were opened (PDF or Europe PMC fullTextXML), except Peeters & De Roeck 2001 and Bai 2024 (abstract only) — not counted as "read in full."
- Europe PMC fullTextXML returned stubs (150 B) for Donoghue 2020 (PMC8106550) and Voytek 2015 (PMC4579381) → not used.
