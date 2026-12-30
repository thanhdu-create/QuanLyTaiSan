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

      // Config cho html5-qrcode
      const html5QrcodeConfig = { facingMode: "environment" }
      
      await html5QrcodeRef.current.start(
        html5QrcodeConfig,
        {
          fps: 10,
          qrbox: (viewfinderWidth, viewfinderHeight) => {
            const minSize = Math.min(viewfinderWidth, viewfinderHeight)
            const qrboxSize = Math.floor(minSize * 0.7)
            return {
              width: qrboxSize,
              height: qrboxSize,
            }
          },
          aspectRatio: 1.0,
          disableFlip: false,
        },
        (decodedText) => {
          if (handleScanSuccess) {
            // Làm sạch mã QR trước khi trả về
            let cleanedCode = decodedText.trim()
            
            // Format URL: https://domain.com/assets/{id} hoặc {mataisan}
            const urlMatch = cleanedCode.match(/\/assets\/([^\/\s\?#]+)/)
            if (urlMatch && urlMatch[1]) {
              cleanedCode = urlMatch[1]
            }
            
            // Format JSON: {"mataisan":"TS001","type":"asset"}
            else if (cleanedCode.startsWith('{')) {
              try {
                const json = JSON.parse(cleanedCode)
                if (json.mataisan) {
                  cleanedCode = json.mataisan
                } else if (json.id) {
                  cleanedCode = json.id
                }
              } catch (e) {
                // Giữ nguyên nếu parse lỗi
              }
            }
            
            // Dừng scanner trước khi callback
            stopScanner()
            handleScanSuccess(cleanedCode)
          }
        },
        (errorMessage) => {
          // Không xử lý lỗi quét liên tục
        }
      )

      setIsScanning(true)
      message.success('Camera đã sẵn sàng. Hãy quét mã QR!')
      
    } catch (error) {
      console.error('Camera error:', error)
      
      let errorMsg = 'Không thể mở camera'
      let errorDetail = ''
      
      if (error && typeof error === 'object') {
        const errorName = error.name || error.constructor?.name || 'Unknown'
        const errorMessage = error.message || error.toString() || 'No message'
        
        if (errorName === 'NotAllowedError' || errorName === 'PermissionDeniedError') {
          errorMsg = 'Vui lòng cấp quyền truy cập camera'
          errorDetail = 'Vào cài đặt trình duyệt để cho phép quyền camera'
        } else if (errorName === 'NotFoundError' || errorName === 'DevicesNotFoundError') {
          errorMsg = 'Không tìm thấy camera trên thiết bị'
          errorDetail = 'Thiết bị không có camera hoặc camera không được kích hoạt'
        } else if (errorName === 'NotReadableError' || errorName === 'TrackStartError') {
          errorMsg = 'Camera đang được sử dụng bởi ứng dụng khác'
          errorDetail = 'Vui lòng đóng các ứng dụng khác đang dùng camera'
        } else {
          errorDetail = errorMessage
        }
      }
      
      setCameraError({ 
        message: errorMsg, 
        detail: errorDetail
      })
      message.error(errorMsg)
      setIsScanning(false)
      
      if (handleScanError) handleScanError(error)
    }
  }

  const stopScanner = async () => {
    if (html5QrcodeRef.current && html5QrcodeRef.current.isScanning) {
      try {
        await html5QrcodeRef.current.stop()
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
    </div>
  )
}

export default QrScanner

