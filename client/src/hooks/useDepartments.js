import { useCallback, useEffect, useState } from 'react';
import { departmentApi } from '../features/departments/departmentApi';

export function useDepartments(refreshKey = 0) {
  const [departments, setDepartments] = useState([]);

  const reload = useCallback(() => {
    return departmentApi.list().then(setDepartments).catch(() => {});
  }, []);

  useEffect(() => {
    reload();
  }, [reload, refreshKey]);

  return { departments, reload };
}
