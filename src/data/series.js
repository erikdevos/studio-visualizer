// Which series a device belongs to, for the headings and filters of the gear list.
const IDS = {
  'Behringer Producer desktop': 'crave edge grind spice td-3 td-3-mo rd-6',
  'Behringer Eurorack format': 'model-d pro-1 pro-800 k-2 neutron proton toro cat jt-2 wasp-deluxe',
  'Behringer full-size drum machines': 'rd-8 rd-8-mkii rd-9 lm-drum',
  'Behringer Micro': 'jt-4000-micro jt-4000m-micro ub-1-micro',
  'Behringer large synths': 'poly-d deepmind-12 deepmind-12d 2600 ms-1-mkii',
  'Behringer controllers': 'swing bcr32',
};
const BY_ID = new Map(Object.entries(IDS).flatMap(([s, l]) => l.split(' ').map((id) => [`behringer-${id}`, s])));
const FAMILY = {
  'Behringer|Mini': 'Behringer Mini', 'Behringer|Behringer compact pedal': 'Behringer pedals', 'Zoom|Zoom MultiStomp pedal': 'Zoom MultiStomp', 'Behringer|XENYX': 'Behringer XENYX mixers',
  'Korg|Volca': 'Korg Volca', 'Korg|logue': 'Korg logue', 'Korg|Nu:Tekt': 'Korg Nu:Tekt', 'Korg|MS': 'Korg MS', 'Korg|Monotron': 'Korg Monotron', 'Korg|Monotribe': 'Korg Monotron', 'Korg|Kaoss': 'Korg Kaoss', 'Korg|SQ': 'Korg SQ sequencers', 'Korg|microKORG': 'Korg microKORG', 'Korg|Electribe': 'Korg Electribe',
  'Korg|opsix': 'Korg digital synths', 'Korg|wavestate': 'Korg digital synths', 'Korg|modwave': 'Korg digital synths',
  'Roland|Boutique': 'Roland Boutique', 'Roland|AIRA Compact': 'Roland AIRA Compact', 'Roland|Juno': 'Roland vintage', 'Roland|Jupiter': 'Roland vintage', 'Roland|TB': 'Roland vintage', 'Roland|SH': 'Roland vintage', 'Roland|Vintage TR': 'Roland vintage', 'Moog|Semi-modular': 'Moog semi-modular', 'Moog|Theremin': 'Moog theremins', 'Arturia|Step': 'Arturia Step controllers', 'Arturia|Brute': 'Arturia Brute', 'Arturia|Freak': 'Arturia Freak', 'Novation|Circuit': 'Novation Circuit', 'Teenage Engineering|Pocket Operator': 'Pocket Operators',
};
export const seriesOf = (info) => BY_ID.get(info.id) || FAMILY[`${info.brand}|${info.family}`] || (['Korg', 'Roland', 'Novation', 'Behringer'].includes(info.brand) ? `Other ${info.brand}` : info.brand);
