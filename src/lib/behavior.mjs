export function sectionHref(path, section) {
  const id = section.replace(/^#/, '');
  return path + (/^[a-z][a-z0-9-]*$/.test(id) ? '#' + id : '');
}
export function latLonToPosition(lat, lon, radius = 1) {
  const phi = lat * Math.PI / 180;
  const theta = lon * Math.PI / 180;
  return [radius * Math.cos(phi) * Math.cos(theta), radius * Math.sin(phi), -radius * Math.cos(phi) * Math.sin(theta)];
}
export function draftEmail(data, lang) {
  const labels = lang === 'en' ? ['Name','Email','Phone / WhatsApp','Preferred city','Business background','Message'] : ['Nama','Email','Telepon / WhatsApp','Kota pilihan','Latar belakang bisnis','Pesan'];
  const values = ['name','email','phone','city','background','message'];
  const subject = (lang === 'en' ? 'REMAX Franchise Enquiry — ' : 'Pertanyaan Franchise REMAX — ') + String(data.name || '').replace(/[\r\n]/g,' ');
  const body = values.map((key,i) => `${labels[i]}: ${data[key] || '-'}`).join('\n');
  return `mailto:sherly.leona@remax.co.id?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
