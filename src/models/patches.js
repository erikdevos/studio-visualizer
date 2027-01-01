// Which sockets are patched on each semi-modular synth: [from, to], by the label of the socket ("name#2" = the second
// one with that name) or by its number in drawing order. Outputs go to inputs where the panel names them.
export const PATCHES = {
  'behringer-crave': [['LFO TRI', 'VCF CUTOFF'], ['ENV', 'OSC FM'], ['NOISE', 'MIX 2'], ['LFO SQU', 'OSC MOD'], ['OSC SAW', 'MIX 1']],
  'behringer-edge': [['VCA EG', 'OSC 1 CV'], ['PITCH', 'VCF MOD'], ['OSC EG', 'NOISE LEVEL'], ['VELOCITY#2', 'VCF DECAY'], ['OSC 2', 'EXT AUDIO']],
  'behringer-grind': [['LFO TRI', 'OSC TIMBRE'], ['ENV', 'OSC MORPH'], ['NOISE', 'MIX 2'], ['OSC OUT 2', 'VCF IN'], ['ASSIGN', 'OSC HAR'], ['KB CV', 'VCF CUTOFF']],
  'behringer-spice': [['VCF EG', 'VCO 1 PWM'], ['SEQ 1', 'VCO 2'], ['VCO 2 SUB 1', 'CUTOFF'], ['SEQ 2', 'VCO 1 SUB'], ['VCA EG', 'VCO 2 PWM'], ['SEQ 1 CLK', 'RESET']],
  'behringer-neutron': [['LFO out', 'SHAPE 1 in'], ['S&H out', 'FREQ MOD in'], ['ENV 1 out', 'PW 2 in'], ['NOISE out', 'S&H IN in'], ['OSC 2 out', 'OD IN in'], ['OVERDRIVE out', 'DELAY IN in'], ['ENV 2 out', 'ATT 1 IN in'], ['ATT 1 out', 'DELAY TIME in']],
  'behringer-k-2': [[9, 3], ['PINK', 'IN'], [25, 1], [18, 'CLOCK'], ['CV OUT HZ/V', 4], [23, 'EG1 TRIG IN']],
  'behringer-model-d': [['LFO △', 'CUT CV'], ['FILT CONT', 'LFO CV']],
  'behringer-pro-1': [['LFO OUT', 'CUTOFF CV'], ['FILTER ENV', 'LFO CV']],
  'behringer-2600': [['LFO TRI', 'VCO2 ADSR'], ['VCO3 SINE', 'VCO1 ADSR'], ['S/H OUT', 'VCF KYBD CV'], ['NOISE OUT', 'RING A'], ['RING OUT', 'VCF RING MOD'], ['AR OUTPUT', 'VCA ADSR'], ['VP OUT 1', 'VCO3 ADSR'], ['VCO2 PULSE', 'MULT 1'], ['MULT 3', 'PREAMP IN']],
  'korg-ms20-mini': [[6, 3], ['PINK', 'IN'], [20, 'FREQ'], [14, 'CLOCK'], [11, 4], [18, 16], [7, 15]],
  'korg-ms10': [[5, 'CUTOFF FREQ'], [6, 'PWM'], [7, 'FREQ'], ['PINK', 'EXT SIGNAL IN']],
  'korg-volca-modular': [['565,96:1', '835,172:1'], ['443,172:2', '214,170:1'], ['571,172:2', '706,172:1'], ['214,170:5', '1062,175:0'], ['437,95:4', '571,172:0']],
  'moog-mother-32': [[2, 9], [6, 19], [13, 24], [22, 29], [11, 4]],
  'moog-dfam': [[0, 7], [10, 5], [14, 21], [8, 17]],
  'moog-subharmonicon': [[3, 12], [9, 22], [17, 26], [30, 15], [6, 1]],
  'moog-matriarch': [[2, 9], [6, 15], [12, 22], [19, 27], [25, 32]],
  'arturia-minibrute-2s': [[3, 18], [9, 28], [22, 35], [30, 45], [12, 40], [5, 15]],
};
PATCHES['korg-ms20-fs'] = PATCHES['korg-ms20-mini'];
