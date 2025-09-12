import React, { useEffect, useMemo, useRef, useState } from "react";

export default function NameSuggestions({ value, onSelect }) {
  const [query, setQuery] = useState(value || "");
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(false);
  const controllerRef = useRef(null);

  useEffect(() => { setQuery(value || ""); }, [value]);

  const debouncedQuery = useDebounce(query, 300);

  useEffect(() => {
    if (!debouncedQuery || debouncedQuery.length < 3) {
      setItems([]);
      setOpen(false);
      return;
    }
    if (controllerRef.current) controllerRef.current.abort();
    const controller = new AbortController();
    controllerRef.current = controller;
    const fetchData = async () => {
      try {
        const url = `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(debouncedQuery)}&addressdetails=1&limit=5`;
        const res = await fetch(url, { headers: { "Accept": "application/json" }, signal: controller.signal });
        const data = await res.json();
        setItems(Array.isArray(data) ? data : []);
        setOpen(true);
      } catch (_) {}
    };
    fetchData();
    return () => controller.abort();
  }, [debouncedQuery]);

  function handlePick(item) {
    const label = buildLabel(item);
    onSelect?.(label, item);
    setOpen(false);
  }

  return (
    <div className="relative">
      <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search location to use as polygon name" className="w-full mt-2 border border-gray-300 p-2 rounded text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500" />
      {open && items.length > 0 && (
        <div className="absolute z-20 mt-1 w-full bg-white border rounded shadow max-h-60 overflow-auto">
          {items.map((it) => (
            <button key={it.place_id} onClick={() => handlePick(it)} className="w-full text-left px-3 py-2 hover:bg-gray-50">
              <div className="text-sm text-gray-900">{buildLabel(it)}</div>
              <div className="text-[11px] text-gray-500">ID: {it.place_id}</div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function buildLabel(item) {
  const addr = item?.address || {};
  const adminLine = [addr.suburb, addr.city, addr.town, addr.village].find(Boolean);
  const district = addr.district || addr.county;
  const state = addr.state;
  const postcode = addr.postcode;
  const country = addr.country;
  const parts = [adminLine, district, state, postcode, country].filter(Boolean);
  if (parts.length > 0) return parts.join(", ");
  return item?.display_name || "Unknown";
}

function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const id = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(id);
  }, [value, delay]);
  return debounced;
}


