/* Generated from tools/decks/orgmap.json. Do not edit. */
export const ORGMAP = {
 "nodes": [
  {
   "id": "methane",
   "label": "Methane",
   "formula": "CH₄",
   "group": "alkane"
  },
  {
   "id": "ethane",
   "label": "Ethane",
   "formula": "CH₃–CH₃",
   "group": "alkane"
  },
  {
   "id": "propane",
   "label": "Propane",
   "formula": "CH₃CH₂CH₃",
   "group": "alkane"
  },
  {
   "id": "butane",
   "label": "n-Butane",
   "formula": "CH₃(CH₂)₂CH₃",
   "group": "alkane"
  },
  {
   "id": "hexane",
   "label": "n-Hexane",
   "formula": "CH₃(CH₂)₄CH₃",
   "group": "alkane"
  },
  {
   "id": "methylpentane",
   "label": "2-Methylpentane",
   "formula": "(CH₃)₂CHCH₂CH₂CH₃",
   "group": "alkane"
  },
  {
   "id": "chloromethane",
   "label": "Chloromethane",
   "formula": "CH₃Cl",
   "group": "halide"
  },
  {
   "id": "bromoethane",
   "label": "Bromoethane",
   "formula": "CH₃CH₂Br",
   "group": "halide"
  },
  {
   "id": "dibromoethane",
   "label": "1,2-Dibromoethane",
   "formula": "BrCH₂–CH₂Br",
   "group": "halide"
  },
  {
   "id": "bromopropane2",
   "label": "2-Bromopropane",
   "formula": "CH₃CHBrCH₃",
   "group": "halide"
  },
  {
   "id": "bromopropane1",
   "label": "1-Bromopropane",
   "formula": "CH₃CH₂CH₂Br",
   "group": "halide"
  },
  {
   "id": "methanol",
   "label": "Methanol",
   "formula": "CH₃OH",
   "group": "oxygen"
  },
  {
   "id": "methanal",
   "label": "Methanal",
   "formula": "HCHO",
   "group": "oxygen"
  },
  {
   "id": "ethanal",
   "label": "Ethanal",
   "formula": "CH₃CHO",
   "group": "oxygen"
  },
  {
   "id": "ethanol",
   "label": "Ethanol",
   "formula": "CH₃CH₂OH",
   "group": "oxygen"
  },
  {
   "id": "propan2ol",
   "label": "Propan-2-ol",
   "formula": "CH₃CH(OH)CH₃",
   "group": "oxygen"
  },
  {
   "id": "propanone",
   "label": "Propanone",
   "formula": "CH₃COCH₃",
   "group": "oxygen"
  },
  {
   "id": "ethanediol",
   "label": "Ethane-1,2-diol",
   "formula": "HOCH₂–CH₂OH",
   "group": "oxygen"
  },
  {
   "id": "sodiumacetate",
   "label": "Sodium ethanoate",
   "formula": "CH₃COONa",
   "group": "other"
  },
  {
   "id": "calciumcarbide",
   "label": "Calcium carbide",
   "formula": "CaC₂",
   "group": "other"
  },
  {
   "id": "ethene",
   "label": "Ethene",
   "formula": "CH₂=CH₂",
   "group": "alkene"
  },
  {
   "id": "propene",
   "label": "Propene",
   "formula": "CH₃CH=CH₂",
   "group": "alkene"
  },
  {
   "id": "ethyne",
   "label": "Ethyne",
   "formula": "HC≡CH",
   "group": "alkyne"
  },
  {
   "id": "propyne",
   "label": "Propyne",
   "formula": "CH₃C≡CH",
   "group": "alkyne"
  },
  {
   "id": "polythene",
   "label": "Polythene",
   "formula": "(–CH₂–CH₂–)ₙ",
   "group": "other"
  },
  {
   "id": "benzene",
   "label": "Benzene",
   "formula": "C₆H₆",
   "group": "arene"
  },
  {
   "id": "nitrobenzene",
   "label": "Nitrobenzene",
   "formula": "C₆H₅NO₂",
   "group": "arene"
  },
  {
   "id": "chlorobenzene",
   "label": "Chlorobenzene",
   "formula": "C₆H₅Cl",
   "group": "arene"
  },
  {
   "id": "benzenesulphonic",
   "label": "Benzenesulphonic acid",
   "formula": "C₆H₅SO₃H",
   "group": "arene"
  },
  {
   "id": "toluene",
   "label": "Toluene",
   "formula": "C₆H₅CH₃",
   "group": "arene"
  },
  {
   "id": "acetophenone",
   "label": "Acetophenone",
   "formula": "C₆H₅COCH₃",
   "group": "arene"
  },
  {
   "id": "cyclohexane",
   "label": "Cyclohexane",
   "formula": "C₆H₁₂",
   "group": "alkane"
  },
  {
   "id": "bhc",
   "label": "Benzene hexachloride (BHC)",
   "formula": "C₆H₆Cl₆",
   "group": "halide"
  },
  {
   "id": "sodiumbenzoate",
   "label": "Sodium benzoate",
   "formula": "C₆H₅COONa",
   "group": "other"
  },
  {
   "id": "phenol",
   "label": "Phenol",
   "formula": "C₆H₅OH",
   "group": "oxygen"
  }
 ],
 "edges": [
  {
   "from": "ethene",
   "to": "ethane",
   "reagent": "H₂, Ni / Pt / Pd",
   "name": "Hydrogenation",
   "note": "Pt, Pd work at room temp; Ni needs higher T and P (Sabatier–Senderens)."
  },
  {
   "from": "propene",
   "to": "propane",
   "reagent": "H₂, Ni / Pt / Pd",
   "name": "Hydrogenation",
   "note": "Adds H₂ across C=C."
  },
  {
   "from": "ethyne",
   "to": "ethane",
   "reagent": "H₂ (excess), Ni / Pt / Pd",
   "name": "Hydrogenation",
   "note": "Two H₂ add; stops at ethene only with Lindlar catalyst."
  },
  {
   "from": "propyne",
   "to": "propane",
   "reagent": "H₂ (excess), Ni / Pt / Pd",
   "name": "Hydrogenation",
   "note": "Full reduction of the triple bond."
  },
  {
   "from": "chloromethane",
   "to": "methane",
   "reagent": "Zn, dil. HCl",
   "name": "Reduction of alkyl halide",
   "note": "H replaces the halogen (except fluorides)."
  },
  {
   "from": "bromoethane",
   "to": "ethane",
   "reagent": "Zn, dil. HCl",
   "name": "Reduction of alkyl halide",
   "note": "RX → RH."
  },
  {
   "from": "bromoethane",
   "to": "butane",
   "reagent": "Na, dry ether",
   "name": "Wurtz reaction",
   "note": "2 C₂H₅Br + 2Na → C₄H₁₀. Doubles the chain; can't give CH₄."
  },
  {
   "from": "sodiumacetate",
   "to": "methane",
   "reagent": "NaOH + CaO (soda lime), heat",
   "name": "Decarboxylation",
   "note": "Product has one C fewer; Na₂CO₃ also forms."
  },
  {
   "from": "sodiumacetate",
   "to": "ethane",
   "reagent": "Electrolysis of aqueous solution",
   "name": "Kolbe's electrolysis",
   "note": "Ethane + CO₂ at anode, H₂ at cathode."
  },
  {
   "from": "methane",
   "to": "chloromethane",
   "reagent": "Cl₂, hν (UV light)",
   "name": "Free-radical chlorination",
   "note": "Chain reaction; continues to CH₂Cl₂, CHCl₃, CCl₄."
  },
  {
   "from": "ethane",
   "to": "bromoethane",
   "reagent": "Br₂, hν",
   "name": "Free-radical bromination",
   "note": "Halogen reactivity F₂ > Cl₂ > Br₂ > I₂."
  },
  {
   "from": "methane",
   "to": "methanol",
   "reagent": "O₂, Cu, 523 K, 100 atm",
   "name": "Controlled oxidation",
   "note": "Catalytic partial oxidation."
  },
  {
   "from": "methane",
   "to": "methanal",
   "reagent": "O₂, Mo₂O₃, heat",
   "name": "Controlled oxidation",
   "note": "Stops at the aldehyde."
  },
  {
   "from": "hexane",
   "to": "methylpentane",
   "reagent": "Anhyd. AlCl₃ + HCl",
   "name": "Isomerisation",
   "note": "Also gives 3-methylpentane."
  },
  {
   "from": "hexane",
   "to": "benzene",
   "reagent": "Cr₂O₃ / V₂O₅ / Mo₂O₃ on Al₂O₃, 773 K, 10–20 atm",
   "name": "Aromatisation",
   "note": "Cyclisation + dehydrogenation (reforming)."
  },
  {
   "from": "bromoethane",
   "to": "ethene",
   "reagent": "Alcoholic KOH, heat",
   "name": "Dehydrohalogenation",
   "note": "β-elimination of HBr."
  },
  {
   "from": "bromopropane1",
   "to": "propene",
   "reagent": "Alcoholic KOH, heat",
   "name": "Dehydrohalogenation",
   "note": "β-elimination of HBr."
  },
  {
   "from": "bromopropane2",
   "to": "propene",
   "reagent": "Alcoholic KOH, heat",
   "name": "Dehydrohalogenation",
   "note": "β-elimination of HBr."
  },
  {
   "from": "ethanol",
   "to": "ethene",
   "reagent": "Conc. H₂SO₄, 443 K",
   "name": "Acidic dehydration",
   "note": "Loses H₂O (β-elimination)."
  },
  {
   "from": "propan2ol",
   "to": "propene",
   "reagent": "Conc. H₂SO₄, heat",
   "name": "Acidic dehydration",
   "note": "Loses H₂O."
  },
  {
   "from": "dibromoethane",
   "to": "ethene",
   "reagent": "Zn dust",
   "name": "Dehalogenation",
   "note": "Zn removes both Br from the vicinal dihalide."
  },
  {
   "from": "ethyne",
   "to": "ethene",
   "reagent": "H₂, Pd/C poisoned with S compounds or quinoline (Lindlar)",
   "name": "Partial reduction",
   "note": "Stops at the alkene; internal alkynes give cis-alkenes (Na/liq. NH₃ gives trans)."
  },
  {
   "from": "propyne",
   "to": "propene",
   "reagent": "H₂, Lindlar catalyst",
   "name": "Partial reduction",
   "note": "Stops at the alkene."
  },
  {
   "from": "ethene",
   "to": "dibromoethane",
   "reagent": "Br₂ in CCl₄",
   "name": "Halogen addition",
   "note": "Red-orange colour discharged: test for unsaturation."
  },
  {
   "from": "ethene",
   "to": "bromoethane",
   "reagent": "HBr",
   "name": "Electrophilic addition",
   "note": "Symmetric alkene: one product only."
  },
  {
   "from": "propene",
   "to": "bromopropane2",
   "reagent": "HBr",
   "name": "Markovnikov addition",
   "note": "H goes to CH₂; via the more stable 2° carbocation."
  },
  {
   "from": "propene",
   "to": "bromopropane1",
   "reagent": "HBr, organic peroxide",
   "name": "Anti-Markovnikov (Kharasch) addition",
   "note": "Free-radical path; works only with HBr."
  },
  {
   "from": "ethene",
   "to": "ethanol",
   "reagent": "H₂O, H⁺ (few drops conc. H₂SO₄)",
   "name": "Acid-catalysed hydration",
   "note": "Markovnikov for unsymmetric alkenes."
  },
  {
   "from": "propene",
   "to": "propan2ol",
   "reagent": "H₂O, H⁺",
   "name": "Acid-catalysed hydration",
   "note": "Markovnikov: OH on the middle carbon."
  },
  {
   "from": "ethene",
   "to": "ethanediol",
   "reagent": "Cold dil. alkaline KMnO₄ (Baeyer's reagent)",
   "name": "Hydroxylation",
   "note": "Pink colour fades: test for unsaturation."
  },
  {
   "from": "propene",
   "to": "ethanal",
   "reagent": "O₃, then Zn/H₂O",
   "name": "Ozonolysis",
   "note": "C=C split; the other fragment is methanal."
  },
  {
   "from": "propene",
   "to": "methanal",
   "reagent": "O₃, then Zn/H₂O",
   "name": "Ozonolysis",
   "note": "From the =CH₂ end; the other fragment is ethanal."
  },
  {
   "from": "ethene",
   "to": "polythene",
   "reagent": "High T and P, catalyst",
   "name": "Addition polymerisation",
   "note": "n CH₂=CH₂ → (–CH₂–CH₂–)ₙ."
  },
  {
   "from": "calciumcarbide",
   "to": "ethyne",
   "reagent": "H₂O",
   "name": "Hydrolysis",
   "note": "CaC₂ + 2H₂O → HC≡CH + Ca(OH)₂."
  },
  {
   "from": "dibromoethane",
   "to": "ethyne",
   "reagent": "Alcoholic KOH, then NaNH₂",
   "name": "Double dehydrohalogenation",
   "note": "Via vinyl bromide; NaNH₂ removes the second HBr."
  },
  {
   "from": "ethyne",
   "to": "ethanal",
   "reagent": "H₂O, Hg²⁺ / dil. H₂SO₄, 333 K",
   "name": "Hydration",
   "note": "Via unstable enol (vinyl alcohol) → tautomerises."
  },
  {
   "from": "propyne",
   "to": "propanone",
   "reagent": "H₂O, Hg²⁺ / dil. H₂SO₄, 333 K",
   "name": "Hydration",
   "note": "Markovnikov: gives a ketone, not an aldehyde."
  },
  {
   "from": "ethyne",
   "to": "benzene",
   "reagent": "Red-hot iron tube, 873 K",
   "name": "Cyclic polymerisation",
   "note": "3 HC≡CH → C₆H₆."
  },
  {
   "from": "sodiumbenzoate",
   "to": "benzene",
   "reagent": "NaOH + CaO (soda lime), heat",
   "name": "Decarboxylation",
   "note": "Aromatic acid salt loses CO₂."
  },
  {
   "from": "phenol",
   "to": "benzene",
   "reagent": "Zn dust, heat",
   "name": "Reduction",
   "note": "Zn removes the O."
  },
  {
   "from": "benzene",
   "to": "nitrobenzene",
   "reagent": "Conc. HNO₃ + conc. H₂SO₄, 323–333 K",
   "name": "Nitration",
   "note": "Electrophile NO₂⁺ (nitronium ion)."
  },
  {
   "from": "benzene",
   "to": "chlorobenzene",
   "reagent": "Cl₂, anhyd. FeCl₃ (dark, cold)",
   "name": "Halogenation",
   "note": "Electrophile Cl⁺; substitution keeps aromaticity."
  },
  {
   "from": "benzene",
   "to": "benzenesulphonic",
   "reagent": "Fuming H₂SO₄ (oleum)",
   "name": "Sulphonation",
   "note": "Electrophile SO₃."
  },
  {
   "from": "benzene",
   "to": "toluene",
   "reagent": "CH₃Cl, anhyd. AlCl₃",
   "name": "Friedel–Crafts alkylation",
   "note": "Electrophile CH₃⁺."
  },
  {
   "from": "benzene",
   "to": "acetophenone",
   "reagent": "CH₃COCl, anhyd. AlCl₃",
   "name": "Friedel–Crafts acylation",
   "note": "Electrophile CH₃CO⁺ (acylium ion)."
  },
  {
   "from": "benzene",
   "to": "cyclohexane",
   "reagent": "H₂, Ni, high T and P",
   "name": "Hydrogenation (addition)",
   "note": "Aromatic ring resists addition: harsh conditions needed."
  },
  {
   "from": "benzene",
   "to": "bhc",
   "reagent": "Cl₂, UV light",
   "name": "Addition",
   "note": "3 Cl₂ add → C₆H₆Cl₆ (gammaxane)."
  }
 ]
}
