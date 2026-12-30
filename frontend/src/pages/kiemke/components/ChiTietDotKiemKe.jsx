import { useState, useEffect } from 'react'
import { Modal, Tag, Space, Spin, message, Card, Row, Col, Statistic, Progress, Button, Radio, Select, Grid, Descriptions, Collapse, Badge, Table } from 'antd'
import { CheckCircleOutlined, CloseCircleOutlined, WarningOutlined, QuestionCircleOutlined, FileTextOutlined, QrcodeOutlined, EyeOutlined, DownOutlined, FilePdfOutlined, DownloadOutlined, FileWordOutlined, AppstoreOutlined, PieChartOutlined } from '@ant-design/icons'
import kiemkeApi from '../../../api/kiemkeApi'
import taisanApi from '../../../api/taisanApi'
import viTriApi from '../../../api/vitriApi'
import QrScanner from '../../../components/QrScanner'
import { KET_QUA_KIEM_KE, KET_QUA_KIEM_KE_LABEL, KET_QUA_KIEM_KE_COLOR } from '../../../utils/constants'
import dayjs from 'dayjs'

const { useBreakpoint } = Grid

const ChiTietDotKiemKe = ({ visible, dotKiemKe, onClose, onBatDauKiemKe }) => {
  const [data, setData] = useState([])
  const [loading, setLoading] = useState(false)
  const [isScanning, setIsScanning] = useState(false)
  const [scannedTaiSan, setScannedTaiSan] = useState(null)
  const [ketqua, setKetqua] = useState(null)
  const [vitrithucteId, setVitrithucteId] = useState(null)
  const [viTriList, setViTriList] = useState([])
  const [saving, setSaving] = useState(false)
  const [selectedTaiSan, setSelectedTaiSan] = useState(null)
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false)
  const [filterKetQua, setFilterKetQua] = useState('ALL') // ALL, CHUAKIEM, CO, LECHVITRI, THIEU
  const [exporting, setExporting] = useState(false)
  const [debugInfo, setDebugInfo] = useState([])
  const [isLoaiTaiSanModalOpen, setIsLoaiTaiSanModalOpen] = useState(false)
  
  const screens = useBreakpoint()
  const isMobile = screens.xs || screens.sm
  const isTablet = screens.md && !screens.lg

  const addDebugLog = (type, message, data = null) => {
    const timestamp = new Date().toLocaleTimeString('vi-VN')
    setDebugInfo(prev => [...prev, { type, message, data, timestamp }].slice(-10))
  }

  useEffect(() => {
    if (visible && dotKiemKe) {
      fetchChiTiet()
      fetchViTri()
    }
  }, [visible, dotKiemKe])

  const fetchChiTiet = async () => {
    try {
      setLoading(true)
      const response = await kiemkeApi.getChiTietKiemKe(dotKiemKe.dotkiemkeId)
      setData(response.data)
    } catch (error) {
      message.error('Không thể tải chi tiết kiểm kê')
    } finally {
      setLoading(false)
    }
  }

  const fetchViTri = async () => {
    try {
      const response = await viTriApi.getAll()
      setViTriList(response.data)
    } catch (error) {
      console.error('Không thể tải danh sách vị trí')
    }
  }

  const handleScan = async (mataisan) => {
    addDebugLog('info', `Bắt đầu quét mã: ${mataisan}`)
    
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
      
      setScannedTaiSan(taiSanData)
      setKetqua(KET_QUA_KIEM_KE.CO) // Auto-select "Có"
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
      setSaving(true)
      const payload = {
        dotkiemkeId: dotKiemKe.dotkiemkeId,
        taisanId: scannedTaiSan.taisanId,
        ketqua: ketqua,
        vitrithucteId: ketqua === KET_QUA_KIEM_KE.LECHVITRI ? vitrithucteId : null,
      }
      
      addDebugLog('info', 'Gửi kết quả kiểm tra', payload)

      await kiemkeApi.kiemTraTaiSan(payload)
      
      addDebugLog('success', 'Lưu kết quả thành công')
      message.success('Lưu kết quả kiểm tra thành công')
      
      // Reset và refresh data
      setScannedTaiSan(null)
      setKetqua(null)
      setVitrithucteId(null)
      setIsScanning(true)
      fetchChiTiet() // Reload danh sách
    } catch (error) {
      addDebugLog('error', 'Lỗi khi lưu kết quả', {
        message: error?.response?.data?.message || error?.message,
        status: error?.response?.status,
        data: error?.response?.data
      })
      message.error(error.response?.data?.message || 'Có lỗi xảy ra')
    } finally {
      setSaving(false)
    }
  }

  const handleReset = () => {
    setScannedTaiSan(null)
    setKetqua(null)
    setVitrithucteId(null)
    setIsScanning(true)
  }

  const handleCloseScanner = () => {
    setIsScanning(false)
    setScannedTaiSan(null)
    setKetqua(null)
    setVitrithucteId(null)
  }

  const handleViewTaiSanDetail = (record) => {
    setSelectedTaiSan(record)
    setIsDetailModalOpen(true)
  }

  const handleExportWord = async () => {
    try {
      setExporting(true)
      const response = await kiemkeApi.exportDotKiemKeToWord(dotKiemKe.dotkiemkeId)
      
      // Tạo blob từ response
      const blob = new Blob([response], { 
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' 
      })
      
      // Tạo URL và download
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `BaoCaoKiemKe_${dotKiemKe.tendot.replace(/[^a-zA-Z0-9]/g, '_')}.docx`
      document.body.appendChild(link)
      link.click()
      
      // Cleanup
      window.URL.revokeObjectURL(url)
      document.body.removeChild(link)
      
      message.success('Xuất báo cáo thành công')
    } catch (error) {
      message.error('Không thể xuất báo cáo: ' + (error.response?.data?.message || error.message))
    } finally {
      setExporting(false)
    }
  }

  // Lọc dữ liệu theo kết quả
  const filteredData = data.filter(record => {
    if (filterKetQua === 'ALL') return true
    if (filterKetQua === 'CHUAKIEM') return !record.ketqua
    return record.ketqua === filterKetQua
  })

  // Render từng panel trong Collapse
  const renderCollapsePanel = (record, index) => {
    const getStatusIcon = (ketqua) => {
      if (!ketqua) return <QuestionCircleOutlined style={{ color: '#d9d9d9' }} />
      const icons = {
        [KET_QUA_KIEM_KE.CO]: <CheckCircleOutlined style={{ color: '#52c41a' }} />,
        [KET_QUA_KIEM_KE.LECHVITRI]: <WarningOutlined style={{ color: '#faad14' }} />,
        [KET_QUA_KIEM_KE.THIEU]: <CloseCircleOutlined style={{ color: '#ff4d4f' }} />,
      }
      return icons[ketqua]
    }

    const getStatusTag = (ketqua) => {
      if (!ketqua) {
        return <Tag icon={<QuestionCircleOutlined />} color="default">Chưa kiểm</Tag>
      }
      const icon = {
        [KET_QUA_KIEM_KE.CO]: <CheckCircleOutlined />,
        [KET_QUA_KIEM_KE.LECHVITRI]: <WarningOutlined />,
        [KET_QUA_KIEM_KE.THIEU]: <CloseCircleOutlined />,
      }[ketqua]
      return (
        <Tag icon={icon} color={KET_QUA_KIEM_KE_COLOR[ketqua]}>
          {KET_QUA_KIEM_KE_LABEL[ketqua]}
        </Tag>
      )
    }

    const header = (
      <Space style={{ width: '100%', justifyContent: 'space-between' }}>
        <Space>
          {getStatusIcon(record.ketqua)}
          <span style={{ fontWeight: 500 }}>
            #{index + 1}. {record.mataisan}
          </span>
          {!isMobile && <span style={{ color: '#666' }}>- {record.tentaisan}</span>}
        </Space>
        {getStatusTag(record.ketqua)}
      </Space>
    )

    const content = (
      <Descriptions bordered size="small" column={isMobile ? 1 : 2}>
        <Descriptions.Item label="Mã tài sản" span={isMobile ? 1 : 2}>
          <strong style={{ color: '#1890ff' }}>{record.mataisan}</strong>
        </Descriptions.Item>
        <Descriptions.Item label="Tên tài sản" span={isMobile ? 1 : 2}>
          {record.tentaisan}
        </Descriptions.Item>
        <Descriptions.Item label="Loại tài sản">
          {record.tenloai}
        </Descriptions.Item>
        <Descriptions.Item label="Vị trí đăng ký">
          <div>
            <div>{record.tenvitri || '-'}</div>
            <div style={{ fontSize: 12, color: '#888' }}>{record.tendonvi || '-'}</div>
          </div>
        </Descriptions.Item>
        <Descriptions.Item label="Kết quả kiểm tra">
          {getStatusTag(record.ketqua)}
        </Descriptions.Item>
        {record.ketqua === KET_QUA_KIEM_KE.LECHVITRI && (
          <Descriptions.Item label="Vị trí thực tế">
            <div>
              <div>{record.tenvitrithucte || '-'}</div>
              <div style={{ fontSize: 12, color: '#888' }}>{record.tendonvithucte || '-'}</div>
            </div>
          </Descriptions.Item>
        )}
        {record.hotennguoikiem && (
          <>
            <Descriptions.Item label="Người kiểm">
              {record.hotennguoikiem}
            </Descriptions.Item>
            <Descriptions.Item label="Thời gian kiểm">
              {dayjs(record.thoigiankiem).format('DD/MM/YYYY HH:mm')}
            </Descriptions.Item>
          </>
        )}
      </Descriptions>
    )

    return {
      key: record.chitietkiemkeId,
      label: header,
      children: content,
      style: {
        marginBottom: 8,
      }
    }
  }

  // Tính toán thống kê
  const chuaKiem = (dotKiemKe?.tongTaiSan || 0) - (dotKiemKe?.daKiem || 0)
  const tyLeHoanThanh = dotKiemKe?.tongTaiSan > 0 
    ? Math.round((dotKiemKe?.daKiem / dotKiemKe?.tongTaiSan) * 100) 
    : 0
  const tyLeCo = dotKiemKe?.tongTaiSan > 0
    ? Math.round((dotKiemKe?.coMatDungViTri / dotKiemKe?.tongTaiSan) * 100)
    : 0

  // Tính toán thống kê theo loại tài sản
  const thongKeTheoLoai = () => {
    const loaiMap = {}
    
    data.forEach(item => {
      const tenloai = item.tenloai || 'Chưa phân loại'
      
      if (!loaiMap[tenloai]) {
        loaiMap[tenloai] = {
          tenloai,
          tongSo: 0,
          daKiem: 0,
          co: 0,
          lechViTri: 0,
          thieu: 0,
          chuaKiem: 0
        }
      }
      
      loaiMap[tenloai].tongSo++
      
      if (item.ketqua) {
        loaiMap[tenloai].daKiem++
        if (item.ketqua === KET_QUA_KIEM_KE.CO) {
          loaiMap[tenloai].co++
        } else if (item.ketqua === KET_QUA_KIEM_KE.LECHVITRI) {
          loaiMap[tenloai].lechViTri++
        } else if (item.ketqua === KET_QUA_KIEM_KE.THIEU) {
          loaiMap[tenloai].thieu++
        }
      } else {
        loaiMap[tenloai].chuaKiem++
      }
    })
    
    return Object.values(loaiMap).sort((a, b) => b.tongSo - a.tongSo)
  }

  const thongKeLoaiData = thongKeTheoLoai()
  
  // Debug: Log để kiểm tra
  console.log('🔍 ChiTietDotKiemKe - Footer được render')
  console.log('📊 Thống kê theo loại data:', thongKeLoaiData)
  
  // Render component

  // Columns cho bảng thống kê theo loại
  const loaiTaiSanColumns = [
    {
      title: '#',
      key: 'index',
      width: 50,
      render: (_, __, index) => index + 1,
      align: 'center'
    },
    {
      title: 'Loại tài sản',
      dataIndex: 'tenloai',
      key: 'tenloai',
      ellipsis: true,
      render: (text) => <strong>{text}</strong>
    },
    {
      title: 'Tổng',
      dataIndex: 'tongSo',
      key: 'tongSo',
      width: isMobile ? 60 : 80,
      align: 'center',
      render: (val) => <Tag color="blue">{val}</Tag>
    },
    {
      title: 'Đã kiểm',
      dataIndex: 'daKiem',
      key: 'daKiem',
      width: isMobile ? 70 : 90,
      align: 'center',
      render: (val, record) => {
        const percent = record.tongSo > 0 ? Math.round((val / record.tongSo) * 100) : 0
        return (
          <div>
            <div><Tag color="green">{val}</Tag></div>
            {!isMobile && <div style={{ fontSize: 11, color: '#52c41a' }}>{percent}%</div>}
          </div>
        )
      }
    },
    {
      title: 'Có',
      dataIndex: 'co',
      key: 'co',
      width: isMobile ? 50 : 70,
      align: 'center',
      render: (val) => val > 0 ? <Tag color="success" icon={<CheckCircleOutlined />}>{val}</Tag> : <span style={{ color: '#ccc' }}>0</span>
    },
    {
      title: 'Lệch VT',
      dataIndex: 'lechViTri',
      key: 'lechViTri',
      width: isMobile ? 70 : 90,
      align: 'center',
      render: (val) => val > 0 ? <Tag color="warning" icon={<WarningOutlined />}>{val}</Tag> : <span style={{ color: '#ccc' }}>0</span>
    },
    {
      title: 'Thiếu',
      dataIndex: 'thieu',
      key: 'thieu',
      width: isMobile ? 60 : 70,
      align: 'center',
      render: (val) => val > 0 ? <Tag color="error" icon={<CloseCircleOutlined />}>{val}</Tag> : <span style={{ color: '#ccc' }}>0</span>
    }
  ]

  return (
    <Modal
      title={isMobile ? dotKiemKe?.tendot : `Chi tiết: ${dotKiemKe?.tendot}`}
      open={visible}
      onCancel={onClose}
      footer={
        <Space style={{ width: '100%', justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <Space>
            <Button onClick={onClose}>Đóng</Button>
            <Button
              icon={<PieChartOutlined />}
              onClick={() => setIsLoaiTaiSanModalOpen(true)}
            >
              {isMobile ? 'Thống kê' : 'Thống kê theo loại'}
            </Button>
          </Space>
          <Button
            type="primary"
            icon={<FileWordOutlined />}
            onClick={handleExportWord}
            loading={exporting}
          >
            {isMobile ? 'In' : 'In báo cáo'}
          </Button>
        </Space>
      }
      width={isMobile ? '95%' : isTablet ? '85%' : 900}
      centered
      styles={isMobile ? { body: { padding: '12px', maxHeight: 'calc(100vh - 120px)', overflowY: 'auto' } } : undefined}
    >
      <Spin spinning={loading}>
        {/* Debug Panel */}
        <Card 
          title={
            <Space>
              <WarningOutlined />
              Debug Info ({debugInfo.length} logs)
              <Button size="small" onClick={() => setDebugInfo([])}>Xóa</Button>
            </Space>
          }
          style={{ marginBottom: isMobile ? 12 : 16, background: '#fffbe6', borderColor: '#ffe58f' }}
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
        
        {/* Thông tin đợt kiểm kê */}
        <Card 
          size="small" 
          style={{ 
            marginBottom: isMobile ? 12 : 16,
            background: '#fff',
            border: '1px solid #e8e8e8',
            boxShadow: '0 2px 8px rgba(0,0,0,0.08)'
          }}
        >
          <Descriptions 
            size="small" 
            column={isMobile ? 1 : 2} 
            bordered
            labelStyle={{ 
              background: '#fafafa',
              fontWeight: 500
            }}
          >
            <Descriptions.Item label="Tên đợt kiểm kê" span={isMobile ? 1 : 2}>
              <strong style={{ fontSize: 15, color: '#1890ff' }}>{dotKiemKe?.tendot}</strong>
            </Descriptions.Item>
            <Descriptions.Item label="Đơn vị">
              {dotKiemKe?.tendonvi}
            </Descriptions.Item>
            <Descriptions.Item label="Trạng thái">
              <Tag 
                color={dotKiemKe?.trangthai === 'DANGMO' ? 'success' : 'default'}
                style={{ fontWeight: 500 }}
              >
                {dotKiemKe?.trangthai === 'DANGMO' ? '● Đang mở' : '● Đã đóng'}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Ngày bắt đầu">
              {dotKiemKe?.ngaybatdau ? dayjs(dotKiemKe.ngaybatdau).format('DD/MM/YYYY') : '-'}
            </Descriptions.Item>
            <Descriptions.Item label="Ngày kết thúc">
              {dotKiemKe?.ngayketthuc ? dayjs(dotKiemKe.ngayketthuc).format('DD/MM/YYYY') : '-'}
            </Descriptions.Item>
          </Descriptions>
        </Card>

        {/* Thống kê tổng quan - Responsive Grid */}
        <Row gutter={[8, 8]} style={{ marginBottom: isMobile ? 12 : 24 }}>
          <Col xs={12} sm={12} md={6} lg={6}>
            <Card 
              size="small"
              style={{ 
                background: '#fff',
                border: '1px solid #d9d9d9',
                boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)'
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.12)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)'
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.08)'
              }}
            >
              <Statistic
                title="Tổng TS"
                value={dotKiemKe?.tongTaiSan || 0}
                prefix={<FileTextOutlined />}
                valueStyle={{ color: '#1890ff', fontSize: isMobile ? 20 : 24, fontWeight: 600 }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={12} md={6} lg={6}>
            <Card 
              size="small"
              style={{ 
                background: '#fff',
                border: '1px solid #d9d9d9',
                boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)'
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.12)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)'
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.08)'
              }}
            >
              <Statistic
                title="Đã kiểm"
                value={dotKiemKe?.daKiem || 0}
                suffix={<span style={{ fontSize: 14, color: '#8c8c8c' }}>/ {dotKiemKe?.tongTaiSan || 0}</span>}
                valueStyle={{ color: '#52c41a', fontSize: isMobile ? 20 : 24, fontWeight: 600 }}
              />
              <Progress 
                percent={tyLeHoanThanh} 
                size="small" 
                strokeColor="#52c41a"
                style={{ marginTop: 8 }}
                showInfo={false}
              />
            </Card>
          </Col>
          <Col xs={12} sm={12} md={6} lg={6}>
            <Card 
              size="small"
              style={{ 
                background: '#fff',
                border: '1px solid #d9d9d9',
                boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)'
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.12)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)'
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.08)'
              }}
            >
              <Statistic
                title="Chưa kiểm"
                value={chuaKiem}
                valueStyle={{ color: '#8c8c8c', fontSize: isMobile ? 20 : 24, fontWeight: 600 }}
              />
            </Card>
          </Col>
          <Col xs={12} sm={12} md={6} lg={6}>
            <Card 
              size="small"
              style={{ 
                background: '#fff',
                border: '1px solid #d9d9d9',
                boxShadow: '0 2px 8px rgba(0,0,0,0.08)',
                transition: 'all 0.3s ease'
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.transform = 'translateY(-4px)'
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.12)'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.transform = 'translateY(0)'
                e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.08)'
              }}
            >
              <Statistic
                title="Tỷ lệ chính xác"
                value={tyLeCo}
                suffix="%"
                valueStyle={{ 
                  color: tyLeCo >= 95 ? '#52c41a' : tyLeCo >= 80 ? '#faad14' : '#ff4d4f',
                  fontSize: isMobile ? 20 : 24,
                  fontWeight: 600
                }}
              />
              {!isMobile && (
                <div style={{ fontSize: 11, color: '#8c8c8c', marginTop: 4 }}>
                  Có đúng vị trí / Tổng số
                </div>
              )}
            </Card>
          </Col>
        </Row>

        {/* Kết quả chi tiết - Vertical on mobile */}
        <Row gutter={[8, 8]} style={{ marginBottom: isMobile ? 12 : 24 }}>
          <Col xs={24} sm={24} md={8}>
            <Card 
              size="small"
              style={{ 
                background: '#f6ffed',
                border: '1px solid #b7eb8f',
                borderRadius: 8,
                transition: 'all 0.3s ease'
              }}
              hoverable
            >
              <Space>
                <CheckCircleOutlined style={{ fontSize: isMobile ? 24 : 28, color: '#52c41a' }} />
                <div>
                  <div style={{ fontSize: isMobile ? 18 : 22, fontWeight: 600, color: '#52c41a' }}>
                    {dotKiemKe?.coMatDungViTri || 0}
                  </div>
                  <div style={{ fontSize: 12, color: '#389e0d' }}>Có (đúng vị trí)</div>
                </div>
              </Space>
            </Card>
          </Col>
          <Col xs={12} sm={12} md={8}>
            <Card 
              size="small"
              style={{ 
                background: '#fffbe6',
                border: '1px solid #ffe58f',
                borderRadius: 8,
                transition: 'all 0.3s ease'
              }}
              hoverable
            >
              <Space>
                <WarningOutlined style={{ fontSize: isMobile ? 24 : 28, color: '#faad14' }} />
                <div>
                  <div style={{ fontSize: isMobile ? 18 : 22, fontWeight: 600, color: '#faad14' }}>
                    {dotKiemKe?.coMatLechViTri || 0}
                  </div>
                  <div style={{ fontSize: 12, color: '#d48806' }}>Lệch vị trí</div>
                </div>
              </Space>
            </Card>
          </Col>
          <Col xs={12} sm={12} md={8}>
            <Card 
              size="small"
              style={{ 
                background: '#fff1f0',
                border: '1px solid #ffccc7',
                borderRadius: 8,
                transition: 'all 0.3s ease'
              }}
              hoverable
            >
              <Space>
                <CloseCircleOutlined style={{ fontSize: isMobile ? 24 : 28, color: '#ff4d4f' }} />
                <div>
                  <div style={{ fontSize: isMobile ? 18 : 22, fontWeight: 600, color: '#ff4d4f' }}>
                    {dotKiemKe?.thieu || 0}
                  </div>
                  <div style={{ fontSize: 12, color: '#cf1322' }}>Thiếu</div>
                </div>
              </Space>
            </Card>
          </Col>
        </Row>

        {/* Nút quét QR */}
        {dotKiemKe?.trangthai === 'DANGMO' && !isScanning && !scannedTaiSan && (
          <Card 
            style={{ 
              marginBottom: isMobile ? 12 : 16, 
              textAlign: 'center', 
              background: '#e6f7ff',
              border: '1px solid #91d5ff',
              borderRadius: 8
            }}
          >
            <Button 
              type="primary" 
              size="large"
              icon={<QrcodeOutlined />}
              onClick={() => setIsScanning(true)}
              block={isMobile}
              style={{
                height: 44,
                fontSize: 15,
                fontWeight: 500
              }}
            >
              Quét QR để kiểm kê
            </Button>
          </Card>
        )}

        {/* QR Scanner - Responsive, không che nav */}
        {isScanning && !scannedTaiSan && (
          <Card 
            style={{ 
              marginBottom: isMobile ? 12 : 16,
              background: '#000',
            }}
          >
            <div style={{ 
              textAlign: 'center',
              minHeight: isMobile ? '300px' : '400px',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
            }}>
              <div style={{ 
                width: '100%',
                maxWidth: '500px',
                margin: '0 auto',
              }}>
                <QrScanner
                  onScan={handleScan}
                  onError={(error) => message.error('Lỗi camera: ' + error)}
                />
              </div>
              <Button 
                style={{ marginTop: 16 }}
                onClick={handleCloseScanner}
                size={isMobile ? 'large' : 'middle'}
                type="primary"
                danger
              >
                Đóng camera
              </Button>
            </div>
          </Card>
        )}

        {/* Form kiểm tra tài sản - Responsive */}
        {scannedTaiSan && (
          <Card title="Thông tin tài sản" size="small" style={{ marginBottom: isMobile ? 12 : 16 }}>
            <Space direction="vertical" style={{ width: '100%' }} size={isMobile ? 'small' : 'large'}>
              <Descriptions bordered size="small" column={1}>
                <Descriptions.Item label="Mã tài sản">
                  <strong style={{ color: '#1890ff' }}>{scannedTaiSan.mataisan}</strong>
                </Descriptions.Item>
                <Descriptions.Item label="Tên tài sản">
                  {scannedTaiSan.tentaisan}
                </Descriptions.Item>
                <Descriptions.Item label="Loại tài sản">
                  {scannedTaiSan.tenloai}
                </Descriptions.Item>
                <Descriptions.Item label="Vị trí đăng ký">
                  {scannedTaiSan.tenvitri || <span style={{ color: '#ccc' }}>Chưa có</span>}
                </Descriptions.Item>
                <Descriptions.Item label="Đơn vị">
                  {scannedTaiSan.tendonvi || <span style={{ color: '#ccc' }}>Chưa có</span>}
                </Descriptions.Item>
              </Descriptions>

              <div>
                <label style={{ marginBottom: 8, display: 'block', fontWeight: 500 }}>
                  Kết quả kiểm tra: <span style={{ color: 'red' }}>*</span>
                </label>
                <Radio.Group 
                  value={ketqua} 
                  onChange={(e) => setKetqua(e.target.value)}
                  style={{ width: '100%' }}
                  size={isMobile ? 'large' : 'middle'}
                >
                  <Space direction="vertical" style={{ width: '100%' }}>
                    <Radio value={KET_QUA_KIEM_KE.CO}>
                      <CheckCircleOutlined style={{ color: '#52c41a' }} /> {KET_QUA_KIEM_KE_LABEL.CO}
                    </Radio>
                    <Radio value={KET_QUA_KIEM_KE.LECHVITRI}>
                      <WarningOutlined style={{ color: '#faad14' }} /> {KET_QUA_KIEM_KE_LABEL.LECHVITRI}
                    </Radio>
                    <Radio value={KET_QUA_KIEM_KE.THIEU}>
                      <CloseCircleOutlined style={{ color: '#ff4d4f' }} /> {KET_QUA_KIEM_KE_LABEL.THIEU}
                    </Radio>
                  </Space>
                </Radio.Group>
              </div>

              {ketqua === KET_QUA_KIEM_KE.LECHVITRI && (
                <div>
                  <label style={{ marginBottom: 8, display: 'block', fontWeight: 500 }}>
                    Vị trí thực tế: <span style={{ color: 'red' }}>*</span>
                  </label>
                  <Select
                    style={{ width: '100%' }}
                    placeholder="Chọn vị trí thực tế"
                    value={vitrithucteId}
                    onChange={setVitrithucteId}
                    showSearch
                    size={isMobile ? 'large' : 'middle'}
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

              <Space style={{ width: '100%', justifyContent: 'flex-end' }} size="small">
                <Button onClick={handleReset} size={isMobile ? 'large' : 'middle'}>
                  Quét lại
                </Button>
                <Button 
                  type="primary" 
                  loading={saving}
                  onClick={handleSubmitKiemTra}
                  size={isMobile ? 'large' : 'middle'}
                >
                  Lưu kết quả
                </Button>
              </Space>
            </Space>
          </Card>
        )}

        {/* Bảng chi tiết - Dạng Collapse/Accordion */}
        <div style={{ marginBottom: 16 }}>
          <div style={{ 
            display: 'flex', 
            justifyContent: 'space-between', 
            alignItems: 'center',
            marginBottom: 12,
            padding: '10px 16px',
            background: '#fafafa',
            borderRadius: 6,
            border: '1px solid #e8e8e8'
          }}>
            <strong style={{ fontSize: 14, color: '#262626' }}>
              Danh sách tài sản ({filteredData.length})
            </strong>
            <Select
              value={filterKetQua}
              onChange={setFilterKetQua}
              style={{ width: isMobile ? 150 : 200 }}
              size="small"
            >
              <Select.Option value="ALL">
                Tất cả ({data.length})
              </Select.Option>
              <Select.Option value="CHUAKIEM">
                <QuestionCircleOutlined /> Chưa kiểm ({data.filter(d => !d.ketqua).length})
              </Select.Option>
              <Select.Option value={KET_QUA_KIEM_KE.CO}>
                <CheckCircleOutlined style={{ color: '#52c41a' }} /> Có ({data.filter(d => d.ketqua === KET_QUA_KIEM_KE.CO).length})
              </Select.Option>
              <Select.Option value={KET_QUA_KIEM_KE.LECHVITRI}>
                <WarningOutlined style={{ color: '#faad14' }} /> Lệch vị trí ({data.filter(d => d.ketqua === KET_QUA_KIEM_KE.LECHVITRI).length})
              </Select.Option>
              <Select.Option value={KET_QUA_KIEM_KE.THIEU}>
                <CloseCircleOutlined style={{ color: '#ff4d4f' }} /> Thiếu ({data.filter(d => d.ketqua === KET_QUA_KIEM_KE.THIEU).length})
              </Select.Option>
            </Select>
          </div>

          <Collapse
            items={filteredData.map((record, index) => renderCollapsePanel(record, index))}
            expandIcon={({ isActive }) => <DownOutlined rotate={isActive ? 180 : 0} />}
            style={{ 
              maxHeight: isMobile ? 'none' : '500px', 
              overflowY: 'auto',
              background: '#fff'
            }}
          />
        </div>
      </Spin>

      {/* Modal chi tiết tài sản */}
      <Modal
        title={
          <Space>
            <FileTextOutlined />
            <span>Chi tiết tài sản</span>
          </Space>
        }
        open={isDetailModalOpen}
        onCancel={() => {
          setIsDetailModalOpen(false)
          setSelectedTaiSan(null)
        }}
        footer={
          <Button onClick={() => {
            setIsDetailModalOpen(false)
            setSelectedTaiSan(null)
          }}>
            Đóng
          </Button>
        }
        width={isMobile ? '95%' : 600}
        centered
      >
        {selectedTaiSan && (
          <Descriptions bordered size="small" column={1}>
            <Descriptions.Item label="Mã tài sản">
              <strong>{selectedTaiSan.mataisan}</strong>
            </Descriptions.Item>
            <Descriptions.Item label="Tên tài sản">
              {selectedTaiSan.tentaisan}
            </Descriptions.Item>
            <Descriptions.Item label="Loại tài sản">
              {selectedTaiSan.tenloai}
            </Descriptions.Item>
            <Descriptions.Item label="Vị trí đăng ký">
              <div>
                <div>{selectedTaiSan.tenvitri || '-'}</div>
                <div style={{ fontSize: 12, color: '#888' }}>
                  {selectedTaiSan.tendonvi || '-'}
                </div>
              </div>
            </Descriptions.Item>
            <Descriptions.Item label="Kết quả kiểm kê">
              {!selectedTaiSan.ketqua ? (
                <Tag icon={<QuestionCircleOutlined />} color="default">
                  Chưa kiểm
                </Tag>
              ) : (
                <Tag 
                  icon={{
                    [KET_QUA_KIEM_KE.CO]: <CheckCircleOutlined />,
                    [KET_QUA_KIEM_KE.LECHVITRI]: <WarningOutlined />,
                    [KET_QUA_KIEM_KE.THIEU]: <CloseCircleOutlined />,
                  }[selectedTaiSan.ketqua]} 
                  color={KET_QUA_KIEM_KE_COLOR[selectedTaiSan.ketqua]}
                >
                  {KET_QUA_KIEM_KE_LABEL[selectedTaiSan.ketqua]}
                </Tag>
              )}
            </Descriptions.Item>
            {selectedTaiSan.ketqua === KET_QUA_KIEM_KE.LECHVITRI && (
              <Descriptions.Item label="Vị trí thực tế">
                <div>
                  <div>{selectedTaiSan.tenvitrithucte || '-'}</div>
                  <div style={{ fontSize: 12, color: '#888' }}>
                    {selectedTaiSan.tendonvithucte || '-'}
                  </div>
                </div>
              </Descriptions.Item>
            )}
            {selectedTaiSan.hotennguoikiem && (
              <>
                <Descriptions.Item label="Người kiểm">
                  {selectedTaiSan.hotennguoikiem}
                </Descriptions.Item>
                <Descriptions.Item label="Thời gian kiểm">
                  {dayjs(selectedTaiSan.thoigiankiem).format('DD/MM/YYYY HH:mm:ss')}
                </Descriptions.Item>
              </>
            )}
          </Descriptions>
        )}
      </Modal>

      {/* Modal Thống kê theo loại tài sản */}
      <Modal
        title={
          <Space>
            <PieChartOutlined />
            <span>Thống kê theo loại tài sản</span>
          </Space>
        }
        open={isLoaiTaiSanModalOpen}
        onCancel={() => setIsLoaiTaiSanModalOpen(false)}
        footer={
          <Button onClick={() => setIsLoaiTaiSanModalOpen(false)}>
            Đóng
          </Button>
        }
        width={isMobile ? '95%' : isTablet ? '85%' : 800}
        centered
      >
        <Space direction="vertical" style={{ width: '100%' }} size="large">
          {/* Tổng quan */}
          <Card size="small" style={{ background: '#f0f5ff', border: '1px solid #adc6ff' }}>
            <Row gutter={16}>
              <Col span={8}>
                <Statistic
                  title="Tổng loại TS"
                  value={thongKeLoaiData.length}
                  prefix={<AppstoreOutlined />}
                  valueStyle={{ color: '#1890ff', fontSize: isMobile ? 20 : 24 }}
                />
              </Col>
              <Col span={8}>
                <Statistic
                  title="Tổng TS"
                  value={data.length}
                  prefix={<FileTextOutlined />}
                  valueStyle={{ color: '#52c41a', fontSize: isMobile ? 20 : 24 }}
                />
              </Col>
              <Col span={8}>
                <Statistic
                  title="Đã kiểm"
                  value={data.filter(d => d.ketqua).length}
                  suffix={`/ ${data.length}`}
                  valueStyle={{ color: '#faad14', fontSize: isMobile ? 20 : 24 }}
                />
              </Col>
            </Row>
          </Card>

          {/* Bảng thống kê */}
          <Table
            columns={loaiTaiSanColumns}
            dataSource={thongKeLoaiData}
            rowKey="tenloai"
            pagination={false}
            size={isMobile ? 'small' : 'middle'}
            scroll={{ x: 'max-content', y: isMobile ? 400 : 500 }}
            bordered
            summary={(pageData) => {
              let totalTongSo = 0
              let totalDaKiem = 0
              let totalCo = 0
              let totalLechViTri = 0
              let totalThieu = 0

              pageData.forEach(({ tongSo, daKiem, co, lechViTri, thieu }) => {
                totalTongSo += tongSo
                totalDaKiem += daKiem
                totalCo += co
                totalLechViTri += lechViTri
                totalThieu += thieu
              })

              return (
                <Table.Summary.Row style={{ background: '#fafafa', fontWeight: 'bold' }}>
                  <Table.Summary.Cell index={0} align="center">
                    <strong>Tổng</strong>
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={1}>
                    <strong style={{ color: '#1890ff' }}>{pageData.length} loại</strong>
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={2} align="center">
                    <Tag color="blue" style={{ fontWeight: 'bold', fontSize: 13 }}>{totalTongSo}</Tag>
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={3} align="center">
                    <Tag color="green" style={{ fontWeight: 'bold', fontSize: 13 }}>{totalDaKiem}</Tag>
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={4} align="center">
                    <Tag color="success" style={{ fontWeight: 'bold', fontSize: 13 }}>{totalCo}</Tag>
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={5} align="center">
                    <Tag color="warning" style={{ fontWeight: 'bold', fontSize: 13 }}>{totalLechViTri}</Tag>
                  </Table.Summary.Cell>
                  <Table.Summary.Cell index={6} align="center">
                    <Tag color="error" style={{ fontWeight: 'bold', fontSize: 13 }}>{totalThieu}</Tag>
                  </Table.Summary.Cell>
                </Table.Summary.Row>
              )
            }}
          />
        </Space>
      </Modal>
    </Modal>
  )
}

export default ChiTietDotKiemKe

