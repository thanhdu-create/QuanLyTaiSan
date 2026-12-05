import { useState, useEffect } from 'react'
import { Card, Button, List, Tag, message, Spin, Empty, Grid, Progress } from 'antd'
import { ArrowLeftOutlined, QrcodeOutlined, CheckCircleOutlined } from '@ant-design/icons'
import kiemkeApi from '../../../api/kiemkeApi'
import viTriApi from '../../../api/vitriApi'
import KiemKeTheoPhong from '../components/KiemKeTheoPhong'
import { TRANG_THAI_DOT_KIEM_KE, TRANG_THAI_DOT_KIEM_KE_LABEL } from '../../../utils/constants'
import dayjs from 'dayjs'

const { useBreakpoint } = Grid

/**
 * Tab kiểm kê trực quan
 * Flow: Chọn đợt → Chọn phòng → Kiểm kê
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
      fetchDanhSachPhong()
    }
  }, [selectedDot])

  const fetchDanhSachDot = async () => {
    try {
      setLoading(true)
      // Chỉ lấy đợt đang mở
      const response = await kiemkeApi.getAllDotKiemKe('DANGMO')
      setDanhSachDot(response.data || [])
    } catch (error) {
      message.error('Không thể tải danh sách đợt kiểm kê')
    } finally {
      setLoading(false)
    }
  }

  const fetchDanhSachPhong = async () => {
    try {
      setLoading(true)
      const response = await viTriApi.getAll()
      const phongs = response.data || []
      setDanhSachPhong(phongs)
      
      // Lấy thống kê cho từng phòng
      if (selectedDot) {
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
      }
    } catch (error) {
      message.error('Không thể tải danh sách phòng')
    } finally {
      setLoading(false)
    }
  }

  const handleChonDot = (dot) => {
    setSelectedDot(dot)
    setStep('chon-phong')
  }

  const handleChonPhong = (phong) => {
    setSelectedPhong(phong)
    setStep('kiem-ke')
  }

  const handleBack = () => {
    if (step === 'kiem-ke') {
      setStep('chon-phong')
      setSelectedPhong(null)
      // Refresh thống kê phòng
      fetchDanhSachPhong()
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
            renderItem={(dot) => (
              <List.Item
                key={dot.dotkiemkeId}
                style={{
                  cursor: 'pointer',
                  padding: '16px',
                  border: '1px solid #f0f0f0',
                  borderRadius: '8px',
                  marginBottom: '12px',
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
                onClick={() => handleChonDot(dot)}
              >
                <List.Item.Meta
                  title={
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <span style={{ fontSize: '16px', fontWeight: 600 }}>
                        {dot.tendot}
                      </span>
                      <Tag color="green">
                        {TRANG_THAI_DOT_KIEM_KE_LABEL[dot.trangthai]}
                      </Tag>
                    </div>
                  }
                  description={
                    <div>
                      <div style={{ fontSize: '13px', color: '#595959', marginBottom: '8px' }}>
                        {dot.tendonvi} • Bắt đầu: {dayjs(dot.ngaybatdau).format('DD/MM/YYYY')}
                      </div>
                      <Progress
                        percent={
                          dot.tongTaiSan > 0
                            ? Math.round((dot.daKiem / dot.tongTaiSan) * 100)
                            : 0
                        }
                        size="small"
                        format={() => `${dot.daKiem}/${dot.tongTaiSan}`}
                      />
                    </div>
                  }
                />
              </List.Item>
            )}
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
