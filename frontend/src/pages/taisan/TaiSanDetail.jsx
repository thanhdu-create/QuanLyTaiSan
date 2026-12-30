import { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { Card, Descriptions, Spin, message, Tabs, Button, Space, Grid, Tag } from 'antd'
import { ArrowLeftOutlined, QrcodeOutlined } from '@ant-design/icons'
import taisanApi from '../../api/taisanApi'
import StatusTag from '../../components/StatusTag'
import QrImage from '../../components/QrImage'
import { formatCurrency, formatDate } from '../../utils/format'

const TaiSanDetail = () => {
  const { id } = useParams()
  const navigate = useNavigate()
  const [taisan, setTaisan] = useState(null)
  const [lichsu, setLichsu] = useState([])
  const [loading, setLoading] = useState(true)

  const screens = Grid.useBreakpoint()
  const isMobile = screens.md === false

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true)
        const response = await taisanApi.getById(id)
        setTaisan(response.data)
      } catch (error) {
        message.error('Không thể tải thông tin tài sản')
        console.error('Error:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchData()
  }, [id])

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: 50 }}>
        <Spin size="large" />
      </div>
    )
  }

  if (!taisan) {
    return (
      <div style={{ textAlign: 'center', padding: 50 }}>
        <p>Không tìm thấy tài sản</p>
        <Button onClick={() => navigate(-1)}>Quay lại</Button>
      </div>
    )
  }

  const renderKhauHaoTag = (value) => {
    const percent = parseFloat(value || 0)
    let color = 'success'
    if (percent >= 80) color = 'error'
    else if (percent >= 50) color = 'warning'
    return <Tag color={color}>{percent.toFixed(1)}%</Tag>
  }

  const items = [
    {
      key: 'thongtin',
      label: 'Thông tin',
      children: (
        <Descriptions 
          bordered 
          column={isMobile ? 1 : 2}
          size={isMobile ? 'small' : 'default'}
        >
          <Descriptions.Item label="Mã tài sản">{taisan.mataisan}</Descriptions.Item>
          <Descriptions.Item label="Tên tài sản">{taisan.tentaisan}</Descriptions.Item>
          <Descriptions.Item label="Loại">{taisan.tenloai}</Descriptions.Item>
          <Descriptions.Item label="Trạng thái">
            <StatusTag status={taisan.tentrangthai} />
          </Descriptions.Item>
          <Descriptions.Item label="Đơn vị">{taisan.tendonvi || '-'}</Descriptions.Item>
          <Descriptions.Item label="Vị trí">{taisan.tenvitri || '-'}</Descriptions.Item>
          <Descriptions.Item label="Giá trị gốc">
            <strong>{formatCurrency(taisan.giatri)}</strong>
          </Descriptions.Item>
          <Descriptions.Item label="Giá trị còn lại">
            <strong style={{ color: '#52c41a' }}>{formatCurrency(taisan.giaTriConLai)}</strong>
          </Descriptions.Item>
          <Descriptions.Item label="Ngày mua">
            {formatDate(taisan.ngaymua)}
          </Descriptions.Item>
          <Descriptions.Item label="Khấu hao">
            {renderKhauHaoTag(taisan.tyleKhauHao)}
          </Descriptions.Item>
          <Descriptions.Item label="Thời gian sử dụng">
            {taisan.soNamDaSuDung ? parseFloat(taisan.soNamDaSuDung).toFixed(1) : '0.0'} / {taisan.thoigianSudung || 5} năm
          </Descriptions.Item>
          <Descriptions.Item label="Người sử dụng">
            {taisan.tennguoisudung || '-'}
          </Descriptions.Item>
          <Descriptions.Item label="Thông số kỹ thuật" span={2}>
            {taisan.thongsokythuat || 'Không có'}
          </Descriptions.Item>
        </Descriptions>
      ),
    },
    {
      key: 'qrcode',
      label: 'Mã QR',
      icon: <QrcodeOutlined />,
      children: (
        <div style={{ textAlign: 'center', padding: 20 }}>
          {taisan.qrCode ? (
            <div>
              <img 
                src={taisan.qrCode} 
                alt={`QR Code ${taisan.mataisan}`}
                style={{ maxWidth: 300, width: '100%' }}
              />
              <div style={{ marginTop: 16, fontSize: 12, color: '#888' }}>
                Quét mã QR này để xem thông tin tài sản
              </div>
            </div>
          ) : (
            <p>Mã QR chưa được tạo</p>
          )}
        </div>
      ),
    },
  ]

  return (
    <div>
      <Space style={{ marginBottom: 16, width: '100%', justifyContent: 'space-between' }}>
        <Button 
          icon={<ArrowLeftOutlined />} 
          onClick={() => navigate(-1)}
        >
          Quay lại
        </Button>
        {!isMobile && <h2 style={{ margin: 0 }}>Chi tiết Tài sản</h2>}
      </Space>
      
      {isMobile && <h2>Chi tiết Tài sản</h2>}

      {/* Mobile: Hiển thị info card nhanh */}
      {isMobile && (
        <Card size="small" style={{ marginBottom: 16, background: '#f0f2f5' }}>
          <Space direction="vertical" style={{ width: '100%' }}>
            <div>
              <Space>
                <strong>{taisan.mataisan}</strong>
                <StatusTag status={taisan.tentrangthai} />
              </Space>
            </div>
            <div style={{ fontSize: 16, fontWeight: 500 }}>{taisan.tentaisan}</div>
            <div style={{ fontSize: 12, color: '#888' }}>{taisan.tenloai}</div>
          </Space>
        </Card>
      )}

      <Tabs 
        items={items} 
        defaultActiveKey="thongtin"
        size={isMobile ? 'small' : 'default'}
      />
    </div>
  )
}

export default TaiSanDetail

