import { useState, useEffect } from 'react'
import { Table, Button, Modal, Form, Input, Space, message, Select, Dropdown, Grid, Empty, Pagination, Spin, Card, Tag } from 'antd'
import { PlusOutlined, EditOutlined, DeleteOutlined, EllipsisOutlined, DownOutlined, InboxOutlined, FileWordOutlined, PieChartOutlined, AppstoreOutlined } from '@ant-design/icons'
import viTriApi from '../../../api/vitriApi'
import donviApi from '../../../api/donviApi'
import taisanApi from '../../../api/taisanApi'
import ModalTitleWithCode from '../../../components/ModalTitleWithCode'
import { generateAutoCode } from '../../../hooks/useAutoCode'
import dayjs from 'dayjs'

const ViTriTab = () => {
  const [data, setData] = useState([])
  const [donViList, setDonViList] = useState([])
  const [loading, setLoading] = useState(false)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingId, setEditingId] = useState(null)
  const [expandedRowKeys, setExpandedRowKeys] = useState([])
  const [taiSanByViTri, setTaiSanByViTri] = useState({})
  const [loadingTaiSan, setLoadingTaiSan] = useState({})
  const [form] = Form.useForm()

  const screens = Grid.useBreakpoint()
  // Phone: dưới breakpoint md (768px); tablet/desktop dùng bảng
  const isMobile = screens.md === false
  const [mobilePage, setMobilePage] = useState(1)
  const [expandedMobileCard, setExpandedMobileCard] = useState(null)
  const [isThongKeModalOpen, setIsThongKeModalOpen] = useState(false)
  const [selectedViTriForThongKe, setSelectedViTriForThongKe] = useState(null)
  const MOBILE_PAGE_SIZE = 10
  const mobileTotalPages = Math.max(1, Math.ceil(data.length / MOBILE_PAGE_SIZE))
  const safeMobilePage = Math.min(mobilePage, mobileTotalPages)
  const mobileData = data.slice((safeMobilePage - 1) * MOBILE_PAGE_SIZE, safeMobilePage * MOBILE_PAGE_SIZE)

  useEffect(() => {
    fetchData()
    fetchDonVi()
  }, [])

  const fetchData = async () => {
    try {
      setLoading(true)
      const response = await viTriApi.getAll()
      setData(response.data)
    } catch (error) {
      message.error(error.response?.data?.message || 'Không thể tải dữ liệu')
    } finally {
      setLoading(false)
    }
  }

  const fetchDonVi = async () => {
    try {
      const response = await donviApi.getAll()
      setDonViList(response.data)
    } catch (error) {
      message.error('Không thể tải danh sách đơn vị')
    }
  }

  const fetchTaiSanByViTri = async (vitriId) => {
    if (taiSanByViTri[vitriId]) {
      return // Đã load rồi thì không load lại
    }

    try {
      setLoadingTaiSan(prev => ({ ...prev, [vitriId]: true }))
      const response = await taisanApi.getByViTri(vitriId)
      setTaiSanByViTri(prev => ({ ...prev, [vitriId]: response.data }))
    } catch (error) {
      message.error('Không thể tải danh sách tài sản')
    } finally {
      setLoadingTaiSan(prev => ({ ...prev, [vitriId]: false }))
    }
  }

  const handleExpand = (expanded, record) => {
    if (expanded) {
      setExpandedRowKeys([record.vitriId])
      fetchTaiSanByViTri(record.vitriId)
    } else {
      setExpandedRowKeys([])
    }
  }

  const handleAdd = () => {
    setEditingId(null)
    form.resetFields()
    // Generate auto code when adding
    const newCode = generateAutoCode('VT')
    form.setFieldsValue({ mavitri: newCode })
    setIsModalOpen(true)
  }

  const handleEdit = (record) => {
    setEditingId(record.vitriId)
    form.setFieldsValue({
      mavitri: record.mavitri,
      tenvitri: record.tenvitri,
      donviId: record.donvi?.donviId,
    })
    setIsModalOpen(true)
  }

  const handleDelete = async (id) => {
    try {
      await viTriApi.delete(id)
      message.success('Xóa vị trí thành công')
      fetchData()
    } catch (error) {
      message.error(error.response?.data?.message || 'Không thể xóa vị trí')
    }
  }

  const handleConfirmDelete = (record) => {
    Modal.confirm({
      title: 'Xác nhận xóa',
      content: `Bạn có chắc chắn muốn xóa vị trí "${record.tenvitri}"?`,
      okText: 'Xóa',
      cancelText: 'Hủy',
      okButtonProps: { danger: true },
      onOk: () => handleDelete(record.vitriId),
    })
  }

  const actionMenuItems = (record) => [
    {
      key: 'export',
      icon: <FileWordOutlined />,
      label: 'In danh sách tài sản',
      onClick: () => handleExportWord(record),
    },
    { type: 'divider' },
    {
      key: 'edit',
      icon: <EditOutlined />,
      label: 'Sửa',
      onClick: () => handleEdit(record),
    },
    { type: 'divider' },
    {
      key: 'delete',
      icon: <DeleteOutlined />,
      label: 'Xóa',
      danger: true,
      onClick: () => handleConfirmDelete(record),
    },
  ]

  const handleMobileExpandToggle = (vitriId) => {
    if (expandedMobileCard === vitriId) {
      setExpandedMobileCard(null)
    } else {
      setExpandedMobileCard(vitriId)
      fetchTaiSanByViTri(vitriId)
    }
  }

  const handleExportWord = async (record) => {
    try {
      message.loading({ content: 'Đang xuất báo cáo...', key: 'export' })
      const response = await viTriApi.exportTaiSanToWord(record.vitriId)
      
      // Tạo blob từ response
      const blob = new Blob([response], { 
        type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' 
      })
      
      // Tạo URL và download
      const url = window.URL.createObjectURL(blob)
      const link = document.createElement('a')
      link.href = url
      link.download = `DanhSachTaiSan_${record.tenvitri.replace(/[^a-zA-Z0-9]/g, '_')}.docx`
      document.body.appendChild(link)
      link.click()
      
      // Cleanup
      window.URL.revokeObjectURL(url)
      document.body.removeChild(link)
      
      message.success({ content: 'Xuất báo cáo thành công', key: 'export' })
    } catch (error) {
      message.error({ 
        content: 'Không thể xuất báo cáo: ' + (error.response?.data?.message || error.message),
        key: 'export'
      })
    }
  }

  // Mở modal thống kê theo loại
  const handleOpenThongKe = (record) => {
    setSelectedViTriForThongKe(record)
    setIsThongKeModalOpen(true)
  }

  // Tính toán thống kê theo loại tài sản
  const thongKeTheoLoai = (taiSanList) => {
    const loaiMap = {}
    
    taiSanList.forEach(item => {
      const tenloai = item.tenloai || 'Chưa phân loại'
      
      if (!loaiMap[tenloai]) {
        loaiMap[tenloai] = {
          tenloai,
          tongSo: 0,
          danhSach: []
        }
      }
      
      loaiMap[tenloai].tongSo++
      loaiMap[tenloai].danhSach.push(item)
    })
    
    return Object.values(loaiMap).sort((a, b) => b.tongSo - a.tongSo)
  }

  const handleSubmit = async (values) => {
    try {
      const payload = {
        mavitri: values.mavitri,
        tenvitri: values.tenvitri,
        donviId: values.donviId,
      }

      if (editingId) {
        await viTriApi.update(editingId, payload)
        message.success('Cập nhật vị trí thành công')
      } else {
        await viTriApi.create(payload)
        message.success('Thêm vị trí thành công')
      }
      setIsModalOpen(false)
      form.resetFields()
      fetchData()
    } catch (error) {
      message.error(error.response?.data?.message || 'Có lỗi xảy ra')
    }
  }

  const columns = [
    {
      title: 'ID',
      dataIndex: 'vitriId',
      key: 'vitriId',
      width: 60,
      responsive: ['lg'],
    },
    {
      title: 'Mã vị trí',
      dataIndex: 'mavitri',
      key: 'mavitri',
      width: 120,
    },
    {
      title: 'Tên vị trí',
      dataIndex: 'tenvitri',
      key: 'tenvitri',
      ellipsis: true,
    },
    {
      title: 'Đơn vị',
      dataIndex: ['donvi', 'tendonvi'],
      key: 'donvi',
      width: 150,
      ellipsis: true,
      render: (text, record) => record.donvi?.tendonvi || '-',
    },
    {
      title: 'Số lượng TS',
      key: 'soluongts',
      width: 100,
      align: 'center',
      render: (_, record) => {
        const soLuong = taiSanByViTri[record.vitriId]?.length || 0
        return soLuong > 0 ? (
          <Tag color="blue">{soLuong}</Tag>
        ) : (
          <Tag color="default">0</Tag>
        )
      },
    },
    {
      title: 'Ngày tạo',
      dataIndex: 'createdAt',
      key: 'createdAt',
      width: 140,
      responsive: ['lg'],
      render: (date) => date ? dayjs(date).format('DD/MM/YYYY HH:mm') : '-',
    },
    {
      title: 'Thao tác',
      key: 'action',
      width: 80,
      fixed: 'right',
      align: 'center',
      render: (_, record) => (
        <Dropdown menu={{ items: actionMenuItems(record) }} trigger={['click']} placement="bottomRight">
          <Button type="text" icon={<EllipsisOutlined />} />
        </Dropdown>
      ),
    },
  ]

  const expandedRowRender = (record) => {
    const taiSanList = taiSanByViTri[record.vitriId] || []
    const isLoading = loadingTaiSan[record.vitriId]

    if (isLoading) {
      return (
        <div style={{ textAlign: 'center', padding: 20 }}>
          <Spin tip="Đang tải danh sách tài sản..." />
        </div>
      )
    }

    if (taiSanList.length === 0) {
      return (
        <Empty
          image={<InboxOutlined style={{ fontSize: 48, color: '#d9d9d9' }} />}
          description="Chưa có tài sản nào trong phòng này"
          style={{ padding: 20 }}
        />
      )
    }

    const taiSanColumns = [
      {
        title: 'STT',
        key: 'stt',
        width: 60,
        align: 'center',
        render: (_, __, index) => index + 1,
      },
      {
        title: 'Mã tài sản',
        dataIndex: 'mataisan',
        key: 'mataisan',
        width: 120,
        render: (text) => <strong style={{ color: '#1890ff' }}>{text}</strong>,
      },
      {
        title: 'Tên tài sản',
        dataIndex: 'tentaisan',
        key: 'tentaisan',
        ellipsis: true,
      },
      {
        title: 'Loại tài sản',
        dataIndex: 'tenloai',
        key: 'tenloai',
        width: 150,
        render: (text) => text || '-',
      },
      {
        title: 'Trạng thái',
        dataIndex: 'tentrangthai',
        key: 'tentrangthai',
        width: 120,
        render: (tentrangthai) => {
          if (!tentrangthai) return '-'
          
          // Map màu theo tên trạng thái
          const getColor = (name) => {
            const lowerName = name.toLowerCase()
            if (lowerName.includes('tốt') || lowerName.includes('tot')) return 'success'
            if (lowerName.includes('hỏng') || lowerName.includes('hong')) return 'error'
            if (lowerName.includes('sửa') || lowerName.includes('sua')) return 'warning'
            if (lowerName.includes('thanh lý') || lowerName.includes('thanh ly')) return 'default'
            return 'default'
          }
          
          return <Tag color={getColor(tentrangthai)}>{tentrangthai}</Tag>
        },
      },
      {
        title: 'Ngày mua',
        dataIndex: 'ngaymua',
        key: 'ngaymua',
        width: 120,
        render: (date) => date ? dayjs(date).format('DD/MM/YYYY') : '-',
      },
    ]

    return (
      <div style={{ background: '#fafafa', padding: 16, borderRadius: 8 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <div style={{ fontSize: 14, fontWeight: 500, color: '#262626' }}>
            📦 Danh sách tài sản trong phòng ({taiSanList.length})
          </div>
          <Button
            type="primary"
            ghost
            size="small"
            icon={<PieChartOutlined />}
            onClick={() => handleOpenThongKe(record)}
          >
            Thống kê theo loại
          </Button>
        </div>
        <Table
          columns={taiSanColumns}
          dataSource={taiSanList}
          rowKey="taisanId"
          pagination={false}
          size="small"
          scroll={{ x: 'max-content' }}
        />
      </div>
    )
  }

  return (
    <>
      <div style={{ marginBottom: 16, textAlign: isMobile ? 'left' : 'right' }}>
        <Button
          type="primary"
          icon={<PlusOutlined />}
          onClick={handleAdd}
          block={isMobile}
        >
          Thêm vị trí
        </Button>
      </div>

      {isMobile ? (
        <>
          {loading ? (
            <div style={{ textAlign: 'center', padding: 40 }}>
              <Spin />
            </div>
          ) : mobileData.length === 0 ? (
            <Empty description="Chưa có vị trí nào" />
          ) : (
            mobileData.map((record) => {
              const taiSanList = taiSanByViTri[record.vitriId] || []
              const isExpanded = expandedMobileCard === record.vitriId
              const isLoadingTS = loadingTaiSan[record.vitriId]

              return (
                <Card
                  key={record.vitriId}
                  size="small"
                  style={{ marginBottom: 12, boxShadow: '0 1px 4px rgba(0,0,0,0.08)' }}
                  styles={{ body: { padding: 12 } }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 }}>
                    <div style={{ fontSize: 15, fontWeight: 600 }}>
                      {record.tenvitri}
                    </div>
                    <Dropdown menu={{ items: actionMenuItems(record) }} trigger={['click']} placement="bottomRight">
                      <Button type="text" size="small" icon={<EllipsisOutlined />} />
                    </Dropdown>
                  </div>
                  <div style={{ marginTop: 8, fontSize: 13, color: '#595959', display: 'grid', gap: 4 }}>
                    <div><span style={{ color: '#8c8c8c' }}>Mã:</span> {record.mavitri}</div>
                    <div><span style={{ color: '#8c8c8c' }}>Đơn vị:</span> {record.donvi?.tendonvi || '-'}</div>
                    <div><span style={{ color: '#8c8c8c' }}>Ngày tạo:</span> {record.createdAt ? dayjs(record.createdAt).format('DD/MM/YYYY HH:mm') : '-'}</div>
                  </div>
                  
                  <Button
                    type="link"
                    size="small"
                    icon={<DownOutlined rotate={isExpanded ? 180 : 0} />}
                    onClick={() => handleMobileExpandToggle(record.vitriId)}
                    style={{ marginTop: 8, padding: 0, transition: 'all 0.3s' }}
                  >
                    {isExpanded ? 'Ẩn' : 'Xem'} danh sách tài sản
                  </Button>

                  {isExpanded && (
                    <div style={{ marginTop: 12, padding: 12, background: '#fafafa', borderRadius: 6 }}>
                      {isLoadingTS ? (
                        <div style={{ textAlign: 'center', padding: 16 }}>
                          <Spin size="small" />
                        </div>
                      ) : taiSanList.length === 0 ? (
                        <Empty
                          image={Empty.PRESENTED_IMAGE_SIMPLE}
                          description="Chưa có tài sản"
                          style={{ margin: '16px 0' }}
                        />
                      ) : (
                        <>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                            <div style={{ fontSize: 13, fontWeight: 500, color: '#262626' }}>
                              📦 Có {taiSanList.length} tài sản
                            </div>
                            <Button
                              type="link"
                              size="small"
                              icon={<PieChartOutlined />}
                              onClick={() => handleOpenThongKe(record)}
                              style={{ padding: 0, fontSize: 12 }}
                            >
                              Thống kê
                            </Button>
                          </div>
                          {taiSanList.map((ts, idx) => (
                            <div
                              key={ts.taisanId}
                              style={{
                                padding: 8,
                                marginBottom: 8,
                                background: '#fff',
                                borderRadius: 4,
                                border: '1px solid #e8e8e8',
                              }}
                            >
                              <div style={{ fontSize: 13, fontWeight: 500, color: '#1890ff', marginBottom: 4 }}>
                                {idx + 1}. {ts.mataisan}
                              </div>
                              <div style={{ fontSize: 12, color: '#595959' }}>{ts.tentaisan}</div>
                              <div style={{ fontSize: 12, color: '#8c8c8c', marginTop: 4 }}>
                                Loại: {ts.tenloai || '-'}
                              </div>
                              {ts.tentrangthai && (
                                <div style={{ fontSize: 12, marginTop: 4 }}>
                                  Trạng thái: {ts.tentrangthai}
                                </div>
                              )}
                            </div>
                          ))}
                        </>
                      )}
                    </div>
                  )}
                </Card>
              )
            })
          )}

          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 }}>
            <span style={{ fontSize: 13, color: '#8c8c8c' }}>Tổng {data.length} vị trí</span>
            <Pagination
              simple
              current={safeMobilePage}
              pageSize={MOBILE_PAGE_SIZE}
              total={data.length}
              onChange={setMobilePage}
            />
          </div>
        </>
      ) : (
        <Table
          columns={columns}
          dataSource={data}
          rowKey="vitriId"
          loading={loading}
          scroll={{ x: 'max-content' }}
          pagination={{
            pageSize: 10,
            showSizeChanger: true,
            showTotal: (total) => `Tổng ${total} vị trí`,
          }}
          expandable={{
            expandedRowRender,
            expandedRowKeys,
            onExpand: handleExpand,
            expandIcon: ({ expanded, onExpand, record }) => (
              <Button
                type="text"
                size="small"
                icon={<DownOutlined rotate={expanded ? 180 : 0} />}
                onClick={(e) => onExpand(record, e)}
                style={{ transition: 'all 0.3s' }}
              />
            ),
          }}
        />
      )}

      <Modal
        title={
          <ModalTitleWithCode
            title={editingId ? 'Cập nhật vị trí' : 'Thêm vị trí'}
            code={form.getFieldValue('mavitri')}
            codeLabel="Mã VT"
            isEditMode={!!editingId}
          />
        }
        open={isModalOpen}
        onCancel={() => {
          setIsModalOpen(false)
          form.resetFields()
        }}
        footer={null}
        width={isMobile ? '100%' : 600}
      >
        <Form
          form={form}
          layout="vertical"
          onFinish={handleSubmit}
        >
          <Form.Item name="mavitri" hidden>
            <Input />
          </Form.Item>

          <Form.Item
            name="tenvitri"
            label="Tên vị trí"
            rules={[
              { required: true, message: 'Vui lòng nhập tên vị trí' },
              { max: 150, message: 'Tên vị trí không được quá 150 ký tự' },
            ]}
          >
            <Input placeholder="Nhập tên vị trí" />
          </Form.Item>

          <Form.Item
            name="donviId"
            label="Đơn vị"
            rules={[
              { required: true, message: 'Vui lòng chọn đơn vị' },
            ]}
          >
            <Select
              placeholder="Chọn đơn vị"
              showSearch
              optionFilterProp="children"
              filterOption={(input, option) =>
                (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
              }
              options={donViList.map(item => ({
                value: item.donviId,
                label: `${item.madonvi} - ${item.tendonvi}`,
              }))}
            />
          </Form.Item>

          <Form.Item>
            <Space style={{ width: '100%', justifyContent: 'flex-end' }}>
              <Button onClick={() => {
                setIsModalOpen(false)
                form.resetFields()
              }}>
                Hủy
              </Button>
              <Button type="primary" htmlType="submit">
                {editingId ? 'Cập nhật' : 'Thêm mới'}
              </Button>
            </Space>
          </Form.Item>
        </Form>
      </Modal>

      {/* Modal Thống kê theo loại tài sản */}
      <Modal
        title={
          <Space>
            <PieChartOutlined />
            <span>Thống kê theo loại tài sản - {selectedViTriForThongKe?.tenvitri}</span>
          </Space>
        }
        open={isThongKeModalOpen}
        onCancel={() => {
          setIsThongKeModalOpen(false)
          setSelectedViTriForThongKe(null)
        }}
        footer={
          <Button onClick={() => {
            setIsThongKeModalOpen(false)
            setSelectedViTriForThongKe(null)
          }}>
            Đóng
          </Button>
        }
        width={isMobile ? '95%' : 800}
        centered
      >
        {selectedViTriForThongKe && (() => {
          const taiSanList = taiSanByViTri[selectedViTriForThongKe.vitriId] || []
          const thongKeData = thongKeTheoLoai(taiSanList)

          return (
            <Space direction="vertical" style={{ width: '100%' }} size="large">
              {/* Tổng quan */}
              <Card size="small" style={{ background: '#f0f5ff', border: '1px solid #adc6ff' }}>
                <div style={{ display: 'flex', justifyContent: 'space-around', flexWrap: 'wrap', gap: 16 }}>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: isMobile ? 20 : 24, fontWeight: 600, color: '#1890ff' }}>
                      {thongKeData.length}
                    </div>
                    <div style={{ fontSize: 12, color: '#595959' }}>
                      <AppstoreOutlined /> Loại tài sản
                    </div>
                  </div>
                  <div style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: isMobile ? 20 : 24, fontWeight: 600, color: '#52c41a' }}>
                      {taiSanList.length}
                    </div>
                    <div style={{ fontSize: 12, color: '#595959' }}>
                      <InboxOutlined /> Tổng tài sản
                    </div>
                  </div>
                </div>
              </Card>

              {/* Bảng thống kê */}
              <Table
                columns={[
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
                    title: 'Số lượng',
                    dataIndex: 'tongSo',
                    key: 'tongSo',
                    width: isMobile ? 80 : 100,
                    align: 'center',
                    render: (val) => <Tag color="blue" style={{ fontSize: 13 }}>{val}</Tag>
                  },
                  {
                    title: 'Tỷ lệ',
                    key: 'tile',
                    width: isMobile ? 80 : 100,
                    align: 'center',
                    render: (_, record) => {
                      const percent = taiSanList.length > 0 
                        ? Math.round((record.tongSo / taiSanList.length) * 100) 
                        : 0
                      return <span style={{ fontSize: 13, fontWeight: 500 }}>{percent}%</span>
                    }
                  }
                ]}
                dataSource={thongKeData}
                rowKey="tenloai"
                pagination={false}
                size={isMobile ? 'small' : 'middle'}
                scroll={{ y: isMobile ? 300 : 400 }}
                bordered
                summary={(pageData) => {
                  const totalTongSo = pageData.reduce((sum, item) => sum + item.tongSo, 0)
                  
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
                        <strong>100%</strong>
                      </Table.Summary.Cell>
                    </Table.Summary.Row>
                  )
                }}
              />
            </Space>
          )
        })()}
      </Modal>
    </>
  )
}

export default ViTriTab

