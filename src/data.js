// Sửa file này sau mỗi trận.
// Chủ đề: 'auto' (theo tháng), 'thuong', 'tet' hoặc 'noel'.
export const season = 'auto'

// Chia bảng dưới đây là TẠM, đổi lại sau khi bốc thăm.
export const groups = {
  A: ['Đội già 1', 'Đội trẻ', 'Đội Tuấn'],
  B: ['Đội già 2', 'Đội a Thư', 'Đội Thiện'],
}

// score: [bàn đội nhà, bàn đội khách], để null khi chưa đá.
// cards: [điểm thẻ đội nhà, đội khách] (vàng 1, đỏ 3).
export const groupMatches = [
  { group: 'A', home: 'Đội già 1', away: 'Đội trẻ', score: null, cards: [0, 0] },
  { group: 'B', home: 'Đội già 2', away: 'Đội a Thư', score: null, cards: [0, 0] },
  { group: 'A', home: 'Đội trẻ', away: 'Đội Tuấn', score: null, cards: [0, 0] },
  { group: 'B', home: 'Đội a Thư', away: 'Đội Thiện', score: null, cards: [0, 0] },
  { group: 'A', home: 'Đội Tuấn', away: 'Đội già 1', score: null, cards: [0, 0] },
  { group: 'B', home: 'Đội Thiện', away: 'Đội già 2', score: null, cards: [0, 0] },
]

// Sau 30 phút hòa: ghi luân lưu vào pens, ví dụ [4, 3].
export const knockout = [
  { id: 'BK1', name: 'Bán kết 1', home: 'Nhất A', away: 'Nhì B', score: null, pens: null },
  { id: 'BK2', name: 'Bán kết 2', home: 'Nhất B', away: 'Nhì A', score: null, pens: null },
  { id: 'H3', name: 'Tranh hạng 3', home: 'Thua BK1', away: 'Thua BK2', score: null, pens: null },
  { id: 'CK', name: 'Chung kết', home: 'Thắng BK1', away: 'Thắng BK2', score: null, pens: null },
]
