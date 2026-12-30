// Sửa file này sau mỗi trận. Gõ sai tên hoặc thiếu bàn thì `npm test` báo, web không đăng bản lỗi.
// Chia bảng dưới đây là TẠM, đổi lại sau khi bốc thăm.
export const groups = {
  A: ['Đội già 1', 'Đội trẻ', 'Đội Tuấn'],
  B: ['Đội già 2', 'Đội a Thư', 'Đội Thiện'],
}

// Danh sách cầu thủ. Ví dụ một người: { number: 10, name: 'Nam', position: 'Tiền đạo' }
// Web công khai: chỉ ghi tên khi người đó đồng ý, không ghi số điện thoại hay ngày sinh.
// Danh sách TẠM: 10 người mỗi đội. Có tên thật thì thay chữ tam của đội đó bằng [ ... ].
const tam = Array.from({ length: 10 }, (_, i) => ({ number: i + 1, name: `Cầu thủ ${i + 1}` }))

export const squads = {
  'Đội già 1': { captain: '', players: tam },
  'Đội trẻ': { captain: '', players: tam },
  'Đội Tuấn': { captain: '', players: tam },
  'Đội già 2': { captain: '', players: tam },
  'Đội a Thư': { captain: '', players: tam },
  'Đội Thiện': { captain: '', players: tam },
}

// time: giờ Việt Nam, ví dụ '2027-01-12T19:30'. venue: tên sân. Chưa có thì để ''.
// score: [bàn đội nhà, bàn đội khách], để null khi chưa đá.
// cards: ví dụ thẻ vàng { team: 'Đội trẻ', player: 'Nam', minute: 20 }; thẻ đỏ thì thêm red: true. Điểm thẻ tự tính.
// goals: ví dụ { team: 'Đội trẻ', player: 'Nam', minute: 12 }. team là đội được tính bàn; phản lưới thì thêm own: true.
export const groupMatches = [
  { group: 'A', home: 'Đội già 1', away: 'Đội trẻ', time: '', venue: '', score: null, cards: [], goals: [] },
  { group: 'B', home: 'Đội già 2', away: 'Đội a Thư', time: '', venue: '', score: null, cards: [], goals: [] },
  { group: 'A', home: 'Đội trẻ', away: 'Đội Tuấn', time: '', venue: '', score: null, cards: [], goals: [] },
  { group: 'B', home: 'Đội a Thư', away: 'Đội Thiện', time: '', venue: '', score: null, cards: [], goals: [] },
  { group: 'A', home: 'Đội Tuấn', away: 'Đội già 1', time: '', venue: '', score: null, cards: [], goals: [] },
  { group: 'B', home: 'Đội Thiện', away: 'Đội già 2', time: '', venue: '', score: null, cards: [], goals: [] },
]

// Sau 30 phút hòa: ghi luân lưu vào pens, ví dụ [4, 3].
export const knockout = [
  { id: 'BK1', name: 'Bán kết 1', home: 'Nhất A', away: 'Nhì B', time: '', venue: '', score: null, pens: null, cards: [], goals: [] },
  { id: 'BK2', name: 'Bán kết 2', home: 'Nhất B', away: 'Nhì A', time: '', venue: '', score: null, pens: null, cards: [], goals: [] },
  { id: 'H3', name: 'Tranh hạng 3', home: 'Thua BK1', away: 'Thua BK2', time: '', venue: '', score: null, pens: null, cards: [], goals: [] },
  { id: 'CK', name: 'Chung kết', home: 'Thắng BK1', away: 'Thắng BK2', time: '', venue: '', score: null, pens: null, cards: [], goals: [] },
]
