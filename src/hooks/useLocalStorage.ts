import { useEffect, useState } from "react";
import { readVersionedStorage, writeVersionedStorage } from "../lib/storage";

export function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => readVersionedStorage(key, initialValue));

  useEffect(() => {
    writeVersionedStorage(key, value);
  }, [key, value]);

  return [value, setValue] as const;
}
