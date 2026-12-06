import { useEffect, useRef, useState } from 'react'
import { Html5Qrcode } from 'html5-qrcode'
import { message, Button, Alert, Space, Typography } from 'antd'
import { CameraOutlined, ReloadOutlined, BugOutlined } from '@ant-design/icons'

const { Text, Paragraph } = Typography

const QrScanner = ({ onScan, onError, onScanSuccess, onScanError }) => {
  const scannerRef = useRef(null)
  const html5QrcodeRef = useRef(null)
  const [cameraError, setCameraError] = useState(null)
  const [isScanning, setIsScanning] = useState(false)
  const [cameras, setCameras] = useState([])
  const [debugLogs, setDebugLogs] = useState([])
  const [showDebug, setShowDebug] = useState(false)

  // Support both prop names for backward compatibility
  const handleScanSuccess = onScan || onScanSuccess
  const handleScanError = onError || onScanError

  const addDebugLog = (message) => {
    const timestamp = new Date().toLocaleTimeString()
    setDebugLogs(prev => [...prev, `[${timestamp}] ${message}`])
    console.log(message)
  }

  const checkCameras = async () => {
    try {
      addDebugLog('Đang kiểm tra camera...')
      const devices = await Html5Qrcode.getCameras()
      addDebugLog(`Tìm thấy ${devices.length} camera: ${devices.map(d => d.label || d.id).join(', ')}`)
      console.log('Available cameras:', devices)
      setCameras(devices)
      return devices
    } catch (error) {
      addDebugLog(`Lỗi kiểm tra camera: ${error.name} - ${error.message}`)
      console.error('Error checking cameras:', error)
      return []
    }
  }

  const startScanner = async () => {
    setCameraError(null)
    setIsScanning(true)
    addDebugLog('=== BẮT ĐẦU KHỞI ĐỘNG CAMERA ===')

    try {
      // Kiểm tra camera trước
      addDebugLog('Bước 1: Liệt kê camera...')
      const availableCameras = await checkCameras()
      
      if (!availableCameras || availableCameras.length === 0) {
        throw new Error('Không tìm thấy camera trên thiết bị')
      }

      // Khởi tạo scanner nếu chưa có
      addDebugLog('Bước 2: Khởi tạo Html5Qrcode...')
      if (!html5QrcodeRef.current) {
        html5QrcodeRef.current = new Html5Qrcode('qr-reader')
        addDebugLog('Html5Qrcode đã khởi tạo')
      }

      // Thử dùng camera sau (environment) cho mobile trước
      let cameraConfig
      let html5QrcodeConfig
      
      // Config cho getUserMedia (test)
      cameraConfig = { facingMode: { ideal: 'environment' } }
      
      // Config cho html5-qrcode (khác với getUserMedia!)
      // html5-qrcode chỉ chấp nhận: "user", "environment", hoặc { exact: "environment" }
      html5QrcodeConfig = { facingMode: "environment" }
      
      addDebugLog('Bước 3: Sử dụng facingMode: environment')
      addDebugLog(`getUserMedia config: ${JSON.stringify(cameraConfig)}`)
      addDebugLog(`Html5Qrcode config: ${JSON.stringify(html5QrcodeConfig)}`)

      addDebugLog('Bước 4: Yêu cầu quyền truy cập camera...')
      
      // Thử request quyền getUserMedia trực tiếp trước
      addDebugLog('Bước 4a: Test getUserMedia trực tiếp...')
      try {
        const testStream = await navigator.mediaDevices.getUserMedia({ 
          video: cameraConfig,
          audio: false 
        })
        addDebugLog('✅ getUserMedia thành công! Có quyền camera.')
        // Dừng test stream
        testStream.getTracks().forEach(track => track.stop())
        addDebugLog('Đã dừng test stream')
      } catch (testError) {
        addDebugLog(`❌ getUserMedia thất bại: ${testError.name} - ${testError.message}`)
        throw testError
      }
      
      addDebugLog('Bước 5: Khởi động Html5Qrcode scanner...')
      await html5QrcodeRef.current.start(
        html5QrcodeConfig,  // Dùng config đơn giản cho html5-qrcode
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
          addDebugLog(`QR Code phát hiện: ${decodedText}`)
          
          if (handleScanSuccess) {
            // Làm sạch mã QR trước khi trả về
            let cleanedCode = decodedText.trim()
            
            // Kiểm tra các format khác nhau:
            
            // 1. Format URL: https://domain.com/assets/{id} hoặc https://domain.com/assets/{mataisan}
            const urlMatch = cleanedCode.match(/\/assets\/([^\/\s\?#]+)/)
            if (urlMatch && urlMatch[1]) {
              cleanedCode = urlMatch[1]
              addDebugLog(`Phát hiện URL format, extract: ${cleanedCode}`)
            }
            
            // 2. Format JSON: {"mataisan":"TS001","type":"asset"}
            else if (cleanedCode.startsWith('{')) {
              try {
                const json = JSON.parse(cleanedCode)
                if (json.mataisan) {
                  cleanedCode = json.mataisan
                  addDebugLog(`Phát hiện JSON format, extract mataisan: ${cleanedCode}`)
                } else if (json.id) {
                  cleanedCode = json.id
                  addDebugLog(`Phát hiện JSON format, extract id: ${cleanedCode}`)
                }
              } catch (e) {
                addDebugLog(`JSON parse lỗi, giữ nguyên: ${cleanedCode}`)
              }
            }
            
            // 3. Format thuần: TS001 hoặc 123
            // Giữ nguyên, chỉ cần trim
            
            addDebugLog(`Mã sau khi xử lý: ${cleanedCode}`)
            
            // Dừng scanner trước khi callback
            stopScanner()
            handleScanSuccess(cleanedCode)
          }
        },
        (errorMessage) => {
          // Không xử lý lỗi liên tục khi quét (scanning errors)
        }
      )

      setIsScanning(true)
      addDebugLog('✅ CAMERA ĐÃ KHỞI ĐỘNG THÀNH CÔNG!')
      message.success('Camera đã sẵn sàng. Hãy quét mã QR!')
      
    } catch (error) {
      addDebugLog(`❌ LỖI XẢY RA`)
      addDebugLog(`Type: ${typeof error}`)
      addDebugLog(`Error object: ${JSON.stringify(error, Object.getOwnPropertyNames(error))}`)
      addDebugLog(`Name: ${error?.name || 'undefined'}`)
      addDebugLog(`Message: ${error?.message || 'undefined'}`)
      addDebugLog(`Stack: ${error?.stack || 'undefined'}`)
      addDebugLog(`Constructor: ${error?.constructor?.name || 'undefined'}`)
      
      console.error('Full camera error:', error)
      console.error('Error keys:', Object.keys(error || {}))
      console.error('Error props:', Object.getOwnPropertyNames(error || {}))
      
      let errorMsg = 'Không thể mở camera'
      let errorDetail = ''
      let errorTechnical = 'undefined: undefined'
      
      // Kiểm tra xem error có phải là object không
      if (error && typeof error === 'object') {
        const errorName = error.name || error.constructor?.name || 'Unknown'
        const errorMessage = error.message || error.toString() || 'No message'
        errorTechnical = `${errorName}: ${errorMessage}`
        
        if (errorName === 'NotAllowedError' || errorName === 'PermissionDeniedError') {
          errorMsg = 'Vui lòng cấp quyền truy cập camera'
          errorDetail = 'Vào cài đặt trình duyệt để cho phép quyền camera cho website này'
        } else if (errorName === 'NotFoundError' || errorName === 'DevicesNotFoundError') {
          errorMsg = 'Không tìm thấy camera trên thiết bị'
          errorDetail = 'Thiết bị của bạn không có camera hoặc camera không được kích hoạt'
        } else if (errorName === 'NotReadableError' || errorName === 'TrackStartError') {
          errorMsg = 'Camera đang được sử dụng bởi ứng dụng khác'
          errorDetail = 'Vui lòng đóng các ứng dụng khác đang dùng camera'
        } else if (errorName === 'NotSupportedError' || errorName === 'TypeError') {
          errorMsg = 'Trình duyệt không hỗ trợ hoặc cấu hình không phù hợp'
          errorDetail = `Camera không hỗ trợ cấu hình: ${JSON.stringify(cameraConfig)}`
        } else if (errorName === 'OverconstrainedError') {
          errorMsg = 'Yêu cầu camera không phù hợp'
          errorDetail = 'Camera không hỗ trợ cấu hình yêu cầu. Thử sử dụng camera khác.'
        } else {
          errorMsg = 'Lỗi không xác định'
          errorDetail = errorMessage
        }
      } else if (typeof error === 'string') {
        errorTechnical = error
        errorDetail = error
      } else {
        errorTechnical = `Unknown error type: ${typeof error}`
        errorDetail = 'Lỗi không xác định, kiểm tra console để biết thêm chi tiết'
      }
      
      setCameraError({ 
        message: errorMsg, 
        detail: errorDetail,
        technical: errorTechnical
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
        addDebugLog('Scanner đã dừng')
      } catch (err) {
        addDebugLog(`Lỗi khi dừng scanner: ${err.message}`)
        console.error('Error stopping scanner:', err)
      }
    }
    setIsScanning(false)
  }

  useEffect(() => {
    addDebugLog('Component mounted - Tự động khởi động camera')
    startScanner()

    return () => {
      addDebugLog('Component unmounting - Dọn dẹp')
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
              {cameraError.technical && (
                <Text type="danger" code style={{ fontSize: 11 }}>
                  {cameraError.technical}
                </Text>
              )}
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
          Tìm thấy {cameras.length} camera
        </div>
      )}

      {/* Debug Panel */}
      <div style={{ marginTop: 16 }}>
        <Button 
          icon={<BugOutlined />}
          onClick={() => setShowDebug(!showDebug)}
          size="small"
          type="dashed"
          block
        >
          {showDebug ? 'Ẩn' : 'Hiện'} Debug Log ({debugLogs.length})
        </Button>
        
        {showDebug && (
          <Alert
            message="Debug Logs"
            description={
              <div style={{ 
                maxHeight: 300, 
                overflowY: 'auto',
                fontFamily: 'monospace',
                fontSize: 11,
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-all'
              }}>
                {debugLogs.length === 0 ? (
                  <Text type="secondary">Chưa có log...</Text>
                ) : (
                  debugLogs.map((log, index) => (
                    <div key={index} style={{ marginBottom: 4 }}>
                      {log}
                    </div>
                  ))
                )}
              </div>
            }
            type="info"
            style={{ marginTop: 8 }}
          />
        )}
      </div>
    </div>
  )
}

export default QrScanner
