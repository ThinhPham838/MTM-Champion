// Luật cho các ý tưởng thêm, ẩn hiện ở features.js. BTC sửa gì thì sửa ở đây.
export const extra = {
  type: {
    title: 'Xếp type và hạt giống',
    note: 'Giữ nguyên đội hình các đội, để đội mới và đội yếu hơn vẫn đá cân sức.',
    items: [
      'Type A: nổi trội, một mình có thể thay đổi trận đấu.',
      'Type B: đá khá, đều, chơi thường xuyên.',
      'Type C: đá phong trào, ít chơi hoặc mới chơi.',
      'Cách xếp: đội trưởng chấm kín cầu thủ của 5 đội còn lại, không chấm đội mình. Lấy type nhiều phiếu nhất; bằng phiếu hoặc quá ít phiếu thì BTC quyết định, người của BTC không quyết định cho đội mình.',
      'Đội mới: đá giao hữu ít nhất 1 trận trước khi chấm.',
      'Giới hạn trên sân: mỗi đội có tối đa 2 cầu thủ type A trên sân cùng lúc, tính cả thủ môn. Cầu thủ type A đeo băng tay do BTC phát.',
      'Vượt giới hạn: lần đầu trọng tài nhắc và yêu cầu thay ra ngay; từ lần thứ hai trong trận, đội trưởng nhận thẻ vàng. Bàn thắng đã công nhận thì giữ nguyên.',
      'Điều chỉnh: sau trận đầu tiên của mỗi đội, BTC được chỉnh type cầu thủ đội đó một lần, áp dụng từ trận kế tiếp, không đổi kết quả đã đá và không đổi bảng đấu.',
      'Hạt giống: A 3 điểm, B 2 điểm, C 1 điểm, cộng 7 cầu thủ cao điểm nhất. Sáu đội xếp thành 3 cặp ngang sức, mỗi cặp bốc thăm một đội vào bảng A, một đội vào bảng B. Bằng điểm thì bốc thăm thứ tự.',
      'Bảo mật: type từng người chỉ gửi cho đội trưởng và trọng tài, không đăng công khai.',
    ],
  },
  tangCuong: {
    title: 'Suất tăng cường',
    items: [
      'Hai đội có điểm hạt giống thấp nhất được chọn thêm 1 cầu thủ từ danh sách tự do. Đội thấp nhất chọn trước.',
      'Cầu thủ tăng cường được tính ngoài mức tối đa 10 người của đội.',
      'Cầu thủ tự do phải đồng ý trước, và chỉ đá cho 1 đội trong suốt giải.',
      'Việc chọn kết thúc trước lễ khai mạc. Không dùng tiền thật để mời hoặc đổi cầu thủ.',
    ],
  },
  dauGia: {
    title: 'Đấu giá cầu thủ',
    note: 'Các đội lập lại từ đầu bằng điểm ảo, không dùng tiền thật.',
    items: [
      'Mỗi đội có 100 điểm để mua từ 7 đến 10 cầu thủ. Điểm thừa không quy đổi.',
      'Cầu thủ được gọi theo thứ tự ngẫu nhiên. Giá khởi điểm 1 điểm, đội trả cao nhất được người.',
      'Mỗi đội phải chừa ít nhất 1 điểm cho mỗi chỗ còn thiếu để đủ 7 người.',
      'Cầu thủ chưa ai mua được gọi lại ở lượt sau.',
      'Kết quả khóa trước lễ khai mạc. Sau đó không mua bán, không đổi người.',
    ],
  },
}
