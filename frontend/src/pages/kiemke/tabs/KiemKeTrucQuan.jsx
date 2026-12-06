import { useState, useEffect } from 'react'
import { Card, Button, List, Tag, message, Spin, Empty, Grid, Progress, Collapse } from 'antd'
import { ArrowLeftOutlined, QrcodeOutlined, CheckCircleOutlined, DownOutlined } from '@ant-design/icons'
import kiemkeApi from '../../../api/kiemkeApi'
import viTriApi from '../../../api/vitriApi'
import KiemKeTheoPhong from '../components/KiemKeTheoPhong'
import { TRANG_THAI_DOT_KIEM_KE, TRANG_THAI_DOT_KIEM_KE_LABEL } from '../../../utils/constants'
import dayjs from 'dayjs'

const { useBreakpoint } = Grid
const { Panel } = Collapse

/**
 * Tab kiểm kê trực quan
 * Flow thông minh:
 * - Nếu đợt kiểm kê theo VỊ TRÍ cụ thể → Vào thẳng màn hình kiểm kê
 * - Nếu đợt kiểm kê theo KHOA/TRƯỜNG → Chọn phòng trước
 */
const KiemKeTrucQuan = () => {
  const [loading, setLoading] = useState(false)
  const [danhSachDot, setDanhSachDot] = useState([])
  const [danhSachPhong, setDanhSachPhong] = useState([])
  const [thongKePhong, setThongKePhong] = useState({})
  
  // State điều hướng
  const [step, setStep] = useState('chon-dot') // 'chon-dot' | 'chon-phong' | 'kiem-ke'
  const [selectedDot, setSelectedDot] = useState(null)
  const [selectedPhong, setSelectedPhong] = useState(null)
  
  const screens = useBreakpoint()
  const isMobile = screens.xs || screens.sm

  useEffect(() => {
    fetchDanhSachDot()
  }, [])

  useEffect(() => {
    if (selectedDot) {
      checkDotKiemKeType()
    }
  }, [selectedDot])

  const fetchDanhSachDot = async () => {
    try {
      setLoading(true)
      // Chỉ lấy đợt đang mở
      const response = await kiemkeApi.getAllDotKiemKe('DANGMO')
      const dots = response.data || []
      
      // Lấy thống kê realtime cho mỗi đợt
      const dotsWithStats = await Promise.all(
        dots.map(async (dot) => {
          try {
            const chiTietResponse = await kiemkeApi.getChiTietKiemKe(dot.dotkiemkeId)
            const chiTietList = chiTietResponse.data || []
            
            const tongTaiSan = chiTietList.length
            const daKiem = chiTietList.filter(item => 
              item.ketqua && item.ketqua !== 'CHUAKIEM'
            ).length
            
            return {
              ...dot,
              tongTaiSan,
              daKiem
            }
          } catch (error) {
            // Nếu lỗi, giữ nguyên data gốc
            return dot
          }
        })
      )
      
      setDanhSachDot(dotsWithStats)
    } catch (error) {
      message.error('Không thể tải danh sách đợt kiểm kê')
    } finally {
      setLoading(false)
    }
  }

  /**
   * Kiểm tra loại đợt kiểm kê:
   * - Nếu có vitriId (kiểm kê theo vị trí cụ thể) → Vào thẳng màn hình kiểm kê
   * - Nếu không → Hiển thị danh sách phòng để chọn
   */
  const checkDotKiemKeType = async () => {
    try {
      setLoading(true)
      
      // Lấy chi tiết đợt kiểm kê để xem có vitriId không
      const detailResponse = await kiemkeApi.getChiTietKiemKe(selectedDot.dotkiemkeId)
      const chiTietList = detailResponse.data || []
      
      if (chiTietList.length > 0) {
        // Lấy vitriId từ tài sản đầu tiên
        const firstItem = chiTietList[0]
        const vitriId = firstItem.vitriId
        
        // Kiểm tra xem tất cả tài sản có cùng vitriId không
        const allSameVitri = chiTietList.every(item => item.vitriId === vitriId)
        
        if (allSameVitri && vitriId) {
          // Đợt kiểm kê theo VỊ TRÍ cụ thể → Vào thẳng màn hình kiểm kê
          const viTriResponse = await viTriApi.getById(vitriId)
          setSelectedPhong(viTriResponse.data)
          setStep('kiem-ke')
          message.success('Đang vào kiểm kê ' + viTriResponse.data.tenvitri)
        } else {
          // Đợt kiểm kê theo KHOA/TRƯỜNG → Hiển thị danh sách phòng
          fetchDanhSachPhong()
        }
      } else {
        // Chưa có tài sản nào → Hiển thị danh sách phòng
        fetchDanhSachPhong()
      }
    } catch (error) {
      console.error('Lỗi khi kiểm tra loại đợt:', error)
      // Fallback: Hiển thị danh sách phòng
      fetchDanhSachPhong()
    } finally {
      setLoading(false)
    }
  }

  const fetchDanhSachPhong = async () => {
    try {
      setLoading(true)
      setStep('chon-phong')
      
      // Lấy danh sách tất cả các phòng
      const response = await viTriApi.getAll()
      let phongs = response.data || []
      
      // Nếu đợt kiểm kê có donviId, chỉ hiển thị phòng thuộc đơn vị đó
      if (selectedDot.donviId) {
        phongs = phongs.filter(phong => phong.donvi?.donviId === selectedDot.donviId)
      }
      
      setDanhSachPhong(phongs)
      
      // Lấy thống kê cho từng phòng
      const thongKeMap = {}
      for (const phong of phongs) {
        try {
          const thongKeRes = await kiemkeApi.getThongKePhong(
            selectedDot.dotkiemkeId,
            phong.vitriId
          )
          thongKeMap[phong.vitriId] = thongKeRes.data
        } catch (err) {
          // Phòng không có tài sản
          thongKeMap[phong.vitriId] = null
        }
      }
      setThongKePhong(thongKeMap)
    } catch (error) {
      message.error('Không thể tải danh sách phòng')
    } finally {
      setLoading(false)
    }
  }

  const handleChonDot = (dot) => {
    setSelectedDot(dot)
    // Logic kiểm tra sẽ được gọi trong useEffect
  }

  const handleChonPhong = (phong) => {
    setSelectedPhong(phong)
    setStep('kiem-ke')
  }

  const handleBack = () => {
    if (step === 'kiem-ke') {
      // Kiểm tra xem có phải đợt kiểm kê theo vị trí cụ thể không
      // Nếu có thì quay về chọn đợt, nếu không thì quay về chọn phòng
      const shouldBackToDot = selectedDot && danhSachPhong.length === 0
      
      if (shouldBackToDot) {
        setStep('chon-dot')
        setSelectedDot(null)
        setSelectedPhong(null)
      } else {
        setStep('chon-phong')
        setSelectedPhong(null)
        // Refresh thống kê phòng
        fetchDanhSachPhong()
      }
    } else if (step === 'chon-phong') {
      setStep('chon-dot')
      setSelectedDot(null)
      setDanhSachPhong([])
      setThongKePhong({})
    }
  }

  // ========== RENDER STEP 1: CHỌN ĐỢT KIỂM KÊ ==========
  const renderChonDot = () => (
    <Card title="Chọn đợt kiểm kê">
      <Spin spinning={loading}>
        {danhSachDot.length === 0 ? (
          <Empty description="Không có đợt kiểm kê nào đang mở" />
        ) : (
          <List
            dataSource={danhSachDot}
            renderItem={(dot) => {
              const tyLeHoanThanh = dot.tongTaiSan > 0
                ? Math.round((dot.daKiem / dot.tongTaiSan) * 100)
                : 0

              return (
                <div
                  key={dot.dotkiemkeId}
                  style={{
                    border: '1px solid #f0f0f0',
                    borderRadius: '8px',
                    marginBottom: '12px',
                    overflow: 'hidden',
                    transition: 'all 0.3s',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = '#1890ff'
                    e.currentTarget.style.boxShadow = '0 2px 8px rgba(24,144,255,0.2)'
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = '#f0f0f0'
                    e.currentTarget.style.boxShadow = 'none'
                  }}
                >
                  <Collapse
                    ghost
                    expandIcon={({ isActive }) => (
                      <DownOutlined 
                        rotate={isActive ? 180 : 0} 
                        style={{ fontSize: '12px', color: '#1890ff' }}
                      />
                    )}
                  >
                    <Panel
                      key={dot.dotkiemkeId}
                      header={
                        <div 
                          onClick={(e) => {
                            // Chỉ mở collapse khi click vào icon, không phải header
                            e.stopPropagation()
                            handleChonDot(dot)
                          }}
                          style={{ cursor: 'pointer' }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '8px' }}>
                            <span style={{ fontSize: '16px', fontWeight: 600 }}>
                              {dot.tendot}
                            </span>
                            <Tag color="green">
                              {TRANG_THAI_DOT_KIEM_KE_LABEL[dot.trangthai]}
                            </Tag>
                          </div>
                          <div style={{ fontSize: '13px', color: '#595959', marginBottom: '8px' }}>
                            {dot.tendonvi} • Bắt đầu: {dayjs(dot.ngaybatdau).format('DD/MM/YYYY')}
                          </div>
                          <Progress
                            percent={tyLeHoanThanh}
                            size="small"
                            format={() => `${dot.daKiem}/${dot.tongTaiSan}`}
                          />
                        </div>
                      }
                    >
                      <div style={{ 
                        padding: '16px', 
                        backgroundColor: '#fafafa',
                        borderRadius: '4px',
                        marginTop: '8px'
                      }}>
                        <div style={{ 
                          display: 'grid', 
                          gridTemplateColumns: isMobile ? '1fr' : 'repeat(2, 1fr)', 
                          gap: '12px',
                          marginBottom: '16px'
                        }}>
                          <div>
                            <div style={{ fontSize: '12px', color: '#8c8c8c', marginBottom: '4px' }}>
                              Mã đợt
                            </div>
                            <div style={{ fontWeight: 500 }}>
                              {dot.dotkiemkeId}
                            </div>
                          </div>
                          
                          <div>
                            <div style={{ fontSize: '12px', color: '#8c8c8c', marginBottom: '4px' }}>
                              Đơn vị
                            </div>
                            <div style={{ fontWeight: 500 }}>
                              {dot.tendonvi}
                            </div>
                          </div>
                          
                          <div>
                            <div style={{ fontSize: '12px', color: '#8c8c8c', marginBottom: '4px' }}>
                              Ngày bắt đầu
                            </div>
                            <div style={{ fontWeight: 500 }}>
                              {dayjs(dot.ngaybatdau).format('DD/MM/YYYY HH:mm')}
                            </div>
                          </div>
                          
                          {dot.ngayketthuc && (
                            <div>
                              <div style={{ fontSize: '12px', color: '#8c8c8c', marginBottom: '4px' }}>
                                Ngày kết thúc
                              </div>
                              <div style={{ fontWeight: 500 }}>
                                {dayjs(dot.ngayketthuc).format('DD/MM/YYYY HH:mm')}
                              </div>
                            </div>
                          )}
                          
                          <div>
                            <div style={{ fontSize: '12px', color: '#8c8c8c', marginBottom: '4px' }}>
                              Tổng tài sản
                            </div>
                            <div style={{ fontWeight: 500, fontSize: '18px', color: '#1890ff' }}>
                              {dot.tongTaiSan}
                            </div>
                          </div>
                          
                          <div>
                            <div style={{ fontSize: '12px', color: '#8c8c8c', marginBottom: '4px' }}>
                              Đã kiểm
                            </div>
                            <div style={{ fontWeight: 500, fontSize: '18px', color: '#52c41a' }}>
                              {dot.daKiem}
                            </div>
                          </div>
                          
                          <div>
                            <div style={{ fontSize: '12px', color: '#8c8c8c', marginBottom: '4px' }}>
                              Chưa kiểm
                            </div>
                            <div style={{ fontWeight: 500, fontSize: '18px', color: '#faad14' }}>
                              {dot.tongTaiSan - dot.daKiem}
                            </div>
                          </div>
                          
                          <div>
                            <div style={{ fontSize: '12px', color: '#8c8c8c', marginBottom: '4px' }}>
                              Tiến độ
                            </div>
                            <div style={{ fontWeight: 500, fontSize: '18px' }}>
                              {tyLeHoanThanh}%
                            </div>
                          </div>
                        </div>

                        {dot.ghichu && (
                          <div>
                            <div style={{ fontSize: '12px', color: '#8c8c8c', marginBottom: '4px' }}>
                              Ghi chú
                            </div>
                            <div style={{ 
                              padding: '8px', 
                              backgroundColor: '#fff', 
                              borderRadius: '4px',
                              fontSize: '13px'
                            }}>
                              {dot.ghichu}
                            </div>
                          </div>
                        )}

                        <Button
                          type="primary"
                          block
                          size="large"
                          style={{ marginTop: '16px' }}
                          onClick={() => handleChonDot(dot)}
                        >
                          Bắt đầu kiểm kê
                        </Button>
                      </div>
                    </Panel>
                  </Collapse>
                </div>
              )
            }}
          />
        )}
      </Spin>
    </Card>
  )

  // ========== RENDER STEP 2: CHỌN PHÒNG ==========
  const renderChonPhong = () => (
    <Card
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Button icon={<ArrowLeftOutlined />} onClick={handleBack}>
            Quay lại
          </Button>
          <span>Chọn phòng kiểm kê</span>
        </div>
      }
    >
      <div style={{ marginBottom: '16px', padding: '12px', backgroundColor: '#e6f7ff', borderRadius: '8px' }}>
        <div style={{ fontWeight: 600, marginBottom: '4px' }}>
          Đợt: {selectedDot?.tendot}
        </div>
        <div style={{ fontSize: '13px', color: '#595959' }}>
          {selectedDot?.tendonvi}
        </div>
      </div>

      <Spin spinning={loading}>
        {danhSachPhong.length === 0 ? (
          <Empty description="Không có phòng nào" />
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: isMobile ? '1fr' : 'repeat(auto-fill, minmax(300px, 1fr))',
              gap: '16px',
            }}
          >
            {danhSachPhong.map((phong) => {
              const thongKe = thongKePhong[phong.vitriId]
              const tyLeHoanThanh = thongKe?.tyLeHoanThanh || 0
              const daQuet = thongKe?.daQuet || 0
              const tongTaiSan = thongKe?.tongTaiSan || 0

              return (
                <Card
                  key={phong.vitriId}
                  size="small"
                  hoverable
                  onClick={() => handleChonPhong(phong)}
                  style={{
                    cursor: 'pointer',
                    borderColor: tyLeHoanThanh === 100 ? '#52c41a' : '#d9d9d9',
                  }}
                >
                  <div style={{ marginBottom: '12px' }}>
                    <div style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'space-between',
                      marginBottom: '8px',
                    }}>
                      <span style={{ fontWeight: 600, fontSize: '15px' }}>
                        {phong.tenvitri}
                      </span>
                      {tyLeHoanThanh === 100 && (
                        <CheckCircleOutlined style={{ color: '#52c41a', fontSize: '18px' }} />
                      )}
                    </div>
                    <div style={{ fontSize: '12px', color: '#8c8c8c' }}>
                      {phong.donvi?.tendonvi || ''}
                    </div>
                  </div>

                  {thongKe ? (
                    <>
                      <Progress
                        percent={tyLeHoanThanh}
                        size="small"
                        format={() => `${daQuet}/${tongTaiSan}`}
                        strokeColor={tyLeHoanThanh === 100 ? '#52c41a' : '#1890ff'}
                      />
                      <div style={{ 
                        marginTop: '8px', 
                        display: 'flex', 
                        gap: '8px',
                        fontSize: '12px',
                      }}>
                        <Tag color="success">✓ {thongKe.coMatDungViTri}</Tag>
                        <Tag color="warning">⚠ {thongKe.coMatLechViTri}</Tag>
                        <Tag color="error">✗ {thongKe.thieu}</Tag>
                      </div>
                    </>
                  ) : (
                    <div style={{ 
                      textAlign: 'center', 
                      color: '#8c8c8c', 
                      fontSize: '12px',
                      padding: '8px',
                    }}>
                      Không có tài sản
                    </div>
                  )}
                </Card>
              )
            })}
          </div>
        )}
      </Spin>
    </Card>
  )

  // ========== RENDER STEP 3: KIỂM KÊ PHÒNG ==========
  const renderKiemKePhong = () => (
    <KiemKeTheoPhong
      dotKiemKe={selectedDot}
      viTri={selectedPhong}
      onBack={handleBack}
    />
  )

  // ========== MAIN RENDER ==========
  return (
    <div>
      {step === 'chon-dot' && renderChonDot()}
      {step === 'chon-phong' && renderChonPhong()}
      {step === 'kiem-ke' && renderKiemKePhong()}
    </div>
  )
}

export default KiemKeTrucQuan
