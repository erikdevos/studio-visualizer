// Which sockets are patched on each semi-modular synth: [from, to], by the label of the socket ("name#2" = the second
// one with that name) or by its number in drawing order. Outputs go to inputs where the panel names them.
export const PATCHES = {
  'behringer-crave': [['LFO TRI', 'VCF CUTOFF'], ['ENV', 'OSC FM'], ['NOISE', 'MIX 2'], ['LFO SQU', 'OSC MOD'], ['OSC SAW', 'MIX 1']],
  'behringer-edge': [['VCA EG', 'OSC 1 CV'], ['PITCH', 'VCF MOD'], ['OSC EG', 'NOISE LEVEL'], ['VELOCITY#2', 'VCF DECAY'], ['OSC 2', 'EXT AUDIO']],
  'behringer-grind': [['LFO TRI', 'OSC TIMBRE'], ['ENV', 'OSC MORPH'], ['NOISE', 'MIX 2'], ['OSC OUT 2', 'VCF IN'], ['ASSIGN', 'OSC HAR'], ['KB CV', 'VCF CUTOFF']],
  'behringer-spice': [['VCF EG', 'VCO 1 PWM'], ['SEQ 1', 'VCO 2'], ['VCO 2 SUB 1', 'CUTOFF'], ['SEQ 2', 'VCO 1 SUB'], ['VCA EG', 'VCO 2 PWM'], ['SEQ 1 CLK', 'RESET']],
  'behringer-neutron': [['LFO out', 'SHAPE 1 in'], ['S&H out', 'FREQ MOD in'], ['ENV 1 out', 'PW 2 in'], ['NOISE out', 'S&H IN in'], ['OSC 2 out', 'OD IN in'], ['OVERDRIVE out', 'DELAY IN in'], ['ENV 2 out', 'ATT 1 IN in'], ['ATT 1 out', 'DELAY TIME in']],
  'behringer-proton': [['LFO 1 UNI out', 'SHAPE 1 in'], ['ADSR 1 out', 'PW2 in'], ['WF out', 'VCF 2 IN in'], ['OSC 2 out', 'WF IN in'], ['LFO 2 BI out', 'VCF 1 FREQ in'], ['ASR 1 out', 'WF FOLDS in'], ['MULT 1 out', 'LFO 1 RATE in'], ['ASR 2 out', 'MULT IN in']],
  'behringer-cat': [['ADSR', 'VCO2 CV'], ['AR', 'VCF Fc']],
  'behringer-k-2': [[9, 3], ['PINK', 'IN'], [25, 1], [18, 'CLOCK'], ['CV OUT HZ/V', 4], [23, 'EG1 TRIG IN']],
  'behringer-model-d': [['LFO △', 'CUT CV'], ['FILT CONT', 'LFO CV']],
  'behringer-pro-1': [['LFO OUT', 'CUTOFF CV'], ['FILTER ENV', 'LFO CV']],
  'behringer-2600': [['LFO TRI', 'VCO2 ADSR'], ['VCO3 SINE', 'VCO1 ADSR'], ['S/H OUT', 'VCF KYBD CV'], ['NOISE OUT', 'RING A'], ['RING OUT', 'VCF RING MOD'], ['AR OUTPUT', 'VCA ADSR'], ['VP OUT 1', 'VCO3 ADSR'], ['VCO2 PULSE', 'MULT 1'], ['MULT 3', 'PREAMP IN']],
  'korg-ms20-mini': [[6, 3], ['PINK', 'IN'], [20, 'FREQ'], [14, 'CLOCK'], [11, 4], [18, 16], [7, 15]],
  'korg-ms10': [[5, 'CUTOFF FREQ'], [6, 'PWM'], [7, 'FREQ'], ['PINK', 'EXT SIGNAL IN']],
  'korg-volca-modular': [['565,96:1', '835,172:1'], ['443,172:2', '214,170:1'], ['571,172:2', '706,172:1'], ['214,170:5', '1062,175:0'], ['437,95:4', '571,172:0']],
  'moog-mother-32': [['LFO TRI out', 'VCF CUTOFF'], ['NOISE out', 'MIX 2'], ['VCO PULSE out', 'MIX 1'], ['VC MIX out', 'EXT. AUDIO'], ['EG out', 'LFO RATE']],
  'moog-dfam': [['VCF EG out', 'VCO 1 CV'], ['VCA EG out', 'NOISE LEVEL'], ['VELOCITY out', 'VCF DECAY'], ['PITCH out', 'VCF MOD'], ['VCO 2 out', '1→2 FM AMT']],
  'moog-subharmonicon': [['SEQ 1 CLK out', 'RHYTHM 3'], ['VCF EG out', 'VCO 1 PWM'], ['VCO 2 SUB 1 out', 'CUTOFF'], ['SEQ 2 out', 'VCO 1 SUB'], ['VCA EG out', 'VCO 2 PWM']],
  'moog-matriarch': [['ARP GATE OUT', 'FILTER TRIGGER IN'], ['MOD S / H OUT', 'CUTOFF 2 IN'], ['LFO TRI OUT', 'OSC 2 PWM IN'], ['OSC 4 WAVE OUT', 'MIX NOISE IN'], ['FILTER ENV OUT', 'DLY TIME 1 IN']],
  'arturia-minibrute-2s': [[3, 18], [9, 28], [22, 35], [30, 45], [12, 40], [5, 15]],
};
PATCHES['korg-ms20-fs'] = PATCHES['korg-ms20-mini'];
