// Một nấc lăn chuột sang màn kế. Trả null khi để trình duyệt tự cuộn: hết màn, hoặc màn dài hơn khung nhìn.
export function nextStop(stops, y, down, view) {
  const target = down ? stops.find((s) => s > y + 2) : stops.findLast((s) => s < y - 2)
  return target === undefined || Math.abs(target - y) > view + 16 ? null : target
}
