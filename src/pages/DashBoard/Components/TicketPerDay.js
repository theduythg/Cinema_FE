import React from "react";
import { Card, Empty, Typography } from "antd";
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export default function TicketPerDay({ dashboardData }) {
  const reports = dashboardData?.dayTransactionReports || [];
  return (
    <Card bordered={false} style={{ height: "100%" }}>
      <Typography.Title level={5}>Số lượng giao dịch theo ngày</Typography.Title>
      {reports.length ? (
        <ResponsiveContainer width="100%" height={285}>
          <LineChart data={reports}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="dateTran" />
            <YAxis allowDecimals={false} />
            <Tooltip />
            <Line type="monotone" dataKey="transactionCount" name="Giao dịch" stroke="#6942ad" />
          </LineChart>
        </ResponsiveContainer>
      ) : <Empty description="Không có dữ liệu" />}
    </Card>
  );
}
