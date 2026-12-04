import { useEffect, useRef, useState } from 'react'
import { Html5Qrcode } from 'html5-qrcode'
import { message, Button, Alert, Space } from 'antd'
import { CameraOutlined, ReloadOutlined } from '@ant-design/icons'

const QrScanner = ({ onScan, onError, onScanSuccess, onScanError }) => {
  const scannerRef = useRef(null)
  const html5QrcodeRef = useRef(null)
  const [cameraError, setCameraError] = useState(null)
  const [isScanning, setIsScanning] = useState(false)
  const [cameras, setCameras] = useState([])

  // Support both prop names for backward compatibility
  const handleScanSuccess = onScan || onScanSuccess
  const handleScanError = onError || onScanError

  const checkCameras = async () => {
    try {
      const devices = await Html5Qrcode.getCameras()
      console.log('Available cameras:', devices)
      setCameras(devices)
      return devices
    } catch (error) {
      console.error('Error checking cameras:', error)
      return []
    }
  }

  const startScanner = async () => {
    setCameraError(null)
    setIsScanning(true)

    try {
      // Kiểm tra camera trước
      const availableCameras = await checkCameras()
      
      if (!availableCameras || availableCameras.length === 0) {
        throw new Error('Không tìm thấy camera trên thiết bị')
      }

      // Khởi tạo scanner nếu chưa có
      if (!html5QrcodeRef.current) {
        html5QrcodeRef.current = new Html5Qrcode('qr-reader')
      }

      // Thử dùng camera sau (environment) cho mobile trước
      let cameraConfig
      
      // Nếu có nhiều hơn 1 camera, ưu tiên camera sau
      if (availableCameras.length > 1) {
        // Tìm camera sau (thường có label chứa "back" hoặc "rear")
        const backCamera = availableCameras.find(cam => 
          cam.label?.toLowerCase().includes('back') || 
          cam.label?.toLowerCase().includes('rear') ||
          cam.label?.toLowerCase().includes('environment')
        )
        
        cameraConfig = backCamera 
          ? { deviceId: { exact: backCamera.id } }
          : { facingMode: { ideal: 'environment' } }
      } else {
        // Chỉ có 1 camera thì dùng luôn
        cameraConfig = { deviceId: { exact: availableCameras[0].id } }
      }

      console.log('Starting camera with config:', cameraConfig)
      
      await html5QrcodeRef.current.start(
        cameraConfig,
        {
          fps: 10, // Giảm fps để tiết kiệm pin trên mobile
          qrbox: (viewfinderWidth, viewfinderHeight) => {
            // Responsive QR box
            const minSize = Math.min(viewfinderWidth, viewfinderHeight)
            const qrboxSize = Math.floor(minSize * 0.7) // 70% của viewport nhỏ nhất
            return {
              width: qrboxSize,
              height: qrboxSize,
            }
          },
          aspectRatio: 1.0,
          // Tăng độ chính xác cho mobile
          disableFlip: false,
        },
        (decodedText) => {
          console.log('QR Code detected:', decodedText)
          
          // Lấy taisan_id từ URL: https://domain.com/assets/{taisan_id}
          const match = decodedText.match(/\/assets\/(\d+)/)
          if (match && match[1]) {
            if (handleScanSuccess) {
              // Dừng scanner trước khi chuyển trang
              stopScanner()
              handleScanSuccess(match[1])
            }
          } else {
            message.warning('Mã QR không hợp lệ. Vui lòng quét mã QR của tài sản.')
            if (handleScanError) handleScanError('Invalid QR format')
          }
        },
        (errorMessage) => {
          // Không xử lý lỗi liên tục khi quét (scanning errors)
        }
      )

      setIsScanning(true)
      message.success('Camera đã sẵn sàng. Hãy quét mã QR!')
      
    } catch (error) {
      console.error('Camera error:', error)
      let errorMsg = 'Không thể mở camera'
      let errorDetail = error.message || ''
      
      if (error.name === 'NotAllowedError' || error.name === 'PermissionDeniedError') {
        errorMsg = 'Vui lòng cấp quyền truy cập camera'
        errorDetail = 'Vào cài đặt trình duyệt để cho phép quyền camera cho website này'
      } else if (error.name === 'NotFoundError' || error.name === 'DevicesNotFoundError') {
        errorMsg = 'Không tìm thấy camera trên thiết bị'
        errorDetail = 'Thiết bị của bạn không có camera hoặc camera không được kích hoạt'
      } else if (error.name === 'NotReadableError' || error.name === 'TrackStartError') {
        errorMsg = 'Camera đang được sử dụng bởi ứng dụng khác'
        errorDetail = 'Vui lòng đóng các ứng dụng khác đang dùng camera'
      } else if (error.name === 'NotSupportedError' || error.name === 'TypeError') {
        errorMsg = 'Trình duyệt không hỗ trợ hoặc cần HTTPS'
        errorDetail = 'Camera chỉ hoạt động trên HTTPS. Vui lòng truy cập qua link GitHub Pages: https://trannhutthien.github.io/quanlytaisan/'
      } else if (error.message?.includes('HTTPS')) {
        errorMsg = 'Cần truy cập qua HTTPS'
        errorDetail = 'Camera không hoạt động trên HTTP. Vui lòng truy cập: https://trannhutthien.github.io/quanlytaisan/'
      }
      
      setCameraError({ message: errorMsg, detail: errorDetail })
      message.error(errorMsg)
      setIsScanning(false)
      
      if (handleScanError) handleScanError(error)
    }
  }

  const stopScanner = async () => {
    if (html5QrcodeRef.current && html5QrcodeRef.current.isScanning) {
      try {
        await html5QrcodeRef.current.stop()
        console.log('Scanner stopped')
      } catch (err) {
        console.error('Error stopping scanner:', err)
      }
    }
    setIsScanning(false)
  }

  useEffect(() => {
    startScanner()

    return () => {
      stopScanner()
    }
  }, [])

  return (
    <div style={{ width: '100%' }}>
      {cameraError && (
        <Alert
          message={cameraError.message}
          description={
            <Space direction="vertical" style={{ width: '100%' }}>
              <div>{cameraError.detail}</div>
              <Button 
                type="primary" 
                icon={<ReloadOutlined />}
                onClick={startScanner}
                block
              >
                Thử lại
              </Button>
            </Space>
          }
          type="error"
          showIcon
          style={{ marginBottom: 16 }}
        />
      )}
      
      {!isScanning && !cameraError && (
        <Button 
          type="primary" 
          icon={<CameraOutlined />}
          onClick={startScanner}
          size="large"
          block
          style={{ marginBottom: 16 }}
        >
          Bật camera
        </Button>
      )}
      
      <div 
        id="qr-reader" 
        ref={scannerRef} 
        style={{ 
          width: '100%',
          borderRadius: 8,
          overflow: 'hidden',
          border: '2px solid #d9d9d9'
        }} 
      />
      
      {cameras.length > 0 && (
        <div style={{ marginTop: 16, fontSize: 12, color: '#888', textAlign: 'center' }}>
          Tìm thấy {cameras.length} camera: {cameras.map(c => c.label).join(', ')}
        </div>
      )}
    </div>
  )
}

export default QrScanner
