// Thêm chủ đề mới: chép một khối, đổi màu và ảnh (đặt trong public/). falling: hạt rơi trong màn giao bóng.
export const themes = {
  thuong: { name: 'Thường', greeting: '', turf: '#1d7a34', turfAlt: '#239040', sky: '#06101f', hero: '#14602f', photo: 'turf.webp', accent: '#ffd23f', falling: null },
  tet: { name: 'Tết', greeting: 'Chúc mừng năm mới', turf: '#2a7a2c', turfAlt: '#348c34', sky: '#4a0508', hero: '#8f1018', photo: 'turf-tet.webp', accent: '#ffc93c', falling: '#ffd23f' },
  noel: { name: 'Noel', greeting: 'Giáng sinh an lành', turf: '#1f6b47', turfAlt: '#2a7d55', sky: '#0a1c33', hero: '#9b1c28', photo: 'turf-noel.webp', accent: '#f4f8ff', falling: '#ffffff' },
}

export function themeFor(date, forced) {
  if (Object.hasOwn(themes, forced)) return forced
  const month = date.getMonth()
  if (month === 11) return 'noel'
  // shortcut: Tết theo lịch âm, ở đây coi tháng 1 và 2 là mùa Tết.
  if (month <= 1) return 'tet'
  return 'thuong'
}
