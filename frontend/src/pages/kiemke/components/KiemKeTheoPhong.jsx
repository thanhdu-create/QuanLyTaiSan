import { useState, useEffect } from 'react'
import { Card, Button, Progress, Space, message, Spin, Modal, Empty, Grid } from 'antd'
import { 
  ArrowLeftOutlined, 
  QrcodeOutlined, 
  CheckCircleOutlined, 
  WarningOutlined,
  CloseCircleOutlined,
} from '@ant-design/icons'
import kiemkeApi from '../../../api/kiemkeApi'
import TaiSanKiemKeItem from '../../../components/TaiSanKiemKeItem'
import QrScanner from '../../../components/QrScanner'

const { useBreakpoint } = Grid

/**
 * Component chính để kiểm kê theo phòng
 * - Hiển thị danh sách tài sản
 * - Quét QR tự động cập nhật
 * - Hiển thị tiến độ real-time
 */
const KiemKeTheoPhong = ({ dotKiemKe, viTri, onBack }) => {
  const [loading, setLoading] = useState(false)
  const [danhSachTaiSan, setDanhSachTaiSan] = useState([])
  const [thongKe, setThongKe] = useState(null)
  const [isScanning, setIsScanning] = useState(false)
  const [scanning, setScanning] = useState(false)
  
  const screens = useBreakpoint()
  const isMobile = screens.xs || screens.sm

  useEffect(() => {
    fetchDanhSach()
    fetchThongKe()
  }, [dotKiemKe.dotkiemkeId, viTri.vitriId])

  const fetchDanhSach = async () => {
    try {
      setLoading(true)
      const response = await kiemkeApi.getDanhSachTaiSanTheoPhong(
        dotKiemKe.dotkiemkeId, 
        viTri.vitriId
      )
      setDanhSachTaiSan(response.data || [])
    } catch (error) {
      message.error('Không thể tải danh sách tài sản')
      console.error(error)
    } finally {
      setLoading(false)
    }
  }

  const fetchThongKe = async () => {
    try {
      const response = await kiemkeApi.getThongKePhong(
        dotKiemKe.dotkiemkeId, 
        viTri.vitriId
      )
      setThongKe(response.data)
    } catch (error) {
      console.error('Không thể tải thống kê:', error)
    }
  }

  const handleQuetQR = async (mataisan) => {
    try {
      setScanning(true)
      
      const response = await kiemkeApi.quetNhanhTaiSan({
        dotkiemkeId: dotKiemKe.dotkiemkeId,
        mataisan: mataisan,
        vitriHienTaiId: viTri.vitriId,
      })

      const result = response.data

      // Hiển thị thông báo
      if (result.lacPhong) {
        Modal.warning({
          title: 'Tài sản lạc phòng!',
          content: (
            <div>
              <p><strong>{result.mataisan}</strong> - {result.tentaisan}</p>
              <p style={{ color: '#faad14' }}>{result.canhBao}</p>
            </div>
          ),
          okText: 'Đã hiểu',
        })
      } else {
        message.success(`✓ ${result.mataisan} - Quét thành công!`, 2)
      }

      // Refresh danh sách và thống kê
      await fetchDanhSach()
      await fetchThongKe()
      
    } catch (error) {
      message.error(error.response?.data?.message || 'Không tìm thấy tài sản')
    } finally {
      setScanning(false)
    }
  }

  const handleXemThieu = async () => {
    try {
      const response = await kiemkeApi.getDanhSachTaiSanThieu(
        dotKiemKe.dotkiemkeId,
        viTri.vitriId
      )
      
      const danhSachThieu = response.data || []
      
      if (danhSachThieu.length === 0) {
        message.success('Không còn tài sản nào thiếu!')
        return
      }

      Modal.info({
        title: `Tài sản chưa kiểm (${danhSachThieu.length})`,
        width: isMobile ? '100%' : 600,
        content: (
          <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
            {danhSachThieu.map(ts => (
              <div 
                key={ts.taisanId}
                style={{
                  padding: '8px',
                  marginBottom: '8px',
                  backgroundColor: '#fff7e6',
                  borderRadius: '4px',
                  borderLeft: '3px solid #faad14',
                }}
              >
                <div style={{ fontWeight: 500 }}>{ts.mataisan}</div>
                <div style={{ fontSize: '13px', color: '#595959' }}>{ts.tentaisan}</div>
                <div style={{ fontSize: '12px', color: '#8c8c8c' }}>{ts.tenloai}</div>
              </div>
            ))}
          </div>
        ),
        okText: 'Đóng',
      })
    } catch (error) {
      message.error('Không thể tải danh sách thiếu')
    }
  }

  const handleXemDu = async () => {
    try {
      const response = await kiemkeApi.getDanhSachTaiSanDu(dotKiemKe.dotkiemkeId)
      
      const danhSachDu = response.data || []
      
      if (danhSachDu.length === 0) {
        message.info('Không có tài sản lạc phòng')
        return
      }

      Modal.info({
        title: `Tài sản lạc phòng (${danhSachDu.length})`,
        width: isMobile ? '100%' : 600,
        content: (
          <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
            {danhSachDu.map(ts => (
              <div 
                key={ts.taisanId}
                style={{
                  padding: '8px',
                  marginBottom: '8px',
                  backgroundColor: '#fffbe6',
                  borderRadius: '4px',
                  borderLeft: '3px solid #faad14',
                }}
              >
                <div style={{ fontWeight: 500 }}>{ts.mataisan}</div>
                <div style={{ fontSize: '13px', color: '#595959' }}>{ts.tentaisan}</div>
                <div style={{ fontSize: '12px', color: '#ff4d4f' }}>
                  Đăng ký: {ts.tenvitri}
                </div>
                <div style={{ fontSize: '12px', color: '#52c41a' }}>
                  Phát hiện tại: {ts.tenvitrithucte}
                </div>
              </div>
            ))}
          </div>
        ),
        okText: 'Đóng',
      })
    } catch (error) {
      message.error('Không thể tải danh sách dư')
    }
  }

  // Tính toán các chỉ số
  const tyLeHoanThanh = thongKe?.tyLeHoanThanh || 0
  const totalTaiSan = thongKe?.tongTaiSan || 0
  const daQuet = thongKe?.daQuet || 0
  const chuaQuet = thongKe?.chuaQuet || 0

  return (
    <div style={{ padding: isMobile ? '12px' : '24px', maxWidth: '1200px', margin: '0 auto' }}>
      {/* Header */}
      <Card size="small" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: 12 }}>
          <Button 
            icon={<ArrowLeftOutlined />} 
            onClick={onBack}
            size={isMobile ? 'middle' : 'large'}
          >
            {!isMobile && 'Quay lại'}
          </Button>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: isMobile ? '16px' : '18px', fontWeight: 600 }}>
              {viTri.tenvitri}
            </div>
            <div style={{ fontSize: '13px', color: '#8c8c8c' }}>
              {dotKiemKe.tendot}
            </div>
          </div>
        </div>

        {/* Progress bar */}
        <div>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            marginBottom: '8px',
            fontSize: '14px',
          }}>
            <span>Tiến độ: {daQuet}/{totalTaiSan}</span>
            <span style={{ fontWeight: 600 }}>{tyLeHoanThanh.toFixed(0)}%</span>
          </div>
          <Progress 
            percent={tyLeHoanThanh} 
            status={tyLeHoanThanh === 100 ? 'success' : 'active'}
            strokeColor={{
              '0%': '#108ee9',
              '100%': '#87d068',
            }}
          />
        </div>
      </Card>

      {/* Thống kê nhanh */}
      {thongKe && (
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(4, 1fr)', 
          gap: '8px',
          marginBottom: 16,
        }}>
          <Card size="small" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '24px', fontWeight: 600, color: '#52c41a' }}>
              {thongKe.coMatDungViTri}
            </div>
            <div style={{ fontSize: '12px', color: '#8c8c8c' }}>
              <CheckCircleOutlined /> Đúng vị trí
            </div>
          </Card>
          
          <Card size="small" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '24px', fontWeight: 600, color: '#faad14' }}>
              {thongKe.coMatLechViTri}
            </div>
            <div style={{ fontSize: '12px', color: '#8c8c8c' }}>
              <WarningOutlined /> Lệch vị trí
            </div>
          </Card>
          
          <Card size="small" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '24px', fontWeight: 600, color: '#ff4d4f' }}>
              {thongKe.thieu}
            </div>
            <div style={{ fontSize: '12px', color: '#8c8c8c' }}>
              <CloseCircleOutlined /> Thiếu
            </div>
          </Card>
          
          <Card size="small" style={{ textAlign: 'center' }}>
            <div style={{ fontSize: '24px', fontWeight: 600, color: '#d9d9d9' }}>
              {chuaQuet}
            </div>
            <div style={{ fontSize: '12px', color: '#8c8c8c' }}>
              Chưa quét
            </div>
          </Card>
        </div>
      )}

      {/* Nút hành động */}
      <Card size="small" style={{ marginBottom: 16, textAlign: 'center' }}>
        <Space wrap>
          <Button
            type="primary"
            size={isMobile ? 'large' : 'middle'}
            icon={<QrcodeOutlined />}
            onClick={() => setIsScanning(!isScanning)}
            loading={scanning}
          >
            {isScanning ? 'Đóng camera' : 'Quét QR'}
          </Button>
          
          <Button onClick={handleXemThieu} disabled={chuaQuet === 0}>
            Xem thiếu ({chuaQuet})
          </Button>
          
          <Button onClick={handleXemDu}>
            Xem dư
          </Button>
        </Space>
      </Card>

      {/* QR Scanner */}
      {isScanning && (
        <Card style={{ marginBottom: 16 }}>
          <QrScanner
            onScan={handleQuetQR}
            onError={(error) => message.error('Lỗi camera: ' + error)}
          />
        </Card>
      )}

      {/* Danh sách tài sản */}
      <Card 
        title={`Danh sách tài sản (${danhSachTaiSan.length})`}
        size="small"
      >
        <Spin spinning={loading}>
          {danhSachTaiSan.length === 0 ? (
            <Empty description="Không có tài sản nào" />
          ) : (
            <div style={{ maxHeight: '500px', overflowY: 'auto' }}>
              {danhSachTaiSan.map(taiSan => (
                <TaiSanKiemKeItem
                  key={taiSan.taisanId}
                  taiSan={taiSan}
                  onClick={() => {
                    // Có thể thêm modal chi tiết tài sản
                    console.log('Click tài sản:', taiSan)
                  }}
                />
              ))}
            </div>
          )}
        </Spin>
      </Card>
    </div>
  )
}

export default KiemKeTheoPhong
