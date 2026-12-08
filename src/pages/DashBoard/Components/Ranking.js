import React from "react";
import { Card, Empty, Typography } from "antd";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

const money = new Intl.NumberFormat("vi-VN", { style: "currency", currency: "VND" });

export default function Ranking({ userDashboardData }) {
  const topUsers = [...(userDashboardData || [])].sort((a, b) => b.incomeAmount - a.incomeAmount).slice(0, 5);
  return (
    <Card bordered={false} style={{ height: "100%" }}>
      <Typography.Title level={5}>Top 5 người dùng chi tiêu nhiều nhất</Typography.Title>
      {topUsers.length ? (
        <ResponsiveContainer width="100%" height={285}>
          <BarChart data={topUsers} layout="vertical">
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis type="number" tickFormatter={(value) => money.format(value)} />
            <YAxis type="category" dataKey="name" width={105} />
            <Tooltip formatter={(value) => money.format(value)} />
            <Bar dataKey="incomeAmount" name="Chi tiêu" fill="#6942ad" />
          </BarChart>
        </ResponsiveContainer>
      ) : <Empty description="Không có dữ liệu" />}
    </Card>
  );
}
