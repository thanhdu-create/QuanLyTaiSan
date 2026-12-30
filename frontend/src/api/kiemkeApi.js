import axiosClient from './axiosClient'

const kiemkeApi = {
  // ========== API CŨ ==========
  
  // Quản lý đợt kiểm kê
  createDotKiemKe: (data) => axiosClient.post('/kiem-ke/dot-kiem-ke', data),
  
  getAllDotKiemKe: (trangthai) => {
    const params = trangthai ? { trangthai } : {}
    return axiosClient.get('/kiem-ke/dot-kiem-ke', { params })
  },
  
  getDotKiemKeById: (id) => axiosClient.get(`/kiem-ke/dot-kiem-ke/${id}`),
  
  getChiTietKiemKe: (id) => axiosClient.get(`/kiem-ke/dot-kiem-ke/${id}/chi-tiet`),
  
  dongDotKiemKe: (id) => axiosClient.put(`/kiem-ke/dot-kiem-ke/${id}/dong`),
  
  // Kiểm tra tài sản (cách cũ - vẫn giữ cho tương thích)
  kiemTraTaiSan: (data) => axiosClient.post('/kiem-ke/kiem-tra', data),
  
  // ========== API MỚI CHO KIỂM KÊ TRỰC QUAN ==========
  
  /**
   * Lấy danh sách tài sản theo phòng để hiển thị trực quan
   * @param {number} dotkiemkeId - ID đợt kiểm kê
   * @param {number} vitriId - ID vị trí/phòng
   * @returns {Promise} Danh sách tài sản với trạng thái
   */
  getDanhSachTaiSanTheoPhong: (dotkiemkeId, vitriId) => {
    return axiosClient.get(`/kiem-ke/${dotkiemkeId}/phong/${vitriId}/tai-san`)
  },

  /**
   * Quét nhanh tài sản - tự động cập nhật trạng thái
   * @param {object} data - { dotkiemkeId, mataisan, vitriHienTaiId }
   * @returns {Promise} Kết quả quét
   */
  quetNhanhTaiSan: (data) => {
    return axiosClient.post('/kiem-ke/quet-nhanh', data)
  },

  /**
   * Lấy danh sách tài sản chưa kiểm (thiếu)
   * @param {number} dotkiemkeId - ID đợt kiểm kê
   * @param {number} vitriId - ID vị trí/phòng
   * @returns {Promise} Danh sách tài sản thiếu
   */
  getDanhSachTaiSanThieu: (dotkiemkeId, vitriId) => {
    return axiosClient.get(`/kiem-ke/${dotkiemkeId}/phong/${vitriId}/thieu`)
  },

  /**
   * Lấy danh sách tài sản dư/lạc phòng
   * @param {number} dotkiemkeId - ID đợt kiểm kê
   * @returns {Promise} Danh sách tài sản lạc phòng
   */
  getDanhSachTaiSanDu: (dotkiemkeId) => {
    return axiosClient.get(`/kiem-ke/${dotkiemkeId}/tai-san-du`)
  },

  /**
   * Lấy thống kê kiểm kê theo phòng
   * @param {number} dotkiemkeId - ID đợt kiểm kê
   * @param {number} vitriId - ID vị trí/phòng
   * @returns {Promise} Thống kê phòng
   */
  getThongKePhong: (dotkiemkeId, vitriId) => {
    return axiosClient.get(`/kiem-ke/${dotkiemkeId}/phong/${vitriId}/thong-ke`)
  },

  /**
   * Chuyển tài sản về đúng phòng
   * @param {number} dotkiemkeId - ID đợt kiểm kê
   * @param {number} taisanId - ID tài sản
   * @param {number} vitriMoiId - ID vị trí mới
   * @returns {Promise} Kết quả chuyển phòng
   */
  chuyenTaiSanVePhong: (dotkiemkeId, taisanId, vitriMoiId) => {
    return axiosClient.put(`/kiem-ke/${dotkiemkeId}/tai-san/${taisanId}/chuyen-phong?vitriMoiId=${vitriMoiId}`)
  },

  /**
   * Export báo cáo đợt kiểm kê ra file Word
   * @param {number} id - ID đợt kiểm kê
   * @returns {Promise} File Word
   */
  exportDotKiemKeToWord: (id) => {
    return axiosClient.get(`/kiem-ke/dot-kiem-ke/${id}/export-word`, {
      responseType: 'blob'
    })
  },
}

export default kiemkeApi

