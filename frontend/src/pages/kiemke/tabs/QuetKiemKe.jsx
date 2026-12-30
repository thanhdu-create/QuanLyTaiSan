import { useState, useEffect } from 'react'
import { Card, Select, Button, Result, Space, Tag, message, Radio, Grid } from 'antd'
import { QrcodeOutlined, CheckCircleOutlined, CloseCircleOutlined, WarningOutlined } from '@ant-design/icons'
import kiemkeApi from '../../../api/kiemkeApi'
import viTriApi from '../../../api/vitriApi'
import taisanApi from '../../../api/taisanApi'
import QrScanner from '../../../components/QrScanner'
import { KET_QUA_KIEM_KE, KET_QUA_KIEM_KE_LABEL, TRANG_THAI_DOT_KIEM_KE } from '../../../utils/constants'

// QuetKiemKe component - v2.0 with Debug Panel
const { useBreakpoint } = Grid

const QuetKiemKe = ({ selectedDot: initialSelectedDot }) => {
  const [dotKiemKeList, setDotKiemKeList] = useState([])
  const [selectedDot, setSelectedDot] = useState(null)
  const [viTriList, setViTriList] = useState([])
  const [scannedTaiSan, setScannedTaiSan] = useState(null)
  const [ketqua, setKetqua] = useState(null)
  const [vitrithucteId, setVitrithucteId] = useState(null)
  const [loading, setLoading] = useState(false)
  const [isScanning, setIsScanning] = useState(false)
  const [debugInfo, setDebugInfo] = useState([])

  const screens = useBreakpoint()
  const isMobile = screens.xs || screens.sm
  
  const addDebugLog = (type, message, data = null) => {
    const timestamp = new Date().toLocaleTimeString('vi-VN')
    setDebugInfo(prev => [...prev, { type, message, data, timestamp }].slice(-10)) // Giữ 10 log cuối
  }

  useEffect(() => {
    fetchDotKiemKe()
    fetchViTri()
  }, [])

  // Auto-select dot when passed from parent
  useEffect(() => {
    if (initialSelectedDot) {
      setSelectedDot(initialSelectedDot)
      setIsScanning(true) // Auto start scanning when coming from "Bắt đầu kiểm kê"
    }
  }, [initialSelectedDot])

  const fetchDotKiemKe = async () => {
    try {
      const response = await kiemkeApi.getAllDotKiemKe(TRANG_THAI_DOT_KIEM_KE.DANGMO)
      setDotKiemKeList(response.data)
      // Tự động chọn đợt đầu tiên nếu có
      if (response.data && response.data.length > 0) {
        setSelectedDot(response.data[0])
      }
    } catch (error) {
      message.error('Không thể tải danh sách đợt kiểm kê')
    }
  }

  const fetchViTri = async () => {
    try {
      const response = await viTriApi.getAll()
      setViTriList(response.data)
    } catch (error) {
      message.error('Không thể tải danh sách vị trí')
    }
  }

  const handleScan = async (mataisan) => {
    addDebugLog('info', `Bắt đầu quét mã: ${mataisan}`)
    
    if (!selectedDot) {
      message.warning('Vui lòng chọn đợt kiểm kê trước')
      addDebugLog('warning', 'Chưa chọn đợt kiểm kê')
      return
    }

    try {
      setLoading(true)
      setIsScanning(false)
      
      addDebugLog('info', `Gọi API: /tai-san/ma/${mataisan}`)
      
      // Tìm tài sản theo mã
      const response = await taisanApi.getByMa(mataisan)
      
      // Backend trả về { data: TaiSanResponse, message, success }
      const taiSanData = response.data
      
      addDebugLog('success', 'API trả về thành công', {
        fullResponse: response,
        taiSanData: taiSanData,
        mataisan: taiSanData?.mataisan,
        tentaisan: taiSanData?.tentaisan,
        tenloai: taiSanData?.tenloai,
        tenvitri: taiSanData?.tenvitri
      })
      
      console.log('🔍 Full response:', response)
      console.log('🔍 Scanned asset data:', taiSanData)
      console.log('🔍 Asset code:', taiSanData?.mataisan)
      console.log('🔍 Asset name:', taiSanData?.tentaisan)
      
      setScannedTaiSan(taiSanData)
      // Tự động chọn kết quả "Có" sau khi quét thành công
      setKetqua(KET_QUA_KIEM_KE.CO)
      setVitrithucteId(null)
      message.success(`Đã quét: ${taiSanData?.tentaisan || mataisan}`)
    } catch (error) {
      console.error('❌ Error scanning:', error)
      
      addDebugLog('error', 'Lỗi khi quét', {
        message: error?.message,
        status: error?.response?.status,
        statusText: error?.response?.statusText,
        data: error?.response?.data
      })
      
      message.error('Không tìm thấy tài sản với mã: ' + mataisan)
      setScannedTaiSan(null)
    } finally {
      setLoading(false)
    }
  }

  const handleSubmitKiemTra = async () => {
    if (!ketqua) {
      message.warning('Vui lòng chọn kết quả kiểm tra')
      addDebugLog('warning', 'Chưa chọn kết quả kiểm tra')
      return
    }

    if (ketqua === KET_QUA_KIEM_KE.LECHVITRI && !vitrithucteId) {
      message.warning('Vui lòng chọn vị trí thực tế')
      addDebugLog('warning', 'Chưa chọn vị trí thực tế')
      return
    }

    try {
      setLoading(true)
      const payload = {
        dotkiemkeId: selectedDot.dotkiemkeId,
        taisanId: scannedTaiSan.taisanId,
        ketqua: ketqua,
        vitrithucteId: ketqua === KET_QUA_KIEM_KE.LECHVITRI ? vitrithucteId : null,
      }
      
      addDebugLog('info', 'Gửi kết quả kiểm tra', payload)

      await kiemkeApi.kiemTraTaiSan(payload)
      
      addDebugLog('success', 'Lưu kết quả thành công')
      message.success('Lưu kết quả kiểm tra thành công')
      
      // Reset
      setScannedTaiSan(null)
      setKetqua(null)
      setVitrithucteId(null)
      setIsScanning(true)
    } catch (error) {
      addDebugLog('error', 'Lỗi khi lưu kết quả', {
        message: error?.response?.data?.message || error?.message,
        status: error?.response?.status,
        data: error?.response?.data
      })
      message.error(error.response?.data?.message || 'Có lỗi xảy ra')
    } finally {
      setLoading(false)
    }
  }

  const handleReset = () => {
    setScannedTaiSan(null)
    setKetqua(null)
    setVitrithucteId(null)
    setIsScanning(true)
  }

  return (
    <div>
      {/* Debug Panel - Always visible during development */}
      <Card 
        title={
          <Space>
            <WarningOutlined />
            Debug Info ({debugInfo.length} logs)
            <Button size="small" onClick={() => setDebugInfo([])}>Xóa</Button>
          </Space>
        }
        style={{ marginBottom: 16, background: '#fffbe6', borderColor: '#ffe58f' }}
        size="small"
      >
        {debugInfo.length > 0 ? (
          <div style={{ maxHeight: 200, overflowY: 'auto', fontSize: 11, fontFamily: 'monospace' }}>
            {debugInfo.map((log, index) => (
              <div 
                key={index} 
                style={{ 
                  marginBottom: 8, 
                  padding: 6,
                  background: log.type === 'error' ? '#fff2f0' : log.type === 'success' ? '#f6ffed' : '#f0f0f0',
                  borderLeft: `3px solid ${log.type === 'error' ? '#ff4d4f' : log.type === 'success' ? '#52c41a' : '#1890ff'}`,
                  borderRadius: 4
                }}
              >
                <div><strong>[{log.timestamp}] {log.type.toUpperCase()}</strong></div>
                <div>{log.message}</div>
                {log.data && (
                  <pre style={{ margin: 0, fontSize: 10, whiteSpace: 'pre-wrap', wordBreak: 'break-all' }}>
                    {JSON.stringify(log.data, null, 2)}
                  </pre>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div style={{ padding: 8, color: '#999', textAlign: 'center' }}>
            Chưa có log. Thử quét mã QR hoặc lưu kết quả để xem debug info.
          </div>
        )}
      </Card>
      
      <Card style={{ marginBottom: 16 }}>
        <Space direction="vertical" style={{ width: '100%' }} size="large">
          <div>
            <label style={{ marginBottom: 8, display: 'block', fontWeight: 500 }}>
              Chọn đợt kiểm kê:
            </label>
            <Select
              style={{ width: '100%' }}
              placeholder="Chọn đợt kiểm kê đang mở"
              value={selectedDot?.dotkiemkeId}
              onChange={(value) => {
                const dot = dotKiemKeList.find(d => d.dotkiemkeId === value)
                setSelectedDot(dot)
                setScannedTaiSan(null)
                setKetqua(null)
              }}
            >
              {dotKiemKeList.map(dot => (
                <Select.Option key={dot.dotkiemkeId} value={dot.dotkiemkeId}>
                  {dot.tendot} - {dot.tendonvi} ({dot.daKiem}/{dot.tongTaiSan})
                </Select.Option>
              ))}
            </Select>
          </div>

          {selectedDot && (
            <Card type="inner" size="small">
              <Space direction="vertical" size="small" style={{ width: '100%' }}>
                <div style={{ display: isMobile ? 'block' : 'flex', gap: isMobile ? 4 : 16 }}>
                  <div><strong>Đợt:</strong> {selectedDot.tendot}</div>
                  <div><strong>Đơn vị:</strong> {selectedDot.tendonvi}</div>
                </div>
                <div><strong>Tiến độ:</strong> {selectedDot.daKiem}/{selectedDot.tongTaiSan} tài sản</div>
              </Space>
            </Card>
          )}
        </Space>
      </Card>

      {selectedDot && !scannedTaiSan && (
        <Card>
          <div style={{ textAlign: 'center', padding: isMobile ? '20px 10px' : '40px 20px' }}>
            {!isScanning ? (
              <>
                <QrcodeOutlined style={{ fontSize: isMobile ? 48 : 64, color: '#1890ff', marginBottom: 16 }} />
                <h3 style={{ fontSize: isMobile ? 18 : 24 }}>Sẵn sàng quét mã QR</h3>
                <p style={{ fontSize: isMobile ? 14 : 16 }}>Nhấn nút bên dưới để bắt đầu quét</p>
                <Button 
                  type="primary" 
                  size={isMobile ? 'large' : 'large'}
                  icon={<QrcodeOutlined />}
                  onClick={() => setIsScanning(true)}
                  style={isMobile ? { width: '100%', height: 48, fontSize: 16 } : {}}
                >
                  Bắt đầu quét
                </Button>
              </>
            ) : (
              <div style={{ 
                backgroundColor: '#000',
                padding: isMobile ? '20px 10px' : '20px',
                borderRadius: '8px',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                minHeight: isMobile ? '400px' : '500px',
                justifyContent: 'center'
              }}>
                <div style={{ width: '100%', maxWidth: '500px', margin: '0 auto' }}>
                  <QrScanner
                    onScan={handleScan}
                    onError={(error) => message.error('Lỗi camera: ' + error)}
                  />
                </div>
                <Button 
                  type="primary"
                  danger
                  size={isMobile ? 'large' : 'middle'}
                  style={isMobile ? { 
                    marginTop: 20, 
                    width: '90%', 
                    maxWidth: 300,
                    height: 48,
                    fontSize: 16
                  } : { marginTop: 20 }}
                  onClick={() => setIsScanning(false)}
                >
                  Dừng quét
                </Button>
              </div>
            )}
          </div>
        </Card>
      )}

      {scannedTaiSan && (
        <Card title="Thông tin tài sản">
          <Space direction="vertical" style={{ width: '100%' }} size="large">
            <Card type="inner">
              <Space direction="vertical" style={{ width: '100%' }}>
                <div><strong>Mã tài sản:</strong> {scannedTaiSan.mataisan}</div>
                <div><strong>Tên tài sản:</strong> {scannedTaiSan.tentaisan}</div>
                <div><strong>Loại:</strong> {scannedTaiSan.tenloai}</div>
                <div><strong>Vị trí đăng ký:</strong> {scannedTaiSan.tenvitri || 'Chưa có'}</div>
                <div><strong>Đơn vị:</strong> {scannedTaiSan.tendonvi || 'Chưa có'}</div>
              </Space>
            </Card>

            <div>
              <label style={{ marginBottom: 8, display: 'block', fontWeight: 500, fontSize: isMobile ? 16 : 14 }}>
                Kết quả kiểm tra: <span style={{ color: 'red' }}>*</span>
              </label>
              <Radio.Group 
                value={ketqua} 
                onChange={(e) => setKetqua(e.target.value)}
                style={{ width: '100%' }}
                size={isMobile ? 'large' : 'middle'}
              >
                <Space direction="vertical" style={{ width: '100%' }} size={isMobile ? 'large' : 'middle'}>
                  <Radio 
                    value={KET_QUA_KIEM_KE.CO}
                    style={isMobile ? { 
                      padding: '12px', 
                      border: '1px solid #d9d9d9', 
                      borderRadius: 6,
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center'
                    } : {}}
                  >
                    <CheckCircleOutlined style={{ color: '#52c41a', fontSize: isMobile ? 18 : 14 }} /> {KET_QUA_KIEM_KE_LABEL.CO}
                  </Radio>
                  <Radio 
                    value={KET_QUA_KIEM_KE.LECHVITRI}
                    style={isMobile ? { 
                      padding: '12px', 
                      border: '1px solid #d9d9d9', 
                      borderRadius: 6,
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center'
                    } : {}}
                  >
                    <WarningOutlined style={{ color: '#faad14', fontSize: isMobile ? 18 : 14 }} /> {KET_QUA_KIEM_KE_LABEL.LECHVITRI}
                  </Radio>
                  <Radio 
                    value={KET_QUA_KIEM_KE.THIEU}
                    style={isMobile ? { 
                      padding: '12px', 
                      border: '1px solid #d9d9d9', 
                      borderRadius: 6,
                      width: '100%',
                      display: 'flex',
                      alignItems: 'center'
                    } : {}}
                  >
                    <CloseCircleOutlined style={{ color: '#ff4d4f', fontSize: isMobile ? 18 : 14 }} /> {KET_QUA_KIEM_KE_LABEL.THIEU}
                  </Radio>
                </Space>
              </Radio.Group>
            </div>

            {ketqua === KET_QUA_KIEM_KE.LECHVITRI && (
              <div>
                <label style={{ marginBottom: 8, display: 'block', fontWeight: 500, fontSize: isMobile ? 16 : 14 }}>
                  Vị trí thực tế: <span style={{ color: 'red' }}>*</span>
                </label>
                <Select
                  style={{ width: '100%' }}
                  size={isMobile ? 'large' : 'middle'}
                  placeholder="Chọn vị trí thực tế tìm thấy"
                  value={vitrithucteId}
                  onChange={setVitrithucteId}
                  showSearch
                  optionFilterProp="children"
                  filterOption={(input, option) =>
                    (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                  }
                >
                  {viTriList.map(vt => (
                    <Select.Option 
                      key={vt.vitriId} 
                      value={vt.vitriId}
                      label={`${vt.tenvitri} - ${vt.donvi?.tendonvi || ''}`}
                    >
                      {vt.tenvitri} - {vt.donvi?.tendonvi || ''}
                    </Select.Option>
                  ))}
                </Select>
              </div>
            )}

            <Space style={{ width: '100%', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
              <Button 
                onClick={handleReset}
                size={isMobile ? 'large' : 'middle'}
                style={isMobile ? { flex: 1, minWidth: 120, height: 48 } : {}}
              >
                Quét lại
              </Button>
              <Button 
                type="primary" 
                loading={loading}
                onClick={handleSubmitKiemTra}
                size={isMobile ? 'large' : 'middle'}
                style={isMobile ? { flex: 1, minWidth: 120, height: 48 } : {}}
              >
                Lưu kết quả
              </Button>
            </Space>
          </Space>
        </Card>
      )}
    </div>
  )
}

export default QuetKiemKe

