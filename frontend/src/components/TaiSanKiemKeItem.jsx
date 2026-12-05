import { CheckCircleOutlined, ClockCircleOutlined, WarningOutlined } from '@ant-design/icons'
import { Tag } from 'antd'

/**
 * Component hiển thị một tài sản trong danh sách kiểm kê
 * - Màu mờ nếu chưa quét
 * - Màu xanh nếu đã quét
 * - Màu vàng nếu lạc phòng
 */
const TaiSanKiemKeItem = ({ taiSan, onClick }) => {
  const { 
    mataisan, 
    tentaisan, 
    tenloai, 
    daQuet, 
    lacPhong, 
    ketqua,
    tenvitrithucte 
  } = taiSan

  // Xác định style dựa trên trạng thái
  const getStyle = () => {
    if (lacPhong) {
      return {
        opacity: 1,
        backgroundColor: '#fffbe6',
        borderLeft: '4px solid #faad14',
      }
    }
    if (daQuet) {
      return {
        opacity: 1,
        backgroundColor: '#f6ffed',
        borderLeft: '4px solid #52c41a',
      }
    }
    return {
      opacity: 0.5,
      backgroundColor: '#fff',
      borderLeft: '4px solid #d9d9d9',
    }
  }

  // Icon dựa trên trạng thái
  const getIcon = () => {
    if (lacPhong) {
      return <WarningOutlined style={{ color: '#faad14', fontSize: 18 }} />
    }
    if (daQuet) {
      return <CheckCircleOutlined style={{ color: '#52c41a', fontSize: 18 }} />
    }
    return <ClockCircleOutlined style={{ color: '#d9d9d9', fontSize: 18 }} />
  }

  // Status text
  const getStatusText = () => {
    if (lacPhong) {
      return <Tag color="warning">Lạc phòng</Tag>
    }
    if (daQuet) {
      return <Tag color="success">Đã quét</Tag>
    }
    return <Tag color="default">Chưa quét</Tag>
  }

  return (
    <div
      onClick={onClick}
      style={{
        ...getStyle(),
        padding: '12px 16px',
        marginBottom: '8px',
        borderRadius: '6px',
        cursor: 'pointer',
        transition: 'all 0.3s ease',
        border: '1px solid #f0f0f0',
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.boxShadow = '0 2px 8px rgba(0,0,0,0.1)'
        e.currentTarget.style.transform = 'translateY(-2px)'
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.boxShadow = 'none'
        e.currentTarget.style.transform = 'translateY(0)'
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
        {/* Icon trạng thái */}
        <div style={{ flexShrink: 0 }}>
          {getIcon()}
        </div>

        {/* Thông tin tài sản */}
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: '8px',
            marginBottom: '4px',
          }}>
            <span style={{ 
              fontWeight: 600, 
              fontSize: '14px',
              color: daQuet ? '#000' : '#8c8c8c',
            }}>
              {mataisan}
            </span>
            {getStatusText()}
          </div>
          
          <div style={{ 
            fontSize: '13px', 
            color: daQuet ? '#595959' : '#bfbfbf',
            marginBottom: '2px',
          }}>
            {tentaisan}
          </div>
          
          <div style={{ fontSize: '12px', color: '#8c8c8c' }}>
            {tenloai}
          </div>

          {/* Hiển thị vị trí thực tế nếu lạc phòng */}
          {lacPhong && tenvitrithucte && (
            <div style={{ 
              fontSize: '12px', 
              color: '#faad14', 
              marginTop: '4px',
              fontStyle: 'italic',
            }}>
              → Phát hiện tại: {tenvitrithucte}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default TaiSanKiemKeItem
