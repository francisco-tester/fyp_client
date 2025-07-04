import { useEffect, useState } from "react";
import { Card, CardHeader, CardTitle, CardContent } from "../ui/card";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend,
  CartesianGrid,
} from "recharts";
import { FaChartLine, FaBoxOpen, FaClipboardList } from "react-icons/fa";
import api from "@/lib/api";

const COLORS = [
  "#1976d2",
  "#00C49F",
  "#FFBB28",
  "#FF8042",
  "#d32f2f",
  "#8e24aa",
  "#43a047",
  "#f44336",
];

function StatCard({ icon, label, value, color }) {
  return (
    <div className="flex items-center gap-4 p-4 rounded-xl shadow bg-gradient-to-tr from-white to-blue-50 hover:shadow-lg transition">
      <div className={`text-3xl`} style={{ color }}>
        {icon}
      </div>
      <div>
        <div className="text-xs uppercase text-gray-500 font-semibold">
          {label}
        </div>
        <div className="text-2xl font-bold text-gray-800">{value}</div>
      </div>
    </div>
  );
}

export default function SalesAnalyticsDashboard() {
  const [salesData, setSalesData] = useState([]);
  const [topProducts, setTopProducts] = useState([]);
  const [statusData, setStatusData] = useState([]);
  const [loading, setLoading] = useState(true);

  // Summary stats
  const totalSales = salesData.reduce((sum, d) => sum + d.totalSales, 0);
  const totalOrders = statusData.reduce((sum, s) => sum + s.count, 0);
  const bestProduct = topProducts[0]?.title || "N/A";

  useEffect(() => {
    setLoading(true);
    api.get("/admin/orders/analytics").then((res) => {
      setSalesData(res.data.salesByDate);
      setTopProducts(res.data.topProducts);
      setStatusData(res.data.statusCounts);
      setLoading(false);
    });
  }, []);

  return (
    <div className="w-full max-w-6xl mx-auto py-8">
      <Card className="bg-gradient-to-br from-blue-100 to-white shadow-2xl border-0">
        <CardHeader>
          <CardTitle className="text-3xl font-extrabold text-blue-900 flex items-center gap-3">
            <FaChartLine className="text-blue-600" /> Sales Analytics
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-16 text-lg text-blue-700 font-semibold animate-pulse">
              Loading analytics...
            </div>
          ) : (
            <>
              {/* Summary Stats */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <StatCard
                  icon={<FaChartLine />}
                  label="Total Sales"
                  value={totalSales.toLocaleString()}
                  color="#1976d2"
                />
                <StatCard
                  icon={<FaClipboardList />}
                  label="Total Orders"
                  value={totalOrders}
                  color="#00C49F"
                />
                <StatCard
                  icon={<FaBoxOpen />}
                  label="Best Product"
                  value={bestProduct}
                  color="#FFBB28"
                />
              </div>
              {/* Charts */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {/* Sales Over Time */}
                <div className="bg-white rounded-xl shadow p-4 hover:shadow-lg transition">
                  <h3 className="font-semibold mb-2 text-blue-700 flex items-center gap-2">
                    <FaChartLine /> Sales Over Time
                  </h3>
                  <ResponsiveContainer width="100%" height={260}>
                    <LineChart data={salesData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip
                        contentStyle={{
                          background: "#f0f7ff",
                          borderRadius: 8,
                        }}
                        labelStyle={{ color: "#1976d2", fontWeight: "bold" }}
                      />
                      <Line
                        type="monotone"
                        dataKey="totalSales"
                        stroke="#1976d2"
                        strokeWidth={3}
                        dot={{
                          r: 5,
                          stroke: "#1976d2",
                          strokeWidth: 2,
                          fill: "#fff",
                        }}
                        activeDot={{ r: 8 }}
                        animationDuration={1200}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
                {/* Top Products */}
                <div className="bg-white rounded-xl shadow p-4 hover:shadow-lg transition">
                  <h3 className="font-semibold mb-2 text-green-700 flex items-center gap-2">
                    <FaBoxOpen /> Top Products
                  </h3>
                  <ResponsiveContainer width="100%" height={260}>
                    <BarChart data={topProducts}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="title" tick={{ fontSize: 12 }} />
                      <YAxis tick={{ fontSize: 12 }} />
                      <Tooltip
                        contentStyle={{
                          background: "#e8f5e9",
                          borderRadius: 8,
                        }}
                        labelStyle={{ color: "#00C49F", fontWeight: "bold" }}
                      />
                      <Bar
                        dataKey="quantity"
                        fill="#00C49F"
                        radius={[8, 8, 0, 0]}
                        animationDuration={1200}
                        isAnimationActive={true}
                        label={{
                          position: "top",
                          fill: "#333",
                          fontWeight: "bold",
                        }}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                {/* Order Status Distribution */}
                <div className="bg-white rounded-xl shadow p-4 hover:shadow-lg transition col-span-1 md:col-span-2">
                  <h3 className="font-semibold mb-2 text-yellow-700 flex items-center gap-2">
                    <FaClipboardList /> Order Status Distribution
                  </h3>
                  <ResponsiveContainer width="100%" height={280}>
                    <PieChart>
                      <Pie
                        data={statusData}
                        dataKey="count"
                        nameKey="status"
                        cx="50%"
                        cy="50%"
                        outerRadius={100}
                        innerRadius={50}
                        label={({ percent, status }) =>
                          `${status}: ${(percent * 100).toFixed(0)}%`
                        }
                        isAnimationActive={true}
                        animationDuration={1200}>
                        {statusData.map((entry, idx) => (
                          <Cell
                            key={`cell-${idx}`}
                            fill={COLORS[idx % COLORS.length]}
                            stroke="#fff"
                            strokeWidth={2}
                          />
                        ))}
                      </Pie>
                      <Legend
                        verticalAlign="bottom"
                        iconType="circle"
                        wrapperStyle={{ fontSize: 14 }}
                      />
                      <Tooltip
                        contentStyle={{
                          background: "#fffde7",
                          borderRadius: 8,
                        }}
                        labelStyle={{ color: "#FFBB28", fontWeight: "bold" }}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
