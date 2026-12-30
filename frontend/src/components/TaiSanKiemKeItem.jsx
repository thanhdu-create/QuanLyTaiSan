import { CheckCircleOutlined, ClockCircleOutlined, WarningOutlined, DownOutlined } from '@ant-design/icons'
import { Tag, Collapse } from 'antd'
import dayjs from 'dayjs'

const { Panel } = Collapse

/**
 * Component hiển thị một tài sản trong danh sách kiểm kê
 * - Màu mờ nếu chưa quét
 * - Màu xanh nếu đã quét
 * - Màu vàng nếu lạc phòng
 * - Có thể mở rộng để xem chi tiết
 */
const TaiSanKiemKeItem = ({ taiSan, onClick }) => {
  const { 
    mataisan, 
    tentaisan, 
    tenloai, 
    daQuet, 
    lacPhong, 
    ketqua,
    tenvitrithucte,
    tenvitri,
    tendonvi,
    loaisohuu,
    hotennguoikiem,
    thoigiankiem,
    loaiphatthien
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

  // Label cho kết quả kiểm kê
  const getKetQuaLabel = () => {
    const labels = {
      'CO': 'Có mặt',
      'THIEU': 'Thiếu',
      'LECHVITRI': 'Lệch vị trí',
      'CHUAKIEM': 'Chưa kiểm'
    }
    return labels[ketqua] || 'Không xác định'
  }

  // Label cho loại phát hiện
  const getLoaiPhatHienLabel = () => {
    const labels = {
      'DUNGVITRI': 'Đúng vị trí',
      'LACPHONG': 'Lạc phòng',
      'KHONGTHEODOTKIEMKE': 'Không theo đợt kiểm kê'
    }
    return labels[loaiphatthien] || '-'
  }

  return (
    <div
      style={{
        ...getStyle(),
        marginBottom: '8px',
        borderRadius: '6px',
        border: '1px solid #f0f0f0',
        overflow: 'hidden',
        transition: 'all 0.3s ease',
      }}
    >
      <Collapse
        bordered={false}
        expandIconPosition="end"
        style={{ backgroundColor: 'transparent' }}
        ghost
      >
        <Panel
          key={mataisan}
          header={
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
          }
        >
          {/* Nội dung chi tiết */}
          <div style={{ 
            padding: '12px 16px',
            backgroundColor: '#fafafa',
            borderRadius: '4px',
            marginTop: '8px'
          }}>
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
              gap: '12px' 
            }}>
              <div>
                <div style={{ fontSize: '12px', color: '#8c8c8c', marginBottom: '4px' }}>
                  Mã tài sản
                </div>
                <div style={{ fontWeight: 500 }}>
                  {mataisan}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '12px', color: '#8c8c8c', marginBottom: '4px' }}>
                  Tên tài sản
                </div>
                <div style={{ fontWeight: 500 }}>
                  {tentaisan}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '12px', color: '#8c8c8c', marginBottom: '4px' }}>
                  Loại
                </div>
                <div style={{ fontWeight: 500 }}>
                  {tenloai || '-'}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '12px', color: '#8c8c8c', marginBottom: '4px' }}>
                  Vị trí đăng ký
                </div>
                <div style={{ fontWeight: 500 }}>
                  {tenvitri || '-'}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '12px', color: '#8c8c8c', marginBottom: '4px' }}>
                  Đơn vị
                </div>
                <div style={{ fontWeight: 500 }}>
                  {tendonvi || '-'}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '12px', color: '#8c8c8c', marginBottom: '4px' }}>
                  Loại sở hữu
                </div>
                <div style={{ fontWeight: 500 }}>
                  {loaisohuu === 'DONVI' ? (
                    <Tag color="blue">Trường/Tổ chức</Tag>
                  ) : loaisohuu === 'CANHAN' ? (
                    <Tag color="green">Cá nhân</Tag>
                  ) : '-'}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '12px', color: '#8c8c8c', marginBottom: '4px' }}>
                  Kết quả kiểm kê
                </div>
                <div style={{ fontWeight: 500 }}>
                  {getKetQuaLabel()}
                </div>
              </div>

              <div>
                <div style={{ fontSize: '12px', color: '#8c8c8c', marginBottom: '4px' }}>
                  Loại phát hiện
                </div>
                <div style={{ fontWeight: 500 }}>
                  {getLoaiPhatHienLabel()}
                </div>
              </div>

              {daQuet && hotennguoikiem && (
                <div>
                  <div style={{ fontSize: '12px', color: '#8c8c8c', marginBottom: '4px' }}>
                    Người kiểm
                  </div>
                  <div style={{ fontWeight: 500 }}>
                    {hotennguoikiem}
                  </div>
                </div>
              )}

              {daQuet && thoigiankiem && (
                <div>
                  <div style={{ fontSize: '12px', color: '#8c8c8c', marginBottom: '4px' }}>
                    Thời gian kiểm
                  </div>
                  <div style={{ fontWeight: 500 }}>
                    {dayjs(thoigiankiem).format('DD/MM/YYYY HH:mm')}
                  </div>
                </div>
              )}

              {lacPhong && tenvitrithucte && (
                <div style={{ gridColumn: '1 / -1' }}>
                  <div style={{ fontSize: '12px', color: '#8c8c8c', marginBottom: '4px' }}>
                    Vị trí phát hiện thực tế
                  </div>
                  <div style={{ fontWeight: 500, color: '#faad14' }}>
                    {tenvitrithucte}
                  </div>
                </div>
              )}
            </div>
          </div>
        </Panel>
      </Collapse>
    </div>
  )
}

export default TaiSanKiemKeItem

