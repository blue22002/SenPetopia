
const API_DIA_CHI = 'https://diachiviet.com/api/v1'

// Lấy danh sách 34 tỉnh/thành phố
export async function layDanhSachTinh() {
  const response = await fetch(`${API_DIA_CHI}/tinh.json`)

  if (!response.ok) {
    throw new Error('Không tải được danh sách tỉnh/thành phố')
  }

  const data = await response.json()
  return data.dong
}

// Lấy danh sách phường/xã theo tỉnh
export async function layDanhSachPhuongXa(slugTinh) {
  const response = await fetch(
    `${API_DIA_CHI}/xa/${slugTinh}.json`
  )

  if (!response.ok) {
    throw new Error('Không tải được danh sách phường/xã')
  }

  const data = await response.json()
  return data.dong
}
