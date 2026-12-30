import { Card, Alert, Space, Typography } from 'antd'
import { useNavigate } from 'react-router-dom'
import { InfoCircleOutlined } from '@ant-design/icons'
import QrScanner from '../../components/QrScanner'

const { Paragraph, Text } = Typography

const QuetQR = () => {
  const navigate = useNavigate()

  const handleScanSuccess = (taisanId) => {
    navigate(`/assets/${taisanId}`)
  }

  // Kiểm tra xem đang chạy trên HTTPS hay không
  const isHttps = window.location.protocol === 'https:'
  const isLocalhost = window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'

  return (
    <div>
      <h2>Quét mã QR</h2>
      
      {!isHttps && !isLocalhost && (
        <Alert
          message="Cảnh báo: Cần HTTPS để sử dụng camera"
          description={
            <div>
              <Paragraph>
                Trình duyệt chỉ cho phép truy cập camera khi website chạy trên HTTPS hoặc localhost.
              </Paragraph>
              <Paragraph>
                Vui lòng truy cập qua link chính thức: 
                <br />
                <Text code copyable>
                  https://trannhutthien.github.io/quanlytaisan/
                </Text>
              </Paragraph>
            </div>
          }
          type="warning"
          showIcon
          icon={<InfoCircleOutlined />}
          style={{ marginBottom: 16 }}
        />
      )}

      <Card>
        <Space direction="vertical" style={{ width: '100%' }} size="middle">
          <Alert
            message="Hướng dẫn quét QR"
            description={
              <ul style={{ marginBottom: 0, paddingLeft: 20 }}>
                <li>Cho phép trình duyệt truy cập camera khi được hỏi</li>
                <li>Hướng camera vào mã QR trên tài sản</li>
                <li>Giữ camera ổn định và đủ ánh sáng</li>
                <li>Hệ thống sẽ tự động nhận diện và chuyển đến trang chi tiết tài sản</li>
              </ul>
            }
            type="info"
            showIcon
          />
          
          <QrScanner onScanSuccess={handleScanSuccess} />
        </Space>
      </Card>
    </div>
  )
}

export default QuetQR

