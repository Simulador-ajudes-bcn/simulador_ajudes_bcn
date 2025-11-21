import slugify from 'slugify';

export function createRandom() {
  // http://www.ietf.org/rfc/rfc4122.txt
  let s = [];
  const hexDigits = '0123456789abcdef';
  for (let i = 0; i < 36; i++) {
    s[i] = hexDigits.substr(Math.floor(Math.random() * 0x10), 1);
  }
  s[14] = '4'; // bits 12-15 of the time_hi_and_version field to 0010
  s[19] = hexDigits.substr((s[19] & 0x3) | 0x8, 1); // bits 6-7 of the clock_seq_hi_and_reserved to 01
  s[8] = s[13] = s[18] = s[23] = '-';

  return s.join('');
}

export function createForPerson(person, other_uids): string {
  let person_nom = person.nom.replace(".", " ")
  let initial_name = slugify(person_nom, {lower: true});
  let name = initial_name;
  let idx = 1;
  let forbidden = ["ningu_mes", "no_conviu", "no_llum", "no_aigua", "no_gas"]
  while(other_uids.includes(name) || forbidden.includes(name)) {
    name = `${initial_name}-${idx}`;
    idx++;
  }
  return name;
}
