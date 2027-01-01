// What stands on the tables of the showroom. A name can have a version behind it, as in "korg-microkorg:Gold", or ":*" for all versions.
// With " | " you choose where the other side of the table starts; otherwise a long row is halved by itself.
// [title, line below it, devices in the order they stand]; the tables are in the order you walk past them
export const TABLES = [
  ['Roland originals', 'The classics of the early eighties', 'roland-tb-303 roland-tr-606 roland-tr-808 roland-tr-909 roland-sh-101 | roland-jupiter-8 roland-juno-60 roland-juno-106'],
  ['Moog', 'Semi-modulars and theremins', 'moog-matriarch moog-mother-32 moog-dfam moog-subharmonicon moog-theremini moog-etherwave-theremin'],
  ['Korg Volca', 'The whole family', 'korg-volca-keys korg-volca-bass korg-volca-beats korg-volca-sample korg-volca-fm korg-volca-kick korg-volca-mix korg-volca-drum korg-volca-nubass korg-volca-modular korg-volca-sample2 korg-volca-fm2'],
  ['Original and remake', 'Side by side, at true scale', 'roland-tb-303 behringer-td-3 roland-tr-606 behringer-rd-6 roland-sh-101 behringer-ms-1-mkii | moog-dfam behringer-edge moog-subharmonicon behringer-spice korg-ms20-mini behringer-k-2 moog-mother-32 behringer-crave'],
  ['microKORG', 'Every model and every colour', 'korg-microkorg:* korg-microkorg-s korg-microkorg-xl:* korg-microkorg-xl-plus:* korg-microkorg2:*'],
  ['Korg Electribe', 'From 1999 to now', 'korg-electribe-ea-1 korg-electribe-er-1 korg-electribe-es-1 korg-electribe-em-1 korg-electribe-emx-1 korg-electribe-esx-1 korg-electribe-2 korg-electribe-sampler'],
  ['Roland Boutique and AIRA', 'Old sounds in small boxes', 'roland-tr-08 roland-tr-09 roland-tr-06 roland-jx-08 roland-jd-08 roland-aira-s-1 roland-aira-t-8 roland-aira-j-6'],
  ['Teenage Engineering', 'OP series and Pocket Operators', 'te-op-1-field te-op-z te-po-12-rhythm te-po-14-sub te-po-32-tonic te-po-33-ko'],
  ['Korg MS and logue', 'Analogue, then and now', 'korg-ms10 korg-ms20-fs korg-minilogue korg-minilogue-xd korg-monologue korg-drumlogue'],
  ['Elektron', 'Boxes from Gothenburg', 'elektron-digitakt elektron-digitakt-ii elektron-digitone elektron-digitone-ii elektron-syntakt elektron-model-cycles'],
  ['Behringer Mini and Micro', 'Big names, tiny keys', 'behringer-pro-vs-mini behringer-jt-mini behringer-ub-xa-mini behringer-d-mini behringer-cz-1-mini behringer-aks-mini behringer-phara-o-mini behringer-jt-4000-micro behringer-jt-4000m-micro behringer-ub-1-micro'],
  ['Behringer classics', 'Remakes for the desk or the rack', 'behringer-model-d behringer-pro-1 behringer-cat behringer-jt-2 behringer-wasp-deluxe behringer-pro-800 behringer-neutron behringer-proton'],
  ['Drum machines', 'Full size', 'behringer-rd-8-mkii behringer-rd-9 behringer-lm-drum roland-tr-8s arturia-drumbrute-impact erica-perkons-hd-01'],
  ['Arturia', 'Freaks, Brutes and keys', 'arturia-polybrute-6 arturia-microfreak arturia-minifreak arturia-minibrute-2s arturia-keystep-pro arturia-beatstep-pro'],
];
/** the years of the timeline, in groups with a name; each group has tables of its own */
export const ERAS = [[1970, 1989, 'The analogue years'], [1990, 2009, 'Grooveboxes'], [2010, 2014, 'Analogue returns'], [2015, 2018, 'Small and affordable'], [2019, 2021, 'Remakes everywhere'], [2022, 2099, 'Now']];
