// Timetables/utils/useTeacherTimetable.js
import { useState, useEffect, useCallback } from 'react';
import {
  academicService,
  teacherService,
  timetableService,
} from '../../../../services';

export const useTeacherTimetable = () => {
  const [teachers, setTeachers] = useState([]);
  const [classrooms, setClassrooms] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [optionsError, setOptionsError] = useState('');
  const [selectedTeacher, setSelectedTeacher] = useState('');
  const [loadingTeachers, setLoadingTeachers] = useState(true);
  const [schedule, setSchedule] = useState([]);
  const [loadingSchedule, setLoadingSchedule] = useState(false);

  // 1. Fetch Teachers
  const fetchTeachers = useCallback(async () => {
    setLoadingTeachers(true);
    try {
      const res = await teacherService.getTeachers();
      const list =
        res?.data?.data || res?.data || (Array.isArray(res) ? res : []);

      if (Array.isArray(list) && list.length > 0) {
        setTeachers(list);
        setSelectedTeacher((prev) => prev || list[0].id || list[0].name || '');
      } else {
        setTeachers([]);
        setSelectedTeacher('');
      }
    } catch (error) {
      console.error('Failed to fetch teachers:', error);
      setTeachers([]);
      setSelectedTeacher('');
    } finally {
      setLoadingTeachers(false);
    }
  }, []);

  useEffect(() => {
    fetchTeachers();
  }, [fetchTeachers]);

  const fetchScheduleOptions = useCallback(async () => {
    setLoadingOptions(true);
    setOptionsError('');

    try {
      const [classroomResponse, subjectResponse] = await Promise.all([
        academicService.getClassrooms(),
        academicService.getSubjects(),
      ]);
      const classroomList = Array.isArray(classroomResponse)
        ? classroomResponse
        : classroomResponse?.data;
      const subjectList = Array.isArray(subjectResponse)
        ? subjectResponse
        : subjectResponse?.data;

      setClassrooms(Array.isArray(classroomList) ? classroomList : []);
      setSubjects(Array.isArray(subjectList) ? subjectList : []);
    } catch (error) {
      console.error('Failed to fetch timetable options:', error);
      setClassrooms([]);
      setSubjects([]);
      setOptionsError(
        error?.response?.data?.message ||
          'មិនអាចទាញយកបញ្ជីថ្នាក់ និងមុខវិជ្ជាបានទេ'
      );
    } finally {
      setLoadingOptions(false);
    }
  }, []);

  useEffect(() => {
    fetchScheduleOptions();
  }, [fetchScheduleOptions]);

  // 2. Fetch Timetable
  const fetchTimetable = useCallback(async (teacherId) => {
    if (!teacherId) {
      setSchedule([]);
      return;
    }

    setLoadingSchedule(true);
    try {
      const res = await timetableService.getTeacherTimetable(teacherId);
      const data =
        res?.schedule ||
        res?.data?.schedule ||
        res?.data?.data ||
        res?.data ||
        (Array.isArray(res) ? res : []);

      setSchedule(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error('Failed to fetch timetable:', error);
      setSchedule([]);
    } finally {
      setLoadingSchedule(false);
    }
  }, []);

  useEffect(() => {
    if (selectedTeacher) {
      fetchTimetable(selectedTeacher);
    } else {
      setSchedule([]);
    }
  }, [selectedTeacher, fetchTimetable]);

  const refreshSchedule = useCallback(() => {
    if (selectedTeacher) {
      return fetchTimetable(selectedTeacher);
    }
    return Promise.resolve();
  }, [selectedTeacher, fetchTimetable]);

  const addScheduleSlot = useCallback(
    (payload) => timetableService.createTimetable(payload),
    []
  );

  const deleteScheduleSlot = useCallback(
    (id) => timetableService.deleteTimetable(id),
    []
  );

  return {
    teachers,
    classrooms,
    subjects,
    loadingOptions,
    optionsError,
    selectedTeacher,
    setSelectedTeacher,
    loadingTeachers,
    schedule,
    loadingSchedule,
    addScheduleSlot,
    deleteScheduleSlot,
    refreshTeachers: fetchTeachers,
    refreshSchedule,
  };
};