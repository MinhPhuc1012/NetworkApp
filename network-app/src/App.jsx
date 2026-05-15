import { useState, useEffect } from "react";
import { supabase } from "./supabaseClient";

function App() {
  const [keyword, setKeyword] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDevice, setSelectedDevice] = useState(null); // Lưu thiết bị đang được chọn để xem chi tiết

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async (searchKey = "") => {
    setLoading(true);
    let query = supabase.from("view_network_search").select("*");

    if (searchKey) {
      query = query.or(
        `ip_address.ilike.%${searchKey}%,device_name.ilike.%${searchKey}%,location_info.ilike.%${searchKey}%`,
      );
    }

    const { data, error } = await query.order("device_name", {
      ascending: true,
    });

    if (error) console.error(error);
    else setResults(data);
    setLoading(false);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    fetchData(keyword);
  };

  // Tính toán số liệu Dashboard
  const totalDevices = results.length;
  const activeDevices = results.filter((d) => d.status === "Hoạt động").length;
  const maintenanceDevices = totalDevices - activeDevices;

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 relative">
      <header className="bg-slate-900 p-6 shadow-md text-white border-b-4 border-blue-500">
        <div className="max-w-6xl mx-auto flex justify-between items-center">
          <h1 className="text-2xl font-bold flex items-center gap-3">
            <span className="text-blue-400">⚡</span> NetOps Dashboard
          </h1>
          <div className="bg-slate-800 px-4 py-1.5 rounded-full text-sm border border-slate-700">
            Hạ tầng v2.0
          </div>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4 sm:p-8">
        {/* Dashboard Thống kê */}
        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 border-l-4 border-l-blue-500">
            <p className="text-slate-500 text-sm font-semibold uppercase">
              Tổng thiết bị
            </p>
            <p className="text-3xl font-bold text-slate-800">{totalDevices}</p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 border-l-4 border-l-green-500">
            <p className="text-slate-500 text-sm font-semibold uppercase">
              Đang hoạt động
            </p>
            <p className="text-3xl font-bold text-green-600">{activeDevices}</p>
          </div>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100 border-l-4 border-l-amber-500">
            <p className="text-slate-500 text-sm font-semibold uppercase">
              Đang bảo trì/Lỗi
            </p>
            <p className="text-3xl font-bold text-amber-600">
              {maintenanceDevices}
            </p>
          </div>
        </div>

        {/* Thanh tìm kiếm */}
        <div className="mb-6">
          <form onSubmit={handleSearch} className="flex gap-2">
            <input
              type="text"
              placeholder="Tìm theo IP, tên, hoặc vị trí..."
              value={keyword}
              onChange={(e) => {
                setKeyword(e.target.value);
                if (e.target.value === "") fetchData();
              }}
              className="flex-1 p-4 rounded-xl border border-slate-200 shadow-sm bg-white focus:ring-2 focus:ring-blue-500 outline-none transition-all"
            />
            <button className="bg-blue-600 text-white px-8 rounded-xl font-semibold hover:bg-blue-700 transition-colors shadow-md">
              Tra cứu
            </button>
          </form>
        </div>

        {/* Bảng dữ liệu chính */}
        {loading ? (
          <div className="flex justify-center p-20">
            <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-600"></div>
          </div>
        ) : (
          <div className="bg-white rounded-2xl shadow-xl overflow-hidden border border-slate-200">
            <table className="w-full text-left border-collapse">
              <thead className="bg-slate-100 text-slate-600">
                <tr>
                  <th className="p-4 font-semibold uppercase text-xs">
                    Trạng thái
                  </th>
                  <th className="p-4 font-semibold uppercase text-xs">
                    Địa chỉ IP
                  </th>
                  <th className="p-4 font-semibold uppercase text-xs">
                    Tên Thiết bị
                  </th>
                  <th className="p-4 font-semibold uppercase text-xs">Loại</th>
                  <th className="p-4 font-semibold uppercase text-xs">
                    Vị trí
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {results.map((row, index) => (
                  <tr
                    key={index}
                    onClick={() => setSelectedDevice(row)} // Click để mở chi tiết
                    className="hover:bg-blue-50 cursor-pointer transition-colors group"
                  >
                    <td className="p-4">
                      <span
                        className={`px-2 py-1 text-xs font-semibold rounded-full ${row.status === "Hoạt động" ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"}`}
                      >
                        {row.status || "N/A"}
                      </span>
                    </td>
                    <td className="p-4 font-mono text-blue-600 font-bold">
                      {row.ip_address}
                    </td>
                    <td className="p-4 font-medium text-slate-800">
                      {row.device_name}
                    </td>
                    <td className="p-4 text-slate-500">
                      {row.device_type || "---"}
                    </td>
                    <td className="p-4 text-slate-500 text-sm truncate max-w-xs">
                      {row.location_info}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </main>

      {/* Modal Chi tiết Thiết bị */}
      {selectedDevice && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
          onClick={() => setSelectedDevice(null)}
        >
          <div
            className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-slate-900 p-4 text-white flex justify-between items-center">
              <h3 className="font-bold text-lg">
                Thông tin chi tiết: {selectedDevice.device_name}
              </h3>
              <button
                onClick={() => setSelectedDevice(null)}
                className="text-slate-400 hover:text-white text-2xl leading-none"
              >
                &times;
              </button>
            </div>

            <div className="p-6 grid grid-cols-2 gap-x-8 gap-y-6">
              <div>
                <p className="text-xs text-slate-400 uppercase font-bold mb-1">
                  Mạng & Logic
                </p>
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 space-y-2 text-sm">
                  <p>
                    <span className="font-medium text-slate-700 w-20 inline-block">
                      IP:
                    </span>{" "}
                    <span className="font-mono text-blue-600">
                      {selectedDevice.ip_address}
                      {selectedDevice.subnet}
                    </span>
                  </p>
                  <p>
                    <span className="font-medium text-slate-700 w-20 inline-block">
                      Gateway:
                    </span>{" "}
                    <span className="font-mono">
                      {selectedDevice.gateway || "N/A"}
                    </span>
                  </p>
                  <p>
                    <span className="font-medium text-slate-700 w-20 inline-block">
                      VLAN:
                    </span>{" "}
                    <span className="font-mono bg-blue-100 text-blue-800 px-1 rounded">
                      {selectedDevice.vlan || "N/A"}
                    </span>
                  </p>
                </div>
              </div>

              <div>
                <p className="text-xs text-slate-400 uppercase font-bold mb-1">
                  Phần cứng
                </p>
                <div className="bg-slate-50 p-3 rounded-lg border border-slate-100 space-y-2 text-sm">
                  <p>
                    <span className="font-medium text-slate-700 w-20 inline-block">
                      Hãng:
                    </span>{" "}
                    {selectedDevice.vendor || "N/A"}
                  </p>
                  <p>
                    <span className="font-medium text-slate-700 w-20 inline-block">
                      Model:
                    </span>{" "}
                    {selectedDevice.model || "N/A"}
                  </p>
                  <p>
                    <span className="font-medium text-slate-700 w-20 inline-block">
                      MAC:
                    </span>{" "}
                    <span className="font-mono">
                      {selectedDevice.mac_address || "N/A"}
                    </span>
                  </p>
                </div>
              </div>

              <div className="col-span-2">
                <p className="text-xs text-slate-400 uppercase font-bold mb-1">
                  Vị trí vật lý
                </p>
                <p className="bg-slate-50 p-3 rounded-lg border border-slate-100 text-sm text-slate-700">
                  📍 {selectedDevice.location_info}
                </p>
              </div>
            </div>

            <div className="bg-slate-50 p-4 border-t border-slate-200 flex justify-end">
              <button
                onClick={() => setSelectedDevice(null)}
                className="px-6 py-2 bg-slate-200 text-slate-800 rounded-lg hover:bg-slate-300 transition-colors font-medium"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
