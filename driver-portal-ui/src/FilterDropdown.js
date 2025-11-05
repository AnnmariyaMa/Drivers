import React, { useState, useRef, useEffect } from "react";
import "./filter-dropdown.css";

export default function FilterDropdown({
  label = "",
  options = [],
  selected = [],
  onApply = () => {},
  onClear = () => {},
  width = 260,
  placeholder = "Search",
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [localSelected, setLocalSelected] = useState(new Set(selected));
  const wrapperRef = useRef();

  useEffect(() => setLocalSelected(new Set(selected)), [selected, open]);

  useEffect(() => {
    function handleClick(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    window.addEventListener("mousedown", handleClick);
    return () => window.removeEventListener("mousedown", handleClick);
  }, []);

  const visible = options
    .filter((o) => o && o.toString().toLowerCase().includes(query.toLowerCase()))
    .sort();

  const allChecked = options.length > 0 && localSelected.size === options.length;
  const indeterminate = localSelected.size > 0 && localSelected.size < options.length;

  function toggleOption(value) {
    const s = new Set(localSelected);
    if (s.has(value)) s.delete(value);
    else s.add(value);
    setLocalSelected(s);
  }

  function toggleSelectAll() {
    if (allChecked) setLocalSelected(new Set());
    else setLocalSelected(new Set(options));
  }

  function apply() {
    onApply(Array.from(localSelected));
    setOpen(false);
  }

  function clear() {
    setLocalSelected(new Set());
    onClear();
    setOpen(false); // Close popup after clearing
  }

  return (
    <div className="fd-wrapper" ref={wrapperRef} style={{ width: "auto" }}>
      <button
        className={`fd-toggle-btn ${Array.from(localSelected).length ? "fd-active" : ""}`}
        onClick={() => { setOpen(v => !v); setQuery(""); }}
        title={label}
      >
        ▾
      </button>

      {open && (
        <div className="fd-popup" role="dialog" style={{ width }}>
          <div className="fd-header">
            <input
              type="text"
              placeholder={placeholder}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="fd-search"
            />
          </div>

          <div className="fd-list">
            <label className="fd-item fd-select-all">
              <input
                type="checkbox"
                checked={allChecked}
                ref={(el) => { if (el) el.indeterminate = indeterminate; }}
                onChange={toggleSelectAll}
              />
              <span style={{ marginLeft: 8 }}>(Select All)</span>
            </label>

            <div className="fd-scroll">
              {visible.length === 0 && <div className="fd-empty">No results</div>}
              {visible.map((opt) => (
                <label key={opt} className="fd-item">
                  <input
                    type="checkbox"
                    checked={localSelected.has(opt)}
                    onChange={() => toggleOption(opt)}
                  />
                  <span style={{ marginLeft: 8 }}>{opt}</span>
                </label>
              ))}
            </div>
          </div>

          <div className="fd-actions">
            <button className="fd-btn" onClick={clear}>Clear</button>
            <div style={{ flex: 1 }} />
            <button className="fd-btn" onClick={() => setOpen(false)}>Cancel</button>
            <button className="fd-btn primary" onClick={apply}>OK</button>
          </div>
        </div>
      )}
    </div>
  );
}
