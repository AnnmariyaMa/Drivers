// import React, { useState, useEffect } from "react";
// import axios from "axios";

// function App() {
//   const [drivers, setDrivers] = useState([]);
//   const [search, setSearch] = useState("");
//   const [type, setType] = useState("");

//   // Fetch drivers from backend
//   useEffect(() => {
//     axios
//       .get("http://localhost:5000/drivers")
//       .then((res) => setDrivers(res.data))
//       .catch((err) => console.error(err));
//   }, []);

//   // Filter drivers
//   const filteredDrivers = drivers
//     .filter((d) =>
//       d.driver_name.toLowerCase().includes(search.toLowerCase()) ||
//       d.driver_code.toLowerCase().includes(search.toLowerCase())
//     )
//     .filter((d) => type === "" || d.type === type);

//   // Get unique types for dropdown
//   const types = ["", ...new Set(drivers.map((d) => d.type))];

//   return (
//     <div style={{ padding: "20px" }}>
//       <h2>Driver Portal</h2>

//       <div style={{ marginBottom: "10px" }}>
//         <input
//           type="text"
//           placeholder="Search by name or code"
//           value={search}
//           onChange={(e) => setSearch(e.target.value)}
//           style={{ marginRight: "10px", padding: "5px" }}
//         />
//         <select value={type} onChange={(e) => setType(e.target.value)}>
//           {types.map((t, i) => (
//             <option key={i} value={t}>
//               {t === "" ? "All Types" : t}
//             </option>
//           ))}
//         </select>
//       </div>

//       <table border="1" cellPadding="8" cellSpacing="0">
//         <thead>
//           <tr>
//             <th>Code</th>
//             <th>Name</th>
//             <th>Type</th>
//             <th>Phone</th>
//             <th>Status</th>
//           </tr>
//         </thead>
//         <tbody>
//           {filteredDrivers.map((d) => (
//             <tr key={d.driver_code}>
//               <td>{d.driver_code}</td>
//               <td>{d.driver_name}</td>
//               <td>{d.type}</td>
//               <td>{d.phone}</td>
//               <td>{d.status}</td>
//             </tr>
//           ))}
//         </tbody>
//       </table>
//     </div>
//   );
// }

// export default App;
import React, { useState, useEffect } from "react";
import axios from "axios";
import FilterDropdown from "./FilterDropdown";
import "./filter-dropdown.css";
import "./app.css"; // optional, small table styling below

function App() {
  const [drivers, setDrivers] = useState([]);
  // filters: map columnName -> array of selected values
  const [filters, setFilters] = useState({
    driver_code: [],
    driver_name: [],
    type: [],
    phone: [],
    status: []
  });
  const [searchGlobal, setSearchGlobal] = useState(""); // optional global search

  useEffect(() => {
    axios.get("http://localhost:5000/drivers")
      .then(res => setDrivers(res.data))
      .catch(err => console.error(err));
  }, []);

  // Build unique option lists for each column (strings)
  const unique = (col) =>
    Array.from(new Set(drivers.map(d => (d && d[col] != null ? d[col].toString() : "")).filter(Boolean))).sort();

  const columns = [
    { key: "driver_code", label: "Code", width: 120 },
    { key: "driver_name", label: "Name", width: 250 },
    { key: "type", label: "Type", width: 150 },
    { key: "phone", label: "Phone", width: 160 },
    { key: "status", label: "Status", width: 120 }
  ];

  // Filtering logic: apply every column filter (multi-select). Also global text search.
  const filteredDrivers = drivers.filter(row => {
    // global search across code/name/phone
    if (searchGlobal.trim()) {
      const q = searchGlobal.trim().toLowerCase();
      const any = (row.driver_name || "").toString().toLowerCase().includes(q)
        || (row.driver_code || "").toString().toLowerCase().includes(q)
        || (row.phone || "").toString().toLowerCase().includes(q);
      if (!any) return false;
    }

    // column filters
    for (const col of Object.keys(filters)) {
      const sel = filters[col] || [];
      if (sel.length === 0) continue; // no filter
      const value = (row[col] != null ? row[col].toString() : "");
      if (!sel.includes(value)) return false;
    }
    return true;
  });

  function applyFilter(colKey, selectedArray) {
    setFilters(prev => ({ ...prev, [colKey]: selectedArray }));
  }
  function clearFilter(colKey) {
    setFilters(prev => ({ ...prev, [colKey]: [] }));
  }

  return (
    <div style={{ padding: 18 }}>
      <h2>Driver Portal</h2>

      <div style={{ marginBottom: 12 }}>
        <input
          placeholder="Global search (name, code, phone)"
          value={searchGlobal}
          onChange={(e) => setSearchGlobal(e.target.value)}
          style={{ padding: 6, width: 360 }}
        />
      </div>

      <div style={{ overflowX: "auto" }}>
        <table className="dp-table">
          <thead>
  <tr>
    {columns.map(col => (
      <th key={col.key} style={{ minWidth: col.width }}>
        <div className="dp-th-inner">
          <span className="dp-th-text">{col.label}</span>

          <div className="dp-filter-wrapper">
            <FilterDropdown
              className="dp-filter-icon"
              label={col.label}
              options={unique(col.key)}
              selected={filters[col.key]}
              onApply={(sel) => applyFilter(col.key, sel)}
              onClear={() => clearFilter(col.key)}
              width={260}
              placeholder={`Search ${col.label}`}
            />
          </div>
        </div>
      </th>
    ))}
  </tr>
</thead>


          <tbody>
            {filteredDrivers.map((d, i) => (
              <tr key={(d.driver_code || i) + i}>
                <td>{d.driver_code}</td>
                <td>{d.driver_name}</td>
                <td>{d.type}</td>
                <td>{d.phone}</td>
                <td>{d.status}</td>
              </tr>
            ))}
            {filteredDrivers.length === 0 && (
              <tr>
                <td colSpan={columns.length} style={{ textAlign: "center", padding: 18 }}>
                  No matching drivers
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default App;
