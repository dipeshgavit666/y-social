import { DataTableSearch } from "@/components/search-input";
import { useState } from "react";

const [search, setSearch] = useState("");

export function Search() {
  return (
    <DataTableSearch
      value={search}
      onChange={setSearch}
      placeholder="Search students"
    />
  );
}
