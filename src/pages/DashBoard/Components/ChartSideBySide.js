import React from "react";
import { Card, Empty, Typography } from "antd";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const money = new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" });

export default function ChartSideBySide({ dashboardData }) {
  const reports = dashboardData?.dayTransactionReports || [];
  return (
    <Card bordered={false} style={{ height: "100%" }}>
      <Typography.Title level={5}>Vé bán và doanh thu theo ngày</Typography.Title>
      {reports.length ? (
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={reports}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="dateTran" />
            <YAxis yAxisId="tickets" allowDecimals={false} />
            <YAxis yAxisId="revenue" orientation="right" width={85} tickFormatter={(value) => money.format(value)} />
            <Legend />
            <Tooltip formatter={(value, name) => name === "Doanh thu" ? money.format(value) : value} />
            <Bar yAxisId="tickets" dataKey="ticketAmount" name="Vé bán" fill="#cc703c" />
            <Bar yAxisId="revenue" dataKey="incomeAmount" name="Doanh thu" fill="#087cae" />
          </BarChart>
        </ResponsiveContainer>
      ) : <Empty description="Không có dữ liệu" />}
    </Card>
  );
}
