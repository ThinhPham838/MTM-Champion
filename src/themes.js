// Thêm chủ đề mới: chép một khối, đổi màu và ảnh đầu trang con (đặt trong public/). falling: màu hạt rơi, null là không có.
export const themes = {
  thuong: { name: 'Thường', greeting: 'Chào mừng đến với', bg: '#0b0c0d', card: '#17191b', photo: 'turf.webp', accent: '#d9b36c', falling: null },
  tet: { name: 'Tết', greeting: 'Chúc mừng năm mới', bg: '#120909', card: '#211313', photo: 'turf-tet.webp', accent: '#e6b450', falling: '#e6b450' },
  noel: { name: 'Noel', greeting: 'Giáng sinh an lành', bg: '#090d12', card: '#141b23', photo: 'turf-noel.webp', accent: '#c9d8e6', falling: '#ffffff' },
}

export function themeFor(date, forced) {
  if (Object.hasOwn(themes, forced)) return forced
  const month = date.getMonth()
  if (month === 11) return 'noel'
  // shortcut: Tết theo lịch âm, ở đây coi tháng 1 và 2 là mùa Tết.
  if (month <= 1) return 'tet'
  return 'thuong'
}
