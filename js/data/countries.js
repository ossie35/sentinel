// Rough country centres, only used to place a headline on the globe.
const C = {
  Afghanistan:[34,66],Algeria:[28,2],Angola:[-12,18],Argentina:[-35,-65],Armenia:[40,45],Australia:[-25,134],Azerbaijan:[40,48],
  Bangladesh:[24,90],Belarus:[53,28],Brazil:[-10,-52],'Burkina Faso':[12,-2],Cambodia:[13,105],Cameroon:[6,12],Canada:[58,-105],
  Chad:[15,19],China:[35,104],Colombia:[4,-73],'Democratic Republic of the Congo':[-3,23],Cuba:[22,-79],Egypt:[27,30],Ethiopia:[9,40],
  France:[47,2],Georgia:[42,44],Germany:[51,10],Ghana:[8,-1],Greece:[39,22],Guinea:[10,-11],Haiti:[19,-72],India:[22,79],
  Indonesia:[-2,118],Iran:[32,53],Iraq:[33,44],Israel:[31.5,35],Japan:[36,138],Jordan:[31,36],Kazakhstan:[48,67],Kenya:[0,38],
  Kosovo:[42.6,21],Lebanon:[34,36],Libya:[27,17],Madagascar:[-19,47],Mali:[17,-4],Mexico:[23,-102],Mongolia:[47,104],
  Montenegro:[42.7,19.3],Morocco:[32,-6],Mozambique:[-18,35],Myanmar:[21,96],Niger:[17,8],Nigeria:[9,8],'North Korea':[40,127],
  Pakistan:[30,70],Peru:[-10,-76],Philippines:[12,122],Poland:[52,19],Qatar:[25.3,51.2],Romania:[46,25],Russia:[60,90],Rwanda:[-2,30],
  'Saudi Arabia':[24,45],Serbia:[44,21],Somalia:[5,46],'South Africa':[-29,24],'South Korea':[36,128],'South Sudan':[7,30],
  Spain:[40,-4],Sudan:[15,30],Syria:[35,38],Taiwan:[24,121],Tanzania:[-6,35],Thailand:[15,101],Turkey:[39,35],Uganda:[1,32],
  Ukraine:[49,32],'United Arab Emirates':[24,54],'United Kingdom':[54,-2],'United States':[39,-98],Venezuela:[7,-66],
  Vietnam:[16,107],Yemen:[15.5,48],Zambia:[-13,28],Zimbabwe:[-19,30],Gaza:[31.4,34.4],
};

// Places a marker only when exactly one country is named, so no location is guessed.
export function locate(title) {
  const found = Object.keys(C).filter(name => new RegExp(`\\b${name}\\b`, 'i').test(title));
  if (found.length !== 1) return { location: found.length ? found.join(', ') : 'Location not specified' };
  const [lat, lon] = C[found[0]];
  return { location: `${found[0]} (named in headline)`, lat, lon };
}
