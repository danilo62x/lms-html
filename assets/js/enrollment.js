/* ===== Enrollment store — mirrors React useEnrollmentStore. Persist key: "lms-enrollment" =====
   Tracks course enrollments, completed lessons, last viewed lesson, and quiz scores. */
(function (global) {
  const STORAGE_KEY = 'lms-enrollment';

  let enrollments = [];
  const listeners = new Set();

  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const p = JSON.parse(raw);
      if (p && Array.isArray(p.enrollments)) enrollments = p.enrollments;
    }
  } catch (_) {}

  function persist() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify({ enrollments }));
    } catch (_) {}
  }
  function commit() {
    persist();
    listeners.forEach((cb) => cb(enrollments));
  }
  function subscribe(cb) {
    listeners.add(cb);
    return () => listeners.delete(cb);
  }

  function getAll() {
    return enrollments;
  }
  function isEnrolled(courseSlug) {
    return enrollments.some((e) => e.courseSlug === courseSlug);
  }
  function getEnrollment(courseSlug) {
    return enrollments.find((e) => e.courseSlug === courseSlug);
  }
  function enroll(courseSlug) {
    if (isEnrolled(courseSlug)) return;
    const course = Data.getCourse(courseSlug);
    const first = course ? (Data.flatLessons(course)[0] || {}).id : undefined;
    enrollments = enrollments.concat([
      { courseSlug, enrolledAt: new Date().toISOString(), completedLessons: [], lastLessonId: first, quizScores: {} },
    ]);
    commit();
  }
  function unenroll(courseSlug) {
    enrollments = enrollments.filter((e) => e.courseSlug !== courseSlug);
    commit();
  }

  function isLessonComplete(courseSlug, lessonId) {
    const e = getEnrollment(courseSlug);
    return e ? e.completedLessons.includes(lessonId) : false;
  }
  function markLessonComplete(courseSlug, lessonId, complete) {
    if (complete === undefined) complete = true;
    enrollments = enrollments.map((e) => {
      if (e.courseSlug !== courseSlug) return e;
      const has = e.completedLessons.includes(lessonId);
      const completedLessons = complete
        ? has
          ? e.completedLessons
          : e.completedLessons.concat([lessonId])
        : e.completedLessons.filter((id) => id !== lessonId);
      return { ...e, completedLessons };
    });
    commit();
  }
  function setLastLesson(courseSlug, lessonId) {
    enrollments = enrollments.map((e) => (e.courseSlug === courseSlug ? { ...e, lastLessonId: lessonId } : e));
    commit();
  }
  function setQuizScore(courseSlug, quizId, score) {
    enrollments = enrollments.map((e) =>
      e.courseSlug === courseSlug
        ? { ...e, quizScores: { ...e.quizScores, [quizId]: Math.max(e.quizScores[quizId] || 0, score) } }
        : e
    );
    commit();
  }

  function completedCount(courseSlug) {
    const e = getEnrollment(courseSlug);
    return e ? e.completedLessons.length : 0;
  }
  function courseProgress(courseSlug) {
    const course = Data.getCourse(courseSlug);
    if (!course) return 0;
    const total = Data.totalLessons(course);
    if (!total) return 0;
    return Math.round((completedCount(courseSlug) / total) * 100);
  }
  function isCourseComplete(courseSlug) {
    return courseProgress(courseSlug) === 100;
  }

  global.Enrollment = {
    subscribe,
    getAll,
    isEnrolled,
    getEnrollment,
    enroll,
    unenroll,
    isLessonComplete,
    markLessonComplete,
    setLastLesson,
    setQuizScore,
    completedCount,
    courseProgress,
    isCourseComplete,
  };
})(window);
