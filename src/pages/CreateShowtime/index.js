import React, { useEffect, useRef, useState } from "react";
import { ProTable } from "@ant-design/pro-components";
import { Image, Tag, Button, Modal, Tooltip } from "antd";
import { PlusOutlined } from "@ant-design/icons";
import { useDispatch } from "react-redux";

import { getMovieListManagement } from "../../reducers/actions/Movie";
import theatersApi from "../../api/theatersApi";
import axiosClient from "../../api/axiosClient";
import FormAddShowtime from "./FormAddShowtime";
import formatDate from "../../utilities/formatDate";

// Cột bảng -> thuộc tính entity Schedule để sắp xếp phía server
const SORT_FIELDS = {
  tenCumRap: ["branch.name"],
  tenPhim: ["movie.name"],
  maPhong: ["room.id"],
  ngayChieuGioChieu: ["startDate", "startTime"],
  giaVe: ["price"],
};
const DEFAULT_SORT = ["startDate,desc", "startTime,desc"];

const toRow = (lichChieu) => ({
  ...lichChieu,
  tenCumRap: lichChieu?.branch?.name,
  maLichChieu: lichChieu?.id,
  diaChi: lichChieu?.branch?.address,
  maPhim: lichChieu?.movie?.id,
  logo: lichChieu?.branch?.imgURL,
  tenPhim: lichChieu?.movie?.name,
  maPhong: lichChieu?.room?.id,
  tenPhong: lichChieu?.room?.name,
  id: lichChieu?.id,
  giaVe: lichChieu?.price,
  ngayChieuGioChieu: `${formatDate(lichChieu?.startDate?.slice(0, 10)).dateFull}, ${lichChieu?.startTime?.slice(0, 5)}`,
});

export default function CreateShowTime({ readOnly = false }) {
  const dispatch = useDispatch();
  const actionRef = useRef();
  const [openModal, setOpenModal] = useState(false);
  const [movieOptions, setMovieOptions] = useState([]);
  const [branchOptions, setBranchOptions] = useState([]);

  useEffect(() => {
    // FormAddShowtime dùng danh sách phim trong redux
    dispatch(getMovieListManagement());
    axiosClient
      .get("/movies/getList")
      .then((res) => setMovieOptions((res.data?.data || []).map((m) => ({ label: m.name, value: m.id }))))
      .catch(() => {});
    axiosClient
      .get("/branches/getList")
      .then((res) => setBranchOptions((res.data?.data || []).map((b) => ({ label: b.name, value: b.id }))))
      .catch(() => {});
  }, [dispatch]);

  // Trước đây trang tải TOÀN BỘ lịch chiếu (/schedule?isAdmin=1, hơn 100MB với vài chục nghìn suất) rồi
  // mới phân trang/lọc trên trình duyệt -> treo trang. Giờ mỗi trang chỉ lấy đúng số dòng cần hiển thị.
  const fetchSchedules = async (params, sorter) => {
    const sort = Object.entries(sorter || {})
      .filter(([, order]) => order)
      .flatMap(([key, order]) =>
        (SORT_FIELDS[key] || []).map((f) => `${f},${order === "ascend" ? "asc" : "desc"}`)
      );
    try {
      const res = await theatersApi.getLichChieuAdminPhanTrang({
        page: (params.current || 1) - 1,
        size: params.pageSize || 10,
        movieId: params.movieId,
        branchId: params.branchId,
        startDate: params.startDate,
        // id làm tiêu chí phụ để thứ tự cố định giữa các trang khi nhiều suất trùng giờ/trùng tên
        sort: [...(sort.length ? sort : DEFAULT_SORT), "id,desc"],
      });
      const page = res.data?.data || {};
      return { data: (page.content || []).map(toRow), total: page.totalElements || 0, success: true };
    } catch (e) {
      return { data: [], total: 0, success: false };
    }
  };

  const columns = [
    {
      title: "Logo",
      dataIndex: "logo",
      search: false,
      width: 100,
      render: (text, record) => (
        <Tooltip title={record.tenCumRap}>
          <Image
            width={60}
            height={60}
            src={text}
            fallback="https://via.placeholder.com/60x60?text=No+Image"
            style={{ objectFit: "contain", borderRadius: 4 }}
          />
        </Tooltip>
      ),
    },
    {
      title: "Phim",
      dataIndex: "movieId",
      hideInTable: true,
      valueType: "select",
      fieldProps: { options: movieOptions, showSearch: true, optionFilterProp: "label", placeholder: "Tất cả phim" },
    },
    {
      title: "Chi nhánh",
      dataIndex: "branchId",
      hideInTable: true,
      valueType: "select",
      fieldProps: { options: branchOptions, showSearch: true, optionFilterProp: "label", placeholder: "Tất cả chi nhánh" },
    },
    {
      title: "Ngày chiếu",
      dataIndex: "startDate",
      hideInTable: true,
      valueType: "date",
    },
    {
      title: "Chi nhánh",
      dataIndex: "tenCumRap",
      search: false,
      width: 200,
      sorter: true,
    },
    {
      title: "Địa chỉ",
      dataIndex: "diaChi",
      search: false,
      ellipsis: true,
    },
    {
      title: "Phim",
      dataIndex: "tenPhim",
      search: false,
      width: 250,
      sorter: true,
    },
    {
      title: "Phòng",
      dataIndex: "maPhong",
      search: false,
      width: 140,
      render: (text, record) => <Tag color="blue">{record.tenPhong || `Phòng ${text}`}</Tag>,
      sorter: true,
    },
    {
      title: "Showtime",
      dataIndex: "ngayChieuGioChieu",
      search: false,
      width: 200,
      sorter: true,
    },
    {
      title: "Giá vé",
      dataIndex: "giaVe",
      search: false,
      width: 130,
      render: (text) => (
        <Tag color="green">
          {new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" }).format(text)}
        </Tag>
      ),
      sorter: true,
    },
  ];

  return (
    <div style={{ background: "#fff", padding: 24, borderRadius: 8 }}>
      <ProTable
        columns={columns}
        actionRef={actionRef}
        request={fetchSchedules}
        rowKey="id"
        pagination={{
          defaultPageSize: 10,
          showSizeChanger: true,
          pageSizeOptions: [10, 20, 50, 100],
        }}
        scroll={{ x: "max-content" }}
        search={{
          labelWidth: "auto",
        }}
        dateFormatter="string"
        headerTitle="Danh sách Lịch chiếu"
        toolBarRender={readOnly ? false : () => [
          <Button key="add" type="primary" icon={<PlusOutlined />} onClick={() => setOpenModal(true)}>
            Thêm lịch chiếu
          </Button>,
        ]}
      />

      <Modal
        title="Thêm Lịch Chiếu Mới"
        open={openModal}
        onCancel={() => setOpenModal(false)}
        footer={null}
        width={700}
        destroyOnClose
      >
        <FormAddShowtime
          onCancel={() => setOpenModal(false)}
          onRefresh={() => actionRef.current?.reload()}
        />
      </Modal>
    </div>
  );
}
